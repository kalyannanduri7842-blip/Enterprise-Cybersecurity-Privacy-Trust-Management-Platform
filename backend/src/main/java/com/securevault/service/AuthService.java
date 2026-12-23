package com.securevault.service;

import com.securevault.dto.SecureVaultDtos.*;
import com.securevault.entity.IdentitySessionEntities.*;
import com.securevault.enums.SecurityEnums.RoleType;
import com.securevault.exception.SecureVaultExceptions.*;
import com.securevault.repository.SecureVaultRepositories.*;
import com.securevault.security.CryptoUtility;
import com.securevault.security.JwtTokenProvider;
import com.securevault.security.RateLimiterService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserProfileRepository profileRepository;
    private final MfaSettingRepository mfaRepository;
    private final EmailVerificationTokenRepository emailTokenRepository;
    private final PasswordResetTokenRepository resetTokenRepository;
    private final UserSessionRepository sessionRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final LoginAttemptRepository loginAttemptRepository;
    private final SecurityPolicyRepository policyRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final RateLimiterService rateLimiter;
    private final AuditAndAlertService auditAndAlertService;

    public AuthService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       UserProfileRepository profileRepository,
                       MfaSettingRepository mfaRepository,
                       EmailVerificationTokenRepository emailTokenRepository,
                       PasswordResetTokenRepository resetTokenRepository,
                       UserSessionRepository sessionRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       LoginAttemptRepository loginAttemptRepository,
                       SecurityPolicyRepository policyRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider jwtTokenProvider,
                       RateLimiterService rateLimiter,
                       AuditAndAlertService auditAndAlertService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.profileRepository = profileRepository;
        this.mfaRepository = mfaRepository;
        this.emailTokenRepository = emailTokenRepository;
        this.resetTokenRepository = resetTokenRepository;
        this.sessionRepository = sessionRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.loginAttemptRepository = loginAttemptRepository;
        this.policyRepository = policyRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.rateLimiter = rateLimiter;
        this.auditAndAlertService = auditAndAlertService;
    }

    @Transactional
    public Map<String, Object> register(RegisterRequest req, String ip) {
        if (!rateLimiter.allowRequest("register:" + ip, 10, 60_000)) {
            throw new RateLimitException("Too many registration attempts. Please retry shortly.");
        }
        if (userRepository.existsByEmailIgnoreCase(req.email())) {
            throw new ConflictException("An account with this email already exists.");
        }
        RoleEntity userRole = roleRepository.findByName(RoleType.REGULAR_USER.name())
            .orElseThrow(() -> new NotFoundException("Default role REGULAR_USER not configured."));

        UserEntity user = new UserEntity();
        user.setFullName(req.fullName().trim());
        user.setEmail(req.email().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setActive(true);
        user.setEmailVerified(false);
        user.setRoles(Set.of(userRole));
        user = userRepository.save(user);

        UserProfileEntity profile = new UserProfileEntity();
        profile.setUserId(user.getId());
        profile.setDepartment(req.department() != null ? req.department() : "General");
        profile.setJobTitle(req.jobTitle() != null ? req.jobTitle() : "Member");
        profileRepository.save(profile);

        MfaSettingEntity mfa = new MfaSettingEntity();
        mfa.setUserId(user.getId());
        mfa.setMfaEnabled(false);
        mfaRepository.save(mfa);

        String rawVerifyToken = CryptoUtility.generateOpaqueToken(24);
        EmailVerificationTokenEntity evt = new EmailVerificationTokenEntity();
        evt.setUserId(user.getId());
        evt.setTokenHash(CryptoUtility.sha256Hex(rawVerifyToken));
        evt.setExpiresAt(Instant.now().plus(24, ChronoUnit.HOURS));
        emailTokenRepository.save(evt);

        auditAndAlertService.recordAudit(user.getId(), user.getEmail(), "USER_REGISTERED", "user:" + user.getId(),
            "INFO", ip, "New REGULAR_USER account registered with pending email verification.");

        return Map.of(
            "userId", user.getId(),
            "email", user.getEmail(),
            "verificationTokenPreview", rawVerifyToken,
            "message", "Account created. Submit the verification token to /api/v1/auth/verify-email."
        );
    }

    @Transactional
    public void verifyEmail(VerifyEmailRequest req, String ip) {
        String hash = CryptoUtility.sha256Hex(req.token());
        EmailVerificationTokenEntity evt = emailTokenRepository.findByTokenHash(hash)
            .orElseThrow(() -> new BadRequestException("Invalid verification token."));
        if (evt.getVerifiedAt() != null || evt.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("Verification token expired or already used.");
        }
        UserEntity user = userRepository.findById(evt.getUserId())
            .orElseThrow(() -> new NotFoundException("User not found."));
        user.setEmailVerified(true);
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);
        evt.setVerifiedAt(Instant.now());
        emailTokenRepository.save(evt);
        auditAndAlertService.recordAudit(user.getId(), user.getEmail(), "EMAIL_VERIFIED", "user:" + user.getId(),
            "INFO", ip, "Email address verified.");
    }

    @Transactional(noRollbackFor = {UnauthorizedException.class, AccountLockedException.class})
    public AuthResponse login(LoginRequest req, String ip, String userAgent) {
        if (!rateLimiter.allowRequest("login:" + ip, 25, 60_000)) {
            throw new RateLimitException("Login rate limit exceeded for source IP.");
        }
        String email = req.email().trim().toLowerCase();
        UserEntity user = userRepository.findByEmailIgnoreCase(email).orElse(null);

        if (user == null) {
            recordAttempt(email, ip, userAgent, false, "UNKNOWN_EMAIL");
            auditAndAlertService.recordAudit(null, email, "LOGIN_FAILED", "auth", "MEDIUM", ip, "Failed login for unknown email.");
            throw new UnauthorizedException("Invalid credentials.");
        }

        if (!Boolean.TRUE.equals(user.getActive())) {
            recordAttempt(email, ip, userAgent, false, "ACCOUNT_DISABLED");
            throw new ForbiddenException("Account has been deactivated by an administrator.");
        }

        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(Instant.now())) {
            recordAttempt(email, ip, userAgent, false, "ACCOUNT_LOCKED");
            throw new AccountLockedException("Account temporarily locked due to repeated failed attempts until " + user.getLockedUntil());
        }

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            int maxAttempts = getIntPolicy("AUTH_LOCKOUT_ATTEMPTS", 5);
            int nextAttempts = user.getFailedLoginAttempts() + 1;
            user.setFailedLoginAttempts(nextAttempts);
            if (nextAttempts >= maxAttempts) {
                int lockMinutes = getIntPolicy("AUTH_LOCKOUT_MINUTES", 15);
                user.setLockedUntil(Instant.now().plus(lockMinutes, ChronoUnit.MINUTES));
                auditAndAlertService.raiseAlert(user.getId(), "REPEATED_FAILED_LOGIN", "HIGH",
                    "Account Locked: Brute-Force Threshold Reached",
                    "Account " + user.getEmail() + " locked after " + nextAttempts + " failed login attempts from IP " + ip);
            }
            user.setUpdatedAt(Instant.now());
            userRepository.save(user);
            recordAttempt(email, ip, userAgent, false, "BAD_PASSWORD");
            auditAndAlertService.recordAudit(user.getId(), user.getEmail(), "LOGIN_FAILED", "user:" + user.getId(),
                "MEDIUM", ip, "Failed password attempt #" + nextAttempts);
            throw new UnauthorizedException("Invalid credentials.");
        }

        MfaSettingEntity mfa = mfaRepository.findByUserId(user.getId()).orElse(null);
        if (mfa != null && Boolean.TRUE.equals(mfa.getMfaEnabled())) {
            if (req.mfaCode() == null || req.mfaCode().isBlank()) {
                return new AuthResponse(null, null, null, 0, true, toSummary(user));
            }
            String submittedHash = CryptoUtility.sha256Hex(req.mfaCode().trim());
            if (!submittedHash.equals(mfa.getTotpSecretHash()) && !submittedHash.equals(mfa.getBackupCodeHash())) {
                recordAttempt(email, ip, userAgent, false, "INVALID_MFA_CODE");
                throw new UnauthorizedException("Invalid multi-factor authentication code.");
            }
            mfa.setLastVerifiedAt(Instant.now());
            mfaRepository.save(mfa);
        }

        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);
        recordAttempt(email, ip, userAgent, true, null);

        List<UserSessionEntity> existingActive = sessionRepository.findByUserIdAndActiveTrue(user.getId());
        boolean suspiciousSession = existingActive.stream().anyMatch(s -> !s.getIpAddress().equals(ip));

        UserSessionEntity session = createSession(user.getId(), ip, userAgent, suspiciousSession);
        if (suspiciousSession) {
            auditAndAlertService.raiseAlert(user.getId(), "SUSPICIOUS_LOGIN", "MEDIUM",
                "New Network IP Login Detected",
                "New concurrent session from IP " + ip + " (" + session.getBrowser() + " / " + session.getOsName() + ")");
        }

        String rawRefresh = CryptoUtility.generateOpaqueToken(32);
        String familyId = UUID.randomUUID().toString();
        RefreshTokenEntity rt = new RefreshTokenEntity();
        rt.setTokenHash(CryptoUtility.sha256Hex(rawRefresh));
        rt.setFamilyId(familyId);
        rt.setUserId(user.getId());
        rt.setSessionId(session.getId());
        rt.setExpiresAt(Instant.now().plusMillis(jwtTokenProvider.getRefreshExpirationMs()));
        refreshTokenRepository.save(rt);

        List<String> roles = user.getRoles().stream().map(RoleEntity::getName).sorted().toList();
        String accessToken = jwtTokenProvider.createAccessToken(user.getId(), user.getEmail(), roles, session.getSessionUid());

        auditAndAlertService.recordAudit(user.getId(), user.getEmail(), "USER_LOGIN", "session:" + session.getSessionUid(),
            suspiciousSession ? "MEDIUM" : "INFO", ip, "Authenticated session established via " + session.getBrowser() + " on " + session.getOsName());

        return new AuthResponse(accessToken, rawRefresh, session.getSessionUid(),
            jwtTokenProvider.getAccessExpirationSeconds(), false, toSummary(user));
    }

    @Transactional(noRollbackFor = UnauthorizedException.class)
    public AuthResponse refresh(RefreshRequest req, String ip) {
        String tokenHash = CryptoUtility.sha256Hex(req.refreshToken());
        RefreshTokenEntity existing = refreshTokenRepository.findByTokenHash(tokenHash)
            .orElseThrow(() -> new UnauthorizedException("Invalid refresh token."));

        UserEntity user = userRepository.findById(existing.getUserId())
            .orElseThrow(() -> new UnauthorizedException("Account not found."));

        // Reuse Detection: previously rotated or revoked token presented again -> compromise!
        if (existing.getUsedAt() != null || Boolean.TRUE.equals(existing.getRevoked())) {
            List<RefreshTokenEntity> familyTokens = refreshTokenRepository.findByFamilyId(existing.getFamilyId());
            for (RefreshTokenEntity ft : familyTokens) {
                ft.setRevoked(true);
            }
            refreshTokenRepository.saveAll(familyTokens);

            sessionRepository.findById(existing.getSessionId()).ifPresent(sess -> {
                sess.setActive(false);
                sess.setSuspicious(true);
                sess.setRevokedAt(Instant.now());
                sessionRepository.save(sess);
            });

            auditAndAlertService.raiseAlert(user.getId(), "REFRESH_TOKEN_REUSE", "CRITICAL",
                "CRITICAL: Refresh Token Reuse Detected",
                "Previously rotated refresh token reused for " + user.getEmail() + ". Entire token family " + existing.getFamilyId() + " and session revoked.");
            auditAndAlertService.recordAudit(user.getId(), user.getEmail(), "REFRESH_TOKEN_REUSE_DETECTED",
                "family:" + existing.getFamilyId(), "CRITICAL", ip,
                "Compromised refresh token family automatically revoked.");
            throw new UnauthorizedException("Refresh token reuse detected. Compromised token family and session have been revoked.");
        }

        if (existing.getExpiresAt().isBefore(Instant.now())) {
            existing.setRevoked(true);
            refreshTokenRepository.save(existing);
            throw new UnauthorizedException("Refresh token expired.");
        }

        UserSessionEntity session = sessionRepository.findById(existing.getSessionId())
            .orElseThrow(() -> new UnauthorizedException("Session no longer exists."));
        if (!Boolean.TRUE.equals(session.getActive())) {
            throw new UnauthorizedException("Associated session was terminated.");
        }

        existing.setUsedAt(Instant.now());
        refreshTokenRepository.save(existing);

        String nextRawRefresh = CryptoUtility.generateOpaqueToken(32);
        RefreshTokenEntity rotated = new RefreshTokenEntity();
        rotated.setTokenHash(CryptoUtility.sha256Hex(nextRawRefresh));
        rotated.setFamilyId(existing.getFamilyId());
        rotated.setUserId(user.getId());
        rotated.setSessionId(session.getId());
        rotated.setParentTokenId(existing.getId());
        rotated.setExpiresAt(Instant.now().plusMillis(jwtTokenProvider.getRefreshExpirationMs()));
        refreshTokenRepository.save(rotated);

        session.setLastSeenAt(Instant.now());
        sessionRepository.save(session);

        List<String> roles = user.getRoles().stream().map(RoleEntity::getName).sorted().toList();
        String accessToken = jwtTokenProvider.createAccessToken(user.getId(), user.getEmail(), roles, session.getSessionUid());

        auditAndAlertService.recordAudit(user.getId(), user.getEmail(), "TOKEN_REFRESHED", "family:" + existing.getFamilyId(),
            "INFO", ip, "Refresh token rotated cleanly.");
        return new AuthResponse(accessToken, nextRawRefresh, session.getSessionUid(),
            jwtTokenProvider.getAccessExpirationSeconds(), false, toSummary(user));
    }

    @Transactional
    public void logout(String email, String currentSessionUid, LogoutRequest req, String ip) {
        UserEntity user = userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new NotFoundException("Account not found."));
        if (req != null && req.allDevices()) {
            List<UserSessionEntity> active = sessionRepository.findByUserIdAndActiveTrue(user.getId());
            active.forEach(s -> { s.setActive(false); s.setRevokedAt(Instant.now()); });
            sessionRepository.saveAll(active);
            List<RefreshTokenEntity> tokens = refreshTokenRepository.findByUserIdAndRevokedFalse(user.getId());
            tokens.forEach(t -> t.setRevoked(true));
            refreshTokenRepository.saveAll(tokens);
            auditAndAlertService.recordAudit(user.getId(), user.getEmail(), "LOGOUT_ALL_DEVICES", "user:" + user.getId(),
                "INFO", ip, "Revoked all active sessions and refresh tokens.");
        } else if (currentSessionUid != null) {
            sessionRepository.findBySessionUid(currentSessionUid).ifPresent(s -> {
                s.setActive(false);
                s.setRevokedAt(Instant.now());
                sessionRepository.save(s);
            });
            if (req != null && req.refreshToken() != null && !req.refreshToken().isBlank()) {
                refreshTokenRepository.findByTokenHash(CryptoUtility.sha256Hex(req.refreshToken()))
                    .ifPresent(rt -> { rt.setRevoked(true); refreshTokenRepository.save(rt); });
            }
            auditAndAlertService.recordAudit(user.getId(), user.getEmail(), "USER_LOGOUT", "session:" + currentSessionUid,
                "INFO", ip, "User logged out and invalidated session.");
        }
    }

    @Transactional
    public Map<String, Object> forgotPassword(ForgotPasswordRequest req, String ip) {
        String email = req.email().trim().toLowerCase();
        UserEntity user = userRepository.findByEmailIgnoreCase(email).orElse(null);
        if (user == null) {
            return Map.of("message", "If that account exists, a password reset token has been generated.");
        }
        String rawToken = CryptoUtility.generateOpaqueToken(24);
        PasswordResetTokenEntity prt = new PasswordResetTokenEntity();
        prt.setUserId(user.getId());
        prt.setTokenHash(CryptoUtility.sha256Hex(rawToken));
        prt.setExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
        resetTokenRepository.save(prt);

        auditAndAlertService.recordAudit(user.getId(), user.getEmail(), "PASSWORD_RESET_REQUESTED", "user:" + user.getId(),
            "INFO", ip, "Password reset token issued.");
        return Map.of(
            "message", "Password reset token generated (sandbox preview returned for automated workflows).",
            "resetTokenPreview", rawToken
        );
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest req, String ip) {
        PasswordResetTokenEntity prt = resetTokenRepository.findByTokenHash(CryptoUtility.sha256Hex(req.token()))
            .orElseThrow(() -> new BadRequestException("Invalid password reset token."));
        if (prt.getUsedAt() != null || prt.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("Password reset token expired or already used.");
        }
        UserEntity user = userRepository.findById(prt.getUserId())
            .orElseThrow(() -> new NotFoundException("Account not found."));
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        prt.setUsedAt(Instant.now());
        resetTokenRepository.save(prt);

        List<RefreshTokenEntity> tokens = refreshTokenRepository.findByUserIdAndRevokedFalse(user.getId());
        tokens.forEach(t -> t.setRevoked(true));
        refreshTokenRepository.saveAll(tokens);

        auditAndAlertService.recordAudit(user.getId(), user.getEmail(), "PASSWORD_RESET_COMPLETED", "user:" + user.getId(),
            "HIGH", ip, "Account password updated via reset token and refresh tokens revoked.");
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest req, String ip) {
        UserEntity user = userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new NotFoundException("User not found."));
        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new UnauthorizedException("Current password is incorrect.");
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);
        auditAndAlertService.recordAudit(user.getId(), user.getEmail(), "PASSWORD_CHANGED", "user:" + user.getId(),
            "MEDIUM", ip, "User changed account password.");
    }

    @Transactional
    public Map<String, Object> configureMfa(String email, MfaToggleRequest req, String ip) {
        UserEntity user = userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new NotFoundException("User not found."));
        MfaSettingEntity mfa = mfaRepository.findByUserId(user.getId()).orElseGet(() -> {
            MfaSettingEntity m = new MfaSettingEntity();
            m.setUserId(user.getId());
            return m;
        });

        if (req.enabled()) {
            String setupCode = (req.code() != null && !req.code().isBlank()) ? req.code().trim() : "246810";
            String backup = "SV-BK-" + CryptoUtility.generateOpaqueToken(6).toUpperCase();
            mfa.setMfaEnabled(true);
            mfa.setTotpSecretHash(CryptoUtility.sha256Hex(setupCode));
            mfa.setBackupCodeHash(CryptoUtility.sha256Hex(backup));
            mfaRepository.save(mfa);
            auditAndAlertService.recordAudit(user.getId(), user.getEmail(), "MFA_ENABLED", "user:" + user.getId(),
                "INFO", ip, "Multi-factor authentication enabled.");
            return Map.of("mfaEnabled", true, "totpPasscodePreview", setupCode, "backupCode", backup);
        } else {
            mfa.setMfaEnabled(false);
            mfaRepository.save(mfa);
            auditAndAlertService.recordAudit(user.getId(), user.getEmail(), "MFA_DISABLED", "user:" + user.getId(),
                "HIGH", ip, "Multi-factor authentication disabled.");
            return Map.of("mfaEnabled", false);
        }
    }

    public UserSummaryDto getProfile(String email) {
        UserEntity user = userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new NotFoundException("Account not found."));
        return toSummary(user);
    }

    public UserSummaryDto toSummary(UserEntity user) {
        UserProfileEntity profile = profileRepository.findByUserId(user.getId()).orElse(null);
        MfaSettingEntity mfa = mfaRepository.findByUserId(user.getId()).orElse(null);
        List<String> roles = user.getRoles().stream().map(RoleEntity::getName).sorted().toList();
        return new UserSummaryDto(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            Boolean.TRUE.equals(user.getActive()),
            Boolean.TRUE.equals(user.getEmailVerified()),
            mfa != null && Boolean.TRUE.equals(mfa.getMfaEnabled()),
            roles,
            profile != null ? profile.getDepartment() : null,
            profile != null ? profile.getJobTitle() : null,
            user.getLockedUntil()
        );
    }

    private UserSessionEntity createSession(Long userId, String ip, String userAgent, boolean suspicious) {
        String ua = (userAgent == null || userAgent.isBlank()) ? "Unknown Client" : userAgent.substring(0, Math.min(250, userAgent.length()));
        UserSessionEntity s = new UserSessionEntity();
        s.setSessionUid(UUID.randomUUID().toString());
        s.setUserId(userId);
        s.setIpAddress(ip);
        s.setUserAgent(ua);
        s.setBrowser(parseBrowser(ua));
        s.setOsName(parseOs(ua));
        s.setDeviceType(ua.toLowerCase().contains("mobile") ? "Mobile" : "Desktop / API");
        s.setApproxLocation(ip.startsWith("127.") || ip.equals("0:0:0:0:0:0:0:1") ? "Localhost Loopback" : "Enterprise Edge");
        s.setActive(true);
        s.setSuspicious(suspicious);
        return sessionRepository.save(s);
    }

    private String parseBrowser(String ua) {
        String l = ua.toLowerCase();
        if (l.contains("edg")) return "Microsoft Edge";
        if (l.contains("chrome")) return "Google Chrome";
        if (l.contains("firefox")) return "Mozilla Firefox";
        if (l.contains("safari")) return "Apple Safari";
        if (l.contains("postman")) return "Postman Client";
        if (l.contains("curl") || l.contains("powershell")) return "CLI / API Client";
        return "Web Browser";
    }

    private String parseOs(String ua) {
        String l = ua.toLowerCase();
        if (l.contains("windows")) return "Windows";
        if (l.contains("mac")) return "macOS";
        if (l.contains("linux")) return "Linux";
        if (l.contains("android")) return "Android";
        return "Server / Runtime";
    }

    private void recordAttempt(String email, String ip, String ua, boolean success, String reason) {
        LoginAttemptEntity la = new LoginAttemptEntity();
        la.setEmail(email);
        la.setIpAddress(ip);
        la.setUserAgent(ua != null && ua.length() > 250 ? ua.substring(0, 250) : ua);
        la.setSuccess(success);
        la.setFailureReason(reason);
        loginAttemptRepository.save(la);
    }

    private int getIntPolicy(String key, int fallback) {
        return policyRepository.findByPolicyKey(key)
            .map(p -> {
                try { return Integer.parseInt(p.getPolicyValue()); }
                catch (NumberFormatException ex) { return fallback; }
            })
            .orElse(fallback);
    }
}
