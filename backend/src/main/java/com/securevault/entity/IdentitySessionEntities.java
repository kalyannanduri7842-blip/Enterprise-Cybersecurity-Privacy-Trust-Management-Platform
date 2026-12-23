package com.securevault.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

public final class IdentitySessionEntities {
    private IdentitySessionEntities() {}

    @Entity
    @Table(name = "permissions")
    public static class PermissionEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(nullable = false, unique = true, length = 100)
        private String code;
        @Column(nullable = false, length = 255)
        private String description;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    @Entity
    @Table(name = "roles")
    public static class RoleEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(nullable = false, unique = true, length = 50)
        private String name;
        @Column(nullable = false, length = 255)
        private String description;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        @ManyToMany(fetch = FetchType.EAGER)
        @JoinTable(name = "role_permissions",
            joinColumns = @JoinColumn(name = "role_id"),
            inverseJoinColumns = @JoinColumn(name = "permission_id"))
        private Set<PermissionEntity> permissions = new HashSet<>();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Set<PermissionEntity> getPermissions() { return permissions; }
        public void setPermissions(Set<PermissionEntity> permissions) { this.permissions = permissions; }
    }

    @Entity
    @Table(name = "users")
    public static class UserEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "full_name", nullable = false, length = 120)
        private String fullName;
        @Column(nullable = false, unique = true, length = 160)
        private String email;
        @Column(name = "password_hash", nullable = false, length = 255)
        private String passwordHash;
        @Column(nullable = false)
        private Boolean active = true;
        @Column(name = "email_verified", nullable = false)
        private Boolean emailVerified = false;
        @Column(name = "failed_login_attempts", nullable = false)
        private Integer failedLoginAttempts = 0;
        @Column(name = "locked_until")
        private Instant lockedUntil;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();
        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        @ManyToMany(fetch = FetchType.EAGER)
        @JoinTable(name = "user_roles",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "role_id"))
        private Set<RoleEntity> roles = new HashSet<>();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPasswordHash() { return passwordHash; }
        public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
        public Boolean getEmailVerified() { return emailVerified; }
        public void setEmailVerified(Boolean emailVerified) { this.emailVerified = emailVerified; }
        public Integer getFailedLoginAttempts() { return failedLoginAttempts; }
        public void setFailedLoginAttempts(Integer failedLoginAttempts) { this.failedLoginAttempts = failedLoginAttempts; }
        public Instant getLockedUntil() { return lockedUntil; }
        public void setLockedUntil(Instant lockedUntil) { this.lockedUntil = lockedUntil; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
        public Set<RoleEntity> getRoles() { return roles; }
        public void setRoles(Set<RoleEntity> roles) { this.roles = roles; }
    }

    @Entity
    @Table(name = "user_profiles")
    public static class UserProfileEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "user_id", nullable = false, unique = true)
        private Long userId;
        @Column(length = 100)
        private String department;
        @Column(name = "job_title", length = 100)
        private String jobTitle;
        @Column(length = 30)
        private String phone;
        @Column(length = 60)
        private String timezone = "UTC";
        @Column(name = "security_tier", length = 40)
        private String securityTier = "STANDARD";

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getDepartment() { return department; }
        public void setDepartment(String department) { this.department = department; }
        public String getJobTitle() { return jobTitle; }
        public void setJobTitle(String jobTitle) { this.jobTitle = jobTitle; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getTimezone() { return timezone; }
        public void setTimezone(String timezone) { this.timezone = timezone; }
        public String getSecurityTier() { return securityTier; }
        public void setSecurityTier(String securityTier) { this.securityTier = securityTier; }
    }

    @Entity
    @Table(name = "mfa_settings")
    public static class MfaSettingEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "user_id", nullable = false, unique = true)
        private Long userId;
        @Column(name = "mfa_enabled", nullable = false)
        private Boolean mfaEnabled = false;
        @Column(name = "totp_secret_hash", length = 128)
        private String totpSecretHash;
        @Column(name = "backup_code_hash", length = 128)
        private String backupCodeHash;
        @Column(name = "last_verified_at")
        private Instant lastVerifiedAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public Boolean getMfaEnabled() { return mfaEnabled; }
        public void setMfaEnabled(Boolean mfaEnabled) { this.mfaEnabled = mfaEnabled; }
        public String getTotpSecretHash() { return totpSecretHash; }
        public void setTotpSecretHash(String totpSecretHash) { this.totpSecretHash = totpSecretHash; }
        public String getBackupCodeHash() { return backupCodeHash; }
        public void setBackupCodeHash(String backupCodeHash) { this.backupCodeHash = backupCodeHash; }
        public Instant getLastVerifiedAt() { return lastVerifiedAt; }
        public void setLastVerifiedAt(Instant lastVerifiedAt) { this.lastVerifiedAt = lastVerifiedAt; }
    }

    @Entity
    @Table(name = "email_verification_tokens")
    public static class EmailVerificationTokenEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "user_id", nullable = false)
        private Long userId;
        @Column(name = "token_hash", nullable = false, unique = true, length = 128)
        private String tokenHash;
        @Column(name = "expires_at", nullable = false)
        private Instant expiresAt;
        @Column(name = "verified_at")
        private Instant verifiedAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getTokenHash() { return tokenHash; }
        public void setTokenHash(String tokenHash) { this.tokenHash = tokenHash; }
        public Instant getExpiresAt() { return expiresAt; }
        public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
        public Instant getVerifiedAt() { return verifiedAt; }
        public void setVerifiedAt(Instant verifiedAt) { this.verifiedAt = verifiedAt; }
    }

    @Entity
    @Table(name = "password_reset_tokens")
    public static class PasswordResetTokenEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "user_id", nullable = false)
        private Long userId;
        @Column(name = "token_hash", nullable = false, unique = true, length = 128)
        private String tokenHash;
        @Column(name = "expires_at", nullable = false)
        private Instant expiresAt;
        @Column(name = "used_at")
        private Instant usedAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getTokenHash() { return tokenHash; }
        public void setTokenHash(String tokenHash) { this.tokenHash = tokenHash; }
        public Instant getExpiresAt() { return expiresAt; }
        public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
        public Instant getUsedAt() { return usedAt; }
        public void setUsedAt(Instant usedAt) { this.usedAt = usedAt; }
    }

    @Entity
    @Table(name = "user_sessions")
    public static class UserSessionEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "session_uid", nullable = false, unique = true, length = 64)
        private String sessionUid;
        @Column(name = "user_id", nullable = false)
        private Long userId;
        @Column(name = "ip_address", nullable = false, length = 64)
        private String ipAddress;
        @Column(name = "user_agent", nullable = false, length = 255)
        private String userAgent;
        @Column(nullable = false, length = 80)
        private String browser;
        @Column(name = "os_name", nullable = false, length = 80)
        private String osName;
        @Column(name = "device_type", nullable = false, length = 40)
        private String deviceType;
        @Column(name = "approx_location", length = 120)
        private String approxLocation = "Local Network";
        @Column(nullable = false)
        private Boolean active = true;
        @Column(nullable = false)
        private Boolean suspicious = false;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();
        @Column(name = "last_seen_at", nullable = false)
        private Instant lastSeenAt = Instant.now();
        @Column(name = "revoked_at")
        private Instant revokedAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getSessionUid() { return sessionUid; }
        public void setSessionUid(String sessionUid) { this.sessionUid = sessionUid; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getIpAddress() { return ipAddress; }
        public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }
        public String getUserAgent() { return userAgent; }
        public void setUserAgent(String userAgent) { this.userAgent = userAgent; }
        public String getBrowser() { return browser; }
        public void setBrowser(String browser) { this.browser = browser; }
        public String getOsName() { return osName; }
        public void setOsName(String osName) { this.osName = osName; }
        public String getDeviceType() { return deviceType; }
        public void setDeviceType(String deviceType) { this.deviceType = deviceType; }
        public String getApproxLocation() { return approxLocation; }
        public void setApproxLocation(String approxLocation) { this.approxLocation = approxLocation; }
        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
        public Boolean getSuspicious() { return suspicious; }
        public void setSuspicious(Boolean suspicious) { this.suspicious = suspicious; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getLastSeenAt() { return lastSeenAt; }
        public void setLastSeenAt(Instant lastSeenAt) { this.lastSeenAt = lastSeenAt; }
        public Instant getRevokedAt() { return revokedAt; }
        public void setRevokedAt(Instant revokedAt) { this.revokedAt = revokedAt; }
    }

    @Entity
    @Table(name = "refresh_tokens")
    public static class RefreshTokenEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "token_hash", nullable = false, unique = true, length = 128)
        private String tokenHash;
        @Column(name = "family_id", nullable = false, length = 64)
        private String familyId;
        @Column(name = "user_id", nullable = false)
        private Long userId;
        @Column(name = "session_id", nullable = false)
        private Long sessionId;
        @Column(name = "parent_token_id")
        private Long parentTokenId;
        @Column(name = "expires_at", nullable = false)
        private Instant expiresAt;
        @Column(name = "used_at")
        private Instant usedAt;
        @Column(nullable = false)
        private Boolean revoked = false;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getTokenHash() { return tokenHash; }
        public void setTokenHash(String tokenHash) { this.tokenHash = tokenHash; }
        public String getFamilyId() { return familyId; }
        public void setFamilyId(String familyId) { this.familyId = familyId; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public Long getSessionId() { return sessionId; }
        public void setSessionId(Long sessionId) { this.sessionId = sessionId; }
        public Long getParentTokenId() { return parentTokenId; }
        public void setParentTokenId(Long parentTokenId) { this.parentTokenId = parentTokenId; }
        public Instant getExpiresAt() { return expiresAt; }
        public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
        public Instant getUsedAt() { return usedAt; }
        public void setUsedAt(Instant usedAt) { this.usedAt = usedAt; }
        public Boolean getRevoked() { return revoked; }
        public void setRevoked(Boolean revoked) { this.revoked = revoked; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "login_attempts")
    public static class LoginAttemptEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(nullable = false, length = 160)
        private String email;
        @Column(name = "ip_address", nullable = false, length = 64)
        private String ipAddress;
        @Column(name = "user_agent", length = 255)
        private String userAgent;
        @Column(nullable = false)
        private Boolean success;
        @Column(name = "failure_reason", length = 120)
        private String failureReason;
        @Column(name = "attempted_at", nullable = false)
        private Instant attemptedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getIpAddress() { return ipAddress; }
        public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }
        public String getUserAgent() { return userAgent; }
        public void setUserAgent(String userAgent) { this.userAgent = userAgent; }
        public Boolean getSuccess() { return success; }
        public void setSuccess(Boolean success) { this.success = success; }
        public String getFailureReason() { return failureReason; }
        public void setFailureReason(String failureReason) { this.failureReason = failureReason; }
        public Instant getAttemptedAt() { return attemptedAt; }
        public void setAttemptedAt(Instant attemptedAt) { this.attemptedAt = attemptedAt; }
    }
}
