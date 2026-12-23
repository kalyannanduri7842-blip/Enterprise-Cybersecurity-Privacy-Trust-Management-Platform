package com.securevault.repository;

import com.securevault.entity.GovernanceAuditEntities.*;
import com.securevault.entity.IdentitySessionEntities.*;
import com.securevault.entity.VaultThreatEntities.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public final class SecureVaultRepositories {
    private SecureVaultRepositories() {}

    public interface RoleRepository extends JpaRepository<RoleEntity, Long> {
        Optional<RoleEntity> findByName(String name);
    }

    public interface PermissionRepository extends JpaRepository<PermissionEntity, Long> {
        Optional<PermissionEntity> findByCode(String code);
    }

    public interface UserRepository extends JpaRepository<UserEntity, Long> {
        Optional<UserEntity> findByEmailIgnoreCase(String email);
        boolean existsByEmailIgnoreCase(String email);
    }

    public interface UserProfileRepository extends JpaRepository<UserProfileEntity, Long> {
        Optional<UserProfileEntity> findByUserId(Long userId);
    }

    public interface MfaSettingRepository extends JpaRepository<MfaSettingEntity, Long> {
        Optional<MfaSettingEntity> findByUserId(Long userId);
    }

    public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationTokenEntity, Long> {
        Optional<EmailVerificationTokenEntity> findByTokenHash(String tokenHash);
    }

    public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetTokenEntity, Long> {
        Optional<PasswordResetTokenEntity> findByTokenHash(String tokenHash);
    }

    public interface UserSessionRepository extends JpaRepository<UserSessionEntity, Long> {
        Optional<UserSessionEntity> findBySessionUid(String sessionUid);
        List<UserSessionEntity> findByUserIdOrderByCreatedAtDesc(Long userId);
        List<UserSessionEntity> findByUserIdAndActiveTrue(Long userId);
        List<UserSessionEntity> findAllByOrderByCreatedAtDesc();
        long countByActiveTrue();
    }

    public interface RefreshTokenRepository extends JpaRepository<RefreshTokenEntity, Long> {
        Optional<RefreshTokenEntity> findByTokenHash(String tokenHash);
        List<RefreshTokenEntity> findByFamilyId(String familyId);
        List<RefreshTokenEntity> findByUserIdAndRevokedFalse(Long userId);
    }

    public interface LoginAttemptRepository extends JpaRepository<LoginAttemptEntity, Long> {
        List<LoginAttemptEntity> findTop100ByOrderByAttemptedAtDesc();
        long countBySuccessFalse();
    }

    public interface PasswordVaultRepository extends JpaRepository<PasswordVaultEntity, Long> {
        Optional<PasswordVaultEntity> findByUserId(Long userId);
    }

    public interface VaultFolderRepository extends JpaRepository<VaultFolderEntity, Long> {
        List<VaultFolderEntity> findByVaultIdOrderByNameAsc(Long vaultId);
        Optional<VaultFolderEntity> findByVaultIdAndNameIgnoreCase(Long vaultId, String name);
    }

    public interface VaultCredentialRepository extends JpaRepository<VaultCredentialEntity, Long> {
        List<VaultCredentialEntity> findByVaultIdOrderByUpdatedAtDesc(Long vaultId);
        Optional<VaultCredentialEntity> findByIdAndVaultId(Long id, Long vaultId);
        long countByPasswordFingerprintAndVaultId(String passwordFingerprint, Long vaultId);
    }

    public interface SecureNoteRepository extends JpaRepository<SecureNoteEntity, Long> {
        List<SecureNoteEntity> findByVaultIdOrderByUpdatedAtDesc(Long vaultId);
        Optional<SecureNoteEntity> findByIdAndVaultId(Long id, Long vaultId);
    }

    public interface UrlScanRequestRepository extends JpaRepository<UrlScanRequestEntity, Long> {
        List<UrlScanRequestEntity> findBySubmittedByOrderBySubmittedAtDesc(Long submittedBy);
        List<UrlScanRequestEntity> findTop100ByOrderBySubmittedAtDesc();
    }

    public interface UrlScanResultRepository extends JpaRepository<UrlScanResultEntity, Long> {
        Optional<UrlScanResultEntity> findByRequestId(Long requestId);
        long countByRiskLevelIn(List<String> riskLevels);
    }

    public interface UrlThreatIndicatorRepository extends JpaRepository<UrlThreatIndicatorEntity, Long> {
        List<UrlThreatIndicatorEntity> findByResultId(Long resultId);
    }

    public interface SecurityAlertRepository extends JpaRepository<SecurityAlertEntity, Long> {
        List<SecurityAlertEntity> findAllByOrderByCreatedAtDesc();
        List<SecurityAlertEntity> findByUserIdOrderByCreatedAtDesc(Long userId);
        long countBySeverityAndStatus(String severity, String status);
    }

    public interface SecurityIncidentRepository extends JpaRepository<SecurityIncidentEntity, Long> {
        List<SecurityIncidentEntity> findAllByOrderByCreatedAtDesc();
    }

    public interface AuditLogRepository extends JpaRepository<AuditLogEntity, Long> {
        Optional<AuditLogEntity> findTopByOrderByIdDesc();
        List<AuditLogEntity> findAllByOrderByIdAsc();
        List<AuditLogEntity> findAllByOrderByIdDesc();
    }

    public interface SecurityPolicyRepository extends JpaRepository<SecurityPolicyEntity, Long> {
        Optional<SecurityPolicyEntity> findByPolicyKey(String policyKey);
        List<SecurityPolicyEntity> findAllByOrderByPolicyKeyAsc();
    }

    public interface UserNotificationRepository extends JpaRepository<UserNotificationEntity, Long> {
        List<UserNotificationEntity> findByUserIdOrderByCreatedAtDesc(Long userId);
    }

    public interface AdminActionRepository extends JpaRepository<AdminActionEntity, Long> {
        List<AdminActionEntity> findTop100ByOrderByPerformedAtDesc();
    }
}
