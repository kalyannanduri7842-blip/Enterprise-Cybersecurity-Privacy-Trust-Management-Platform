package com.securevault.dto;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class SecureVaultDtos {
    private SecureVaultDtos() {}

    public record ApiResponse<T>(boolean success, String message, T data) {
        public static <T> ApiResponse<T> ok(String msg, T data) { return new ApiResponse<>(true, msg, data); }
        public static <T> ApiResponse<T> ok(T data) { return new ApiResponse<>(true, "OK", data); }
    }

    // Auth & Identity
    public record RegisterRequest(
        @NotBlank @Size(min = 2, max = 100) String fullName,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 10, max = 128) String password,
        String department,
        String jobTitle
    ) {}

    public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password,
        String mfaCode
    ) {}

    public record RefreshRequest(@NotBlank String refreshToken) {}
    public record LogoutRequest(String refreshToken, boolean allDevices) {}
    public record ForgotPasswordRequest(@NotBlank @Email String email) {}
    public record ResetPasswordRequest(@NotBlank String token, @NotBlank @Size(min = 10, max = 128) String newPassword) {}
    public record ChangePasswordRequest(@NotBlank String currentPassword, @NotBlank @Size(min = 10, max = 128) String newPassword) {}
    public record VerifyEmailRequest(@NotBlank String token) {}
    public record MfaVerifyRequest(@NotBlank String code) {}
    public record MfaToggleRequest(boolean enabled, String code) {}

    public record UserSummaryDto(
        Long id,
        String fullName,
        String email,
        boolean active,
        boolean emailVerified,
        boolean mfaEnabled,
        List<String> roles,
        String department,
        String jobTitle,
        Instant lockedUntil
    ) {}

    public record AuthResponse(
        String accessToken,
        String refreshToken,
        String sessionUid,
        long expiresInSeconds,
        boolean mfaRequired,
        UserSummaryDto user
    ) {}

    // Password Vault
    public record VaultInitRequest(@NotBlank @Size(min = 10, max = 128) String masterPassword, Integer autoLockSeconds) {}
    public record VaultUnlockRequest(@NotBlank String masterPassword) {}
    public record FolderCreateRequest(@NotBlank @Size(min = 1, max = 80) String name) {}

    public record CredentialCreateRequest(
        Long folderId,
        @NotBlank @Size(max = 140) String title,
        @Size(max = 255) String websiteUrl,
        @NotBlank @Size(max = 180) String username,
        @NotBlank @Size(max = 256) String password,
        Instant expiresAt
    ) {}

    public record NoteCreateRequest(
        @NotBlank @Size(max = 140) String title,
        @Size(max = 60) String category,
        @NotBlank @Size(max = 3000) String content
    ) {}

    public record PasswordGenerateRequest(int length, boolean upper, boolean lower, boolean digits, boolean symbols) {}
    public record PasswordGenerateResponse(String password, int strengthScore, String strengthLabel, double entropyBits) {}

    public record VaultStatusDto(
        boolean initialized,
        boolean unlocked,
        long unlockRemainingSeconds,
        String kdfAlgorithm,
        int kdfIterations,
        int autoLockSeconds,
        long totalCredentials,
        long reusedPasswordCount,
        long weakPasswordCount,
        long expiringSoonCount,
        long totalNotes
    ) {}

    public record DecryptedCredentialDto(
        Long id,
        Long folderId,
        String folderName,
        String title,
        String websiteUrl,
        String username,
        String password,
        int strengthScore,
        String strengthLabel,
        boolean reused,
        boolean expiringSoon,
        Instant expiresAt,
        Instant updatedAt
    ) {}

    public record DecryptedNoteDto(Long id, String title, String category, String content, Instant updatedAt) {}

    public record EncryptedBundleRequest(@NotBlank String exportPassword, String payloadCiphertext, String payloadIv, String kdfSalt) {}

    // URL Scanner
    public record UrlScanSubmitRequest(@NotBlank @Size(max = 1024) String url) {}
    public record ThreatIndicatorDto(String code, String severity, String description, int weight) {}
    public record UrlScanDto(
        Long requestId,
        String submittedUrl,
        String normalizedDomain,
        String scheme,
        boolean ssrfBlocked,
        String blockReason,
        int riskScore,
        String riskLevel,
        boolean httpsValid,
        String domainReputation,
        String certificateStatus,
        List<String> recommendations,
        String safetyDisclaimer,
        List<ThreatIndicatorDto> indicators,
        Instant evaluatedAt
    ) {}

    // Sessions, Alerts, Audit, Policies, Analytics
    public record SessionDto(
        Long id,
        String sessionUid,
        Long userId,
        String userEmail,
        String ipAddress,
        String browser,
        String osName,
        String deviceType,
        String approxLocation,
        boolean active,
        boolean suspicious,
        boolean current,
        Instant createdAt,
        Instant lastSeenAt,
        Instant revokedAt
    ) {}

    public record AlertStatusUpdateRequest(@NotBlank String status) {}
    public record PolicyUpdateRequest(@NotBlank String policyKey, @NotBlank String policyValue) {}
    public record UserRoleStatusUpdateRequest(Boolean active, List<String> roles, String rationale) {}

    public record AuditIntegrityReport(boolean valid, long checkedEntries, Long brokenAtId, String summary) {}

    public record DashboardAnalyticsDto(
        Map<String, Object> kpis,
        List<Map<String, Object>> loginTrends,
        List<Map<String, Object>> incidentsByCategory,
        List<Map<String, Object>> passwordStrengthDistribution
    ) {}
}
