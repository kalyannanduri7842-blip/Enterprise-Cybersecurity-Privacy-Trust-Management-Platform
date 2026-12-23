package com.securevault.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.securevault.dto.SecureVaultDtos.*;
import com.securevault.entity.IdentitySessionEntities.UserEntity;
import com.securevault.entity.VaultThreatEntities.*;
import com.securevault.exception.SecureVaultExceptions.*;
import com.securevault.repository.SecureVaultRepositories.*;
import com.securevault.security.CryptoUtility;
import com.securevault.security.CryptoUtility.EncryptedPayload;
import com.securevault.security.CryptoUtility.PasswordStrength;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class VaultService {
    private static final String VERIFIER_MARKER = "SECUREVAULT-KDF-VERIFIER-V1";

    private record UnlockedKeyEntry(SecretKey key, Instant expiresAt, int autoLockSeconds) {}

    private final ConcurrentHashMap<Long, UnlockedKeyEntry> activeKeys = new ConcurrentHashMap<>();

    private final UserRepository userRepository;
    private final PasswordVaultRepository vaultRepository;
    private final VaultFolderRepository folderRepository;
    private final VaultCredentialRepository credentialRepository;
    private final SecureNoteRepository noteRepository;
    private final AuditAndAlertService auditAndAlertService;
    private final ObjectMapper objectMapper;

    public VaultService(UserRepository userRepository,
                        PasswordVaultRepository vaultRepository,
                        VaultFolderRepository folderRepository,
                        VaultCredentialRepository credentialRepository,
                        SecureNoteRepository noteRepository,
                        AuditAndAlertService auditAndAlertService,
                        ObjectMapper objectMapper) {
        this.userRepository = userRepository;
        this.vaultRepository = vaultRepository;
        this.folderRepository = folderRepository;
        this.credentialRepository = credentialRepository;
        this.noteRepository = noteRepository;
        this.auditAndAlertService = auditAndAlertService;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public VaultStatusDto initializeVault(String email, VaultInitRequest req, String ip) {
        UserEntity user = getUser(email);
        if (vaultRepository.findByUserId(user.getId()).isPresent()) {
            throw new ConflictException("Password vault is already initialized for this account.");
        }
        String salt = CryptoUtility.generateRandomSaltBase64();
        int iterations = CryptoUtility.DEFAULT_KDF_ITERATIONS;
        SecretKey key = CryptoUtility.deriveAesKey(req.masterPassword(), salt, iterations);
        EncryptedPayload verifier = CryptoUtility.encryptAesGcm(VERIFIER_MARKER, key);

        PasswordVaultEntity vault = new PasswordVaultEntity();
        vault.setUserId(user.getId());
        vault.setKdfAlgorithm(CryptoUtility.KDF_ALGORITHM);
        vault.setKdfSalt(salt);
        vault.setKdfIterations(iterations);
        vault.setVerifierCiphertext(verifier.ciphertextBase64());
        vault.setVerifierIv(verifier.ivBase64());
        int autoLock = req.autoLockSeconds() != null ? Math.max(60, Math.min(3600, req.autoLockSeconds())) : 600;
        vault.setAutoLockSeconds(autoLock);
        vault = vaultRepository.save(vault);

        VaultFolderEntity defaultFolder = new VaultFolderEntity();
        defaultFolder.setVaultId(vault.getId());
        defaultFolder.setName("General");
        folderRepository.save(defaultFolder);

        activeKeys.put(user.getId(), new UnlockedKeyEntry(key, Instant.now().plusSeconds(autoLock), autoLock));
        auditAndAlertService.recordAudit(user.getId(), email, "VAULT_INITIALIZED", "vault:" + vault.getId(),
            "INFO", ip, "AES-256-GCM vault initialized with PBKDF2-HMAC-SHA256 (" + iterations + " rounds).");

        return buildStatus(user.getId(), vault);
    }

    public VaultStatusDto unlockVault(String email, VaultUnlockRequest req, String ip) {
        UserEntity user = getUser(email);
        PasswordVaultEntity vault = vaultRepository.findByUserId(user.getId())
            .orElseThrow(() -> new NotFoundException("Vault has not been initialized yet."));

        SecretKey derived = CryptoUtility.deriveAesKey(req.masterPassword(), vault.getKdfSalt(), vault.getKdfIterations());
        try {
            String plain = CryptoUtility.decryptAesGcm(vault.getVerifierCiphertext(), vault.getVerifierIv(), derived);
            if (!VERIFIER_MARKER.equals(plain)) {
                throw new UnauthorizedException("Invalid vault master password.");
            }
        } catch (SecurityException ex) {
            auditAndAlertService.recordAudit(user.getId(), email, "VAULT_UNLOCK_FAILED", "vault:" + vault.getId(),
                "HIGH", ip, "Failed master password unlock verification.");
            throw new UnauthorizedException("Invalid vault master password.");
        }

        int autoLock = vault.getAutoLockSeconds() != null ? vault.getAutoLockSeconds() : 600;
        activeKeys.put(user.getId(), new UnlockedKeyEntry(derived, Instant.now().plusSeconds(autoLock), autoLock));
        auditAndAlertService.recordAudit(user.getId(), email, "VAULT_UNLOCKED", "vault:" + vault.getId(),
            "INFO", ip, "Vault unlocked in memory for " + autoLock + " seconds.");
        return buildStatus(user.getId(), vault);
    }

    public VaultStatusDto lockVault(String email, String ip) {
        UserEntity user = getUser(email);
        activeKeys.remove(user.getId());
        PasswordVaultEntity vault = vaultRepository.findByUserId(user.getId()).orElse(null);
        if (vault != null) {
            auditAndAlertService.recordAudit(user.getId(), email, "VAULT_LOCKED", "vault:" + vault.getId(),
                "INFO", ip, "Vault manually locked and derived key cleared from memory.");
        }
        return buildStatus(user.getId(), vault);
    }

    public VaultStatusDto getStatus(String email) {
        UserEntity user = getUser(email);
        PasswordVaultEntity vault = vaultRepository.findByUserId(user.getId()).orElse(null);
        return buildStatus(user.getId(), vault);
    }

    @Transactional
    public VaultFolderEntity createFolder(String email, FolderCreateRequest req) {
        UserEntity user = getUser(email);
        PasswordVaultEntity vault = requireVault(user.getId());
        if (folderRepository.findByVaultIdAndNameIgnoreCase(vault.getId(), req.name().trim()).isPresent()) {
            throw new ConflictException("Folder already exists.");
        }
        VaultFolderEntity folder = new VaultFolderEntity();
        folder.setVaultId(vault.getId());
        folder.setName(req.name().trim());
        return folderRepository.save(folder);
    }

    public List<VaultFolderEntity> listFolders(String email) {
        UserEntity user = getUser(email);
        PasswordVaultEntity vault = vaultRepository.findByUserId(user.getId()).orElse(null);
        if (vault == null) return List.of();
        return folderRepository.findByVaultIdOrderByNameAsc(vault.getId());
    }

    @Transactional
    public DecryptedCredentialDto createCredential(String email, CredentialCreateRequest req, String ip) {
        UserEntity user = getUser(email);
        PasswordVaultEntity vault = requireVault(user.getId());
        SecretKey key = requireUnlockedKey(user.getId());

        EncryptedPayload userEnc = CryptoUtility.encryptAesGcm(req.username(), key);
        EncryptedPayload passEnc = CryptoUtility.encryptAesGcm(req.password(), key);
        String fingerprint = CryptoUtility.hmacBlindFingerprint(req.password(), key);
        PasswordStrength strength = CryptoUtility.evaluateStrength(req.password());

        long existingReuse = credentialRepository.countByPasswordFingerprintAndVaultId(fingerprint, vault.getId());

        VaultCredentialEntity entity = new VaultCredentialEntity();
        entity.setVaultId(vault.getId());
        entity.setFolderId(req.folderId());
        entity.setTitle(req.title().trim());
        entity.setWebsiteUrl(req.websiteUrl());
        entity.setUsernameEncrypted(userEnc.ciphertextBase64());
        entity.setUsernameIv(userEnc.ivBase64());
        entity.setPasswordEncrypted(passEnc.ciphertextBase64());
        entity.setPasswordIv(passEnc.ivBase64());
        entity.setPasswordFingerprint(fingerprint);
        entity.setStrengthScore(strength.score());
        entity.setStrengthLabel(strength.label());
        entity.setExpiresAt(req.expiresAt());
        entity = credentialRepository.save(entity);

        if (existingReuse > 0) {
            auditAndAlertService.raiseAlert(user.getId(), "PASSWORD_REUSE_WARNING", "MEDIUM",
                "Reused Password Detected in Vault",
                "Credential '" + entity.getTitle() + "' reuses a password already stored in another vault entry.");
        }
        if ("WEAK".equals(strength.label())) {
            auditAndAlertService.raiseAlert(user.getId(), "WEAK_PASSWORD_WARNING", "MEDIUM",
                "Weak Password Stored in Vault",
                "Credential '" + entity.getTitle() + "' has weak strength (" + strength.score() + "/100). Rotate immediately.");
        }

        auditAndAlertService.recordAudit(user.getId(), email, "VAULT_CREDENTIAL_CREATED", "credential:" + entity.getId(),
            "INFO", ip, "Encrypted credential '" + entity.getTitle() + "' stored with AES-256-GCM.");
        return toDecryptedCredential(entity, key, folderNameMap(vault.getId()), existingReuse > 0);
    }

    @Transactional
    public DecryptedCredentialDto updateCredential(String email, Long credentialId, CredentialCreateRequest req, String ip) {
        UserEntity user = getUser(email);
        PasswordVaultEntity vault = requireVault(user.getId());
        SecretKey key = requireUnlockedKey(user.getId());

        VaultCredentialEntity entity = credentialRepository.findByIdAndVaultId(credentialId, vault.getId())
            .orElseThrow(() -> new NotFoundException("Credential not found in your vault."));

        EncryptedPayload userEnc = CryptoUtility.encryptAesGcm(req.username(), key);
        EncryptedPayload passEnc = CryptoUtility.encryptAesGcm(req.password(), key);
        String fingerprint = CryptoUtility.hmacBlindFingerprint(req.password(), key);
        PasswordStrength strength = CryptoUtility.evaluateStrength(req.password());

        entity.setFolderId(req.folderId());
        entity.setTitle(req.title().trim());
        entity.setWebsiteUrl(req.websiteUrl());
        entity.setUsernameEncrypted(userEnc.ciphertextBase64());
        entity.setUsernameIv(userEnc.ivBase64());
        entity.setPasswordEncrypted(passEnc.ciphertextBase64());
        entity.setPasswordIv(passEnc.ivBase64());
        entity.setPasswordFingerprint(fingerprint);
        entity.setStrengthScore(strength.score());
        entity.setStrengthLabel(strength.label());
        entity.setExpiresAt(req.expiresAt());
        entity.setUpdatedAt(Instant.now());
        entity = credentialRepository.save(entity);

        long reuseCount = credentialRepository.countByPasswordFingerprintAndVaultId(fingerprint, vault.getId());
        auditAndAlertService.recordAudit(user.getId(), email, "VAULT_CREDENTIAL_UPDATED", "credential:" + entity.getId(),
            "INFO", ip, "Updated AES-256-GCM credential '" + entity.getTitle() + "'.");
        return toDecryptedCredential(entity, key, folderNameMap(vault.getId()), reuseCount > 1);
    }

    @Transactional
    public void deleteCredential(String email, Long credentialId, String ip) {
        UserEntity user = getUser(email);
        PasswordVaultEntity vault = requireVault(user.getId());
        VaultCredentialEntity entity = credentialRepository.findByIdAndVaultId(credentialId, vault.getId())
            .orElseThrow(() -> new NotFoundException("Credential not found."));
        String title = entity.getTitle();
        credentialRepository.delete(entity);
        auditAndAlertService.recordAudit(user.getId(), email, "VAULT_CREDENTIAL_DELETED", "credential:" + credentialId,
            "MEDIUM", ip, "Deleted vault credential '" + title + "'.");
    }

    public List<DecryptedCredentialDto> listCredentials(String email, String query, Long folderId) {
        UserEntity user = getUser(email);
        PasswordVaultEntity vault = requireVault(user.getId());
        SecretKey key = requireUnlockedKey(user.getId());

        List<VaultCredentialEntity> all = credentialRepository.findByVaultIdOrderByUpdatedAtDesc(vault.getId());
        Map<String, Long> fpCounts = new HashMap<>();
        all.forEach(c -> fpCounts.merge(c.getPasswordFingerprint(), 1L, Long::sum));
        Map<Long, String> folderNames = folderNameMap(vault.getId());
        String q = query == null ? "" : query.trim().toLowerCase();

        return all.stream()
            .filter(c -> folderId == null || folderId.equals(c.getFolderId()))
            .filter(c -> q.isEmpty()
                || c.getTitle().toLowerCase().contains(q)
                || (c.getWebsiteUrl() != null && c.getWebsiteUrl().toLowerCase().contains(q)))
            .map(c -> toDecryptedCredential(c, key, folderNames, fpCounts.getOrDefault(c.getPasswordFingerprint(), 0L) > 1))
            .toList();
    }

    @Transactional
    public DecryptedNoteDto createNote(String email, NoteCreateRequest req, String ip) {
        UserEntity user = getUser(email);
        PasswordVaultEntity vault = requireVault(user.getId());
        SecretKey key = requireUnlockedKey(user.getId());
        EncryptedPayload enc = CryptoUtility.encryptAesGcm(req.content(), key);
        SecureNoteEntity note = new SecureNoteEntity();
        note.setVaultId(vault.getId());
        note.setTitle(req.title().trim());
        note.setCategory(req.category() != null ? req.category() : "GENERAL");
        note.setContentEncrypted(enc.ciphertextBase64());
        note.setContentIv(enc.ivBase64());
        note = noteRepository.save(note);
        auditAndAlertService.recordAudit(user.getId(), email, "VAULT_NOTE_CREATED", "note:" + note.getId(),
            "INFO", ip, "Encrypted secure note '" + note.getTitle() + "' created.");
        return new DecryptedNoteDto(note.getId(), note.getTitle(), note.getCategory(), req.content(), note.getUpdatedAt());
    }

    public List<DecryptedNoteDto> listNotes(String email) {
        UserEntity user = getUser(email);
        PasswordVaultEntity vault = requireVault(user.getId());
        SecretKey key = requireUnlockedKey(user.getId());
        return noteRepository.findByVaultIdOrderByUpdatedAtDesc(vault.getId()).stream()
            .map(n -> new DecryptedNoteDto(n.getId(), n.getTitle(), n.getCategory(),
                CryptoUtility.decryptAesGcm(n.getContentEncrypted(), n.getContentIv(), key), n.getUpdatedAt()))
            .toList();
    }

    @Transactional
    public void deleteNote(String email, Long noteId, String ip) {
        UserEntity user = getUser(email);
        PasswordVaultEntity vault = requireVault(user.getId());
        SecureNoteEntity note = noteRepository.findByIdAndVaultId(noteId, vault.getId())
            .orElseThrow(() -> new NotFoundException("Secure note not found."));
        noteRepository.delete(note);
        auditAndAlertService.recordAudit(user.getId(), email, "VAULT_NOTE_DELETED", "note:" + noteId,
            "MEDIUM", ip, "Deleted secure note.");
    }

    public PasswordGenerateResponse generatePassword(PasswordGenerateRequest req) {
        String pwd = CryptoUtility.generateStrongPassword(req.length(), req.upper(), req.lower(), req.digits(), req.symbols());
        PasswordStrength st = CryptoUtility.evaluateStrength(pwd);
        return new PasswordGenerateResponse(pwd, st.score(), st.label(), st.entropyBits());
    }

    public Map<String, Object> exportEncryptedVault(String email, String exportPassword, String ip) {
        if (exportPassword == null || exportPassword.length() < 8) {
            throw new BadRequestException("Export encryption passphrase must be at least 8 characters.");
        }
        List<DecryptedCredentialDto> creds = listCredentials(email, "", null);
        List<DecryptedNoteDto> notes = listNotes(email);
        UserEntity user = getUser(email);
        try {
            String json = objectMapper.writeValueAsString(Map.of(
                "exportedAt", Instant.now().toString(),
                "ownerEmail", email,
                "credentials", creds,
                "notes", notes
            ));
            String exportSalt = CryptoUtility.generateRandomSaltBase64();
            SecretKey exportKey = CryptoUtility.deriveAesKey(exportPassword, exportSalt, CryptoUtility.DEFAULT_KDF_ITERATIONS);
            EncryptedPayload encrypted = CryptoUtility.encryptAesGcm(json, exportKey);
            auditAndAlertService.recordAudit(user.getId(), email, "VAULT_EXPORTED", "user:" + user.getId(),
                "HIGH", ip, "Encrypted AES-256-GCM vault bundle exported (" + creds.size() + " credentials).");
            return Map.of(
                "algorithm", "AES-256-GCM",
                "kdfAlgorithm", CryptoUtility.KDF_ALGORITHM,
                "kdfIterations", CryptoUtility.DEFAULT_KDF_ITERATIONS,
                "kdfSalt", exportSalt,
                "payloadIv", encrypted.ivBase64(),
                "payloadCiphertext", encrypted.ciphertextBase64()
            );
        } catch (Exception ex) {
            throw new IllegalStateException("Encrypted export serialization failed", ex);
        }
    }

    @Transactional
    @SuppressWarnings("unchecked")
    public Map<String, Object> importEncryptedVault(String email, EncryptedBundleRequest req, String ip) {
        UserEntity user = getUser(email);
        requireVault(user.getId());
        requireUnlockedKey(user.getId());
        if (req.payloadCiphertext() == null || req.payloadIv() == null || req.kdfSalt() == null) {
            throw new BadRequestException("Encrypted bundle ciphertext, IV, and KDF salt are required.");
        }
        SecretKey exportKey = CryptoUtility.deriveAesKey(req.exportPassword(), req.kdfSalt(), CryptoUtility.DEFAULT_KDF_ITERATIONS);
        String plainJson;
        try {
            plainJson = CryptoUtility.decryptAesGcm(req.payloadCiphertext(), req.payloadIv(), exportKey);
            Map<String, Object> bundle = objectMapper.readValue(plainJson, Map.class);
            List<Map<String, Object>> creds = (List<Map<String, Object>>) bundle.getOrDefault("credentials", List.of());
            int imported = 0;
            for (Map<String, Object> c : creds) {
                createCredential(email, new CredentialCreateRequest(
                    null,
                    String.valueOf(c.getOrDefault("title", "Imported Entry")),
                    c.get("websiteUrl") != null ? String.valueOf(c.get("websiteUrl")) : null,
                    String.valueOf(c.getOrDefault("username", "")),
                    String.valueOf(c.getOrDefault("password", "Imported!2026#")),
                    null
                ), ip);
                imported++;
            }
            auditAndAlertService.recordAudit(user.getId(), email, "VAULT_IMPORTED", "user:" + user.getId(),
                "HIGH", ip, "Imported " + imported + " credentials from encrypted vault bundle.");
            return Map.of("importedCredentials", imported);
        } catch (SecurityException ex) {
            throw new UnauthorizedException("Invalid export passphrase or corrupted encrypted bundle.");
        } catch (Exception ex) {
            throw new BadRequestException("Unable to parse encrypted import bundle.");
        }
    }

    private DecryptedCredentialDto toDecryptedCredential(VaultCredentialEntity c, SecretKey key, Map<Long, String> folderNames, boolean reused) {
        boolean expiringSoon = c.getExpiresAt() != null && c.getExpiresAt().isBefore(Instant.now().plus(14, ChronoUnit.DAYS));
        return new DecryptedCredentialDto(
            c.getId(),
            c.getFolderId(),
            c.getFolderId() != null ? folderNames.getOrDefault(c.getFolderId(), "General") : "General",
            c.getTitle(),
            c.getWebsiteUrl(),
            CryptoUtility.decryptAesGcm(c.getUsernameEncrypted(), c.getUsernameIv(), key),
            CryptoUtility.decryptAesGcm(c.getPasswordEncrypted(), c.getPasswordIv(), key),
            c.getStrengthScore(),
            c.getStrengthLabel(),
            reused,
            expiringSoon,
            c.getExpiresAt(),
            c.getUpdatedAt()
        );
    }

    private VaultStatusDto buildStatus(Long userId, PasswordVaultEntity vault) {
        if (vault == null) {
            return new VaultStatusDto(false, false, 0, CryptoUtility.KDF_ALGORITHM, CryptoUtility.DEFAULT_KDF_ITERATIONS, 600, 0, 0, 0, 0, 0);
        }
        UnlockedKeyEntry entry = activeKeys.get(userId);
        boolean unlocked = false;
        long remaining = 0;
        if (entry != null) {
            if (entry.expiresAt().isAfter(Instant.now())) {
                unlocked = true;
                remaining = ChronoUnit.SECONDS.between(Instant.now(), entry.expiresAt());
            } else {
                activeKeys.remove(userId);
            }
        }
        List<VaultCredentialEntity> creds = credentialRepository.findByVaultIdOrderByUpdatedAtDesc(vault.getId());
        Map<String, Long> fpCounts = new HashMap<>();
        creds.forEach(c -> fpCounts.merge(c.getPasswordFingerprint(), 1L, Long::sum));
        long reused = creds.stream().filter(c -> fpCounts.getOrDefault(c.getPasswordFingerprint(), 0L) > 1).count();
        long weak = creds.stream().filter(c -> "WEAK".equals(c.getStrengthLabel())).count();
        Instant soon = Instant.now().plus(14, ChronoUnit.DAYS);
        long expiring = creds.stream().filter(c -> c.getExpiresAt() != null && c.getExpiresAt().isBefore(soon)).count();
        long notes = noteRepository.findByVaultIdOrderByUpdatedAtDesc(vault.getId()).size();
        return new VaultStatusDto(true, unlocked, remaining, vault.getKdfAlgorithm(), vault.getKdfIterations(),
            vault.getAutoLockSeconds(), creds.size(), reused, weak, expiring, notes);
    }

    private Map<Long, String> folderNameMap(Long vaultId) {
        Map<Long, String> map = new HashMap<>();
        folderRepository.findByVaultIdOrderByNameAsc(vaultId).forEach(f -> map.put(f.getId(), f.getName()));
        return map;
    }

    private SecretKey requireUnlockedKey(Long userId) {
        UnlockedKeyEntry entry = activeKeys.get(userId);
        if (entry == null || entry.expiresAt().isBefore(Instant.now())) {
            activeKeys.remove(userId);
            throw new ForbiddenException("Password vault is locked. Unlock with your master password first.");
        }
        return entry.key();
    }

    private PasswordVaultEntity requireVault(Long userId) {
        return vaultRepository.findByUserId(userId)
            .orElseThrow(() -> new NotFoundException("Vault is not initialized yet."));
    }

    private UserEntity getUser(String email) {
        return userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new NotFoundException("User account not found."));
    }
}
