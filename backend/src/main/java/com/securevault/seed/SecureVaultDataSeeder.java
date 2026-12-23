package com.securevault.seed;

import com.securevault.dto.SecureVaultDtos.CredentialCreateRequest;
import com.securevault.dto.SecureVaultDtos.NoteCreateRequest;
import com.securevault.dto.SecureVaultDtos.VaultInitRequest;
import com.securevault.entity.GovernanceAuditEntities.SecurityAlertEntity;
import com.securevault.entity.GovernanceAuditEntities.SecurityIncidentEntity;
import com.securevault.entity.GovernanceAuditEntities.SecurityPolicyEntity;
import com.securevault.entity.IdentitySessionEntities.*;
import com.securevault.enums.SecurityEnums.RoleType;
import com.securevault.repository.SecureVaultRepositories.*;
import com.securevault.service.AuditAndAlertService;
import com.securevault.service.UrlScannerService;
import com.securevault.service.VaultService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Set;

@Component
public class SecureVaultDataSeeder implements CommandLineRunner {
    private static final String DEMO_PASSWORD = "SecureVault@1234";
    private static final String DEMO_VAULT_MASTER = "VaultMaster@2026";

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final MfaSettingRepository mfaRepository;
    private final SecurityPolicyRepository policyRepository;
    private final SecurityIncidentRepository incidentRepository;
    private final SecurityAlertRepository alertRepository;
    private final PasswordEncoder passwordEncoder;
    private final VaultService vaultService;
    private final UrlScannerService urlScannerService;
    private final AuditAndAlertService auditAndAlertService;

    public SecureVaultDataSeeder(RoleRepository roleRepository,
                                 PermissionRepository permissionRepository,
                                 UserRepository userRepository,
                                 UserProfileRepository profileRepository,
                                 MfaSettingRepository mfaRepository,
                                 SecurityPolicyRepository policyRepository,
                                 SecurityIncidentRepository incidentRepository,
                                 SecurityAlertRepository alertRepository,
                                 PasswordEncoder passwordEncoder,
                                 VaultService vaultService,
                                 UrlScannerService urlScannerService,
                                 AuditAndAlertService auditAndAlertService) {
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.mfaRepository = mfaRepository;
        this.policyRepository = policyRepository;
        this.incidentRepository = incidentRepository;
        this.alertRepository = alertRepository;
        this.passwordEncoder = passwordEncoder;
        this.vaultService = vaultService;
        this.urlScannerService = urlScannerService;
        this.auditAndAlertService = auditAndAlertService;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) return;

        PermissionEntity permManageUsers = createPerm("USERS_MANAGE", "Manage user accounts and roles");
        PermissionEntity permAuditRead = createPerm("AUDIT_READ", "Read and export security audit logs");
        PermissionEntity permPolicyEdit = createPerm("POLICY_EDIT", "Configure enterprise security policies");
        PermissionEntity permVaultUse = createPerm("VAULT_ACCESS", "Use personal encrypted password vault");

        RoleEntity superAdminRole = createRole(RoleType.SUPER_ADMIN.name(), "Global platform security authority", Set.of(permManageUsers, permAuditRead, permPolicyEdit, permVaultUse));
        RoleEntity secAdminRole = createRole(RoleType.SECURITY_ADMIN.name(), "Security operations and incident administration", Set.of(permManageUsers, permAuditRead, permPolicyEdit, permVaultUse));
        RoleEntity userRole = createRole(RoleType.REGULAR_USER.name(), "Vault and URL scanner standard user", Set.of(permVaultUse));
        RoleEntity auditorRole = createRole(RoleType.SECURITY_AUDITOR.name(), "Read-only compliance & audit reviewer", Set.of(permAuditRead));

        UserEntity superAdmin = createUser("Elena Rostova", "superadmin@securevault.demo", superAdminRole, "Security Governance", "Chief Information Security Officer");
        UserEntity secAdmin = createUser("Marcus Vance", "secadmin@securevault.demo", secAdminRole, "SOC Operations", "Lead Security Administrator");
        UserEntity regularUser = createUser("Priya Nair", "user@securevault.demo", userRole, "Cloud Engineering", "Senior Platform Engineer");
        createUser("David Kim", "auditor@securevault.demo", auditorRole, "Internal Audit & Compliance", "Lead Security Auditor");

        seedPolicy("AUTH_LOCKOUT_ATTEMPTS", "5", "Maximum consecutive failed logins before temporary lockout");
        seedPolicy("AUTH_LOCKOUT_MINUTES", "15", "Lockout window duration in minutes");
        seedPolicy("JWT_ACCESS_TTL_MINUTES", "15", "Short-lived JWT access token TTL");
        seedPolicy("VAULT_AUTO_LOCK_SECONDS", "600", "Automatic vault lock timeout on inactivity");
        seedPolicy("URL_SSRF_STRICT_MODE", "ENABLED", "Block RFC1918, loopback, metadata, and private DNS resolution");

        auditAndAlertService.recordAudit(superAdmin.getId(), superAdmin.getEmail(), "SYSTEM_BOOTSTRAPPED",
            "platform:securevault", "INFO", "127.0.0.1", "Initialized 25-table schema, RBAC permissions, and security policies.");

        // Initialize demo encrypted vault for user@securevault.demo
        vaultService.initializeVault(regularUser.getEmail(), new VaultInitRequest(DEMO_VAULT_MASTER, 600), "127.0.0.1");
        vaultService.createCredential(regularUser.getEmail(), new CredentialCreateRequest(
            null, "GitHub Enterprise SSO", "https://github.com/login", "priya.nair@enterprise.io",
            "G!thub9#Tr0ngVaultKey2026", Instant.now().plus(90, ChronoUnit.DAYS)), "127.0.0.1");
        vaultService.createCredential(regularUser.getEmail(), new CredentialCreateRequest(
            null, "AWS Production Console", "https://console.aws.amazon.com", "sec-ops-priya",
            "Aw$Cl0ud!Adm1n#8842", Instant.now().plus(7, ChronoUnit.DAYS)), "127.0.0.1");
        vaultService.createCredential(regularUser.getEmail(), new CredentialCreateRequest(
            null, "Legacy Portal (Needs Rotation)", "http://legacy.corp-example.org", "pnair_legacy",
            "weakpass123", Instant.now().plus(3, ChronoUnit.DAYS)), "127.0.0.1");
        vaultService.createNote(regularUser.getEmail(), new NoteCreateRequest(
            "Hardware YubiKey Recovery Codes", "RECOVERY", "Backup Slot 1: 4920-9918-XK | Emergency Escalation Contact: soc@securevault.demo"), "127.0.0.1");
        vaultService.lockVault(regularUser.getEmail(), "127.0.0.1");

        // Seed URL scanner samples (static analysis & SSRF blocks only)
        urlScannerService.scanUrl(regularUser.getEmail(), "https://github.com/spring-projects/spring-boot", "127.0.0.1");
        urlScannerService.scanUrl(secAdmin.getEmail(), "http://paypa1-security-verify.tk/login", "127.0.0.1");
        urlScannerService.scanUrl(secAdmin.getEmail(), "http://169.254.169.254/latest/meta-data/", "127.0.0.1");

        SecurityIncidentEntity inc1 = new SecurityIncidentEntity();
        inc1.setIncidentCode("INC-2026-001");
        inc1.setCategory("PHISHING_SUSPICION");
        inc1.setSeverity("HIGH");
        inc1.setSummary("Lookalike credential lure domain paypa1-security-verify.tk flagged by URL engine");
        inc1.setStatus("INVESTIGATING");
        inc1.setReportedBy(secAdmin.getId());
        inc1.setAssignedTo(secAdmin.getId());
        incidentRepository.save(inc1);

        SecurityIncidentEntity inc2 = new SecurityIncidentEntity();
        inc2.setIncidentCode("INC-2026-002");
        inc2.setCategory("SSRF_GUARD_BLOCK");
        inc2.setSeverity("CRITICAL");
        inc2.setSummary("Blocked submission targeting AWS IMDS metadata endpoint 169.254.169.254");
        inc2.setStatus("CONTAINED");
        inc2.setReportedBy(secAdmin.getId());
        incidentRepository.save(inc2);

        if (alertRepository.count() == 0) {
            SecurityAlertEntity sa = new SecurityAlertEntity();
            sa.setAlertType("SECURITY_POSTURE");
            sa.setSeverity("LOW");
            sa.setTitle("Baseline Security Policies Enforced");
            sa.setDescription("All defense-in-depth HTTP headers, AES-256-GCM vault ciphers, and SSRF guards are active.");
            sa.setStatus("ACKNOWLEDGED");
            alertRepository.save(sa);
        }

        System.out.println("[SecureVault Seed] Seeded 4 RBAC users, encrypted demo vault, SSRF/phishing URL scans, policies, and hash-chained audit logs.");
    }

    private PermissionEntity createPerm(String code, String desc) {
        PermissionEntity p = new PermissionEntity();
        p.setCode(code);
        p.setDescription(desc);
        return permissionRepository.save(p);
    }

    private RoleEntity createRole(String name, String desc, Set<PermissionEntity> perms) {
        RoleEntity r = new RoleEntity();
        r.setName(name);
        r.setDescription(desc);
        r.setPermissions(perms);
        return roleRepository.save(r);
    }

    private UserEntity createUser(String name, String email, RoleEntity role, String dept, String title) {
        UserEntity u = new UserEntity();
        u.setFullName(name);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(DEMO_PASSWORD));
        u.setActive(true);
        u.setEmailVerified(true);
        u.setRoles(Set.of(role));
        u = userRepository.save(u);

        UserProfileEntity p = new UserProfileEntity();
        p.setUserId(u.getId());
        p.setDepartment(dept);
        p.setJobTitle(title);
        p.setSecurityTier("ENTERPRISE");
        profileRepository.save(p);

        MfaSettingEntity mfa = new MfaSettingEntity();
        mfa.setUserId(u.getId());
        mfa.setMfaEnabled(false);
        mfaRepository.save(mfa);
        return u;
    }

    private void seedPolicy(String key, String value, String desc) {
        SecurityPolicyEntity p = new SecurityPolicyEntity();
        p.setPolicyKey(key);
        p.setPolicyValue(value);
        p.setDescription(desc);
        p.setUpdatedBy("superadmin@securevault.demo");
        policyRepository.save(p);
    }
}
