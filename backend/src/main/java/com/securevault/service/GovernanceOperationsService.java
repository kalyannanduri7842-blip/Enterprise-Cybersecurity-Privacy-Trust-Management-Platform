package com.securevault.service;

import com.securevault.dto.SecureVaultDtos.*;
import com.securevault.entity.GovernanceAuditEntities.*;
import com.securevault.entity.IdentitySessionEntities.RoleEntity;
import com.securevault.entity.IdentitySessionEntities.UserEntity;
import com.securevault.entity.IdentitySessionEntities.UserSessionEntity;
import com.securevault.exception.SecureVaultExceptions.BadRequestException;
import com.securevault.exception.SecureVaultExceptions.ForbiddenException;
import com.securevault.exception.SecureVaultExceptions.NotFoundException;
import com.securevault.repository.SecureVaultRepositories.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Service
public class GovernanceOperationsService {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserSessionRepository sessionRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final LoginAttemptRepository loginAttemptRepository;
    private final VaultCredentialRepository credentialRepository;
    private final UrlScanResultRepository scanResultRepository;
    private final SecurityAlertRepository alertRepository;
    private final SecurityIncidentRepository incidentRepository;
    private final AuditLogRepository auditLogRepository;
    private final SecurityPolicyRepository policyRepository;
    private final UserNotificationRepository notificationRepository;
    private final AdminActionRepository adminActionRepository;
    private final AuthService authService;
    private final AuditAndAlertService auditAndAlertService;

    public GovernanceOperationsService(UserRepository userRepository,
                                       RoleRepository roleRepository,
                                       UserSessionRepository sessionRepository,
                                       RefreshTokenRepository refreshTokenRepository,
                                       LoginAttemptRepository loginAttemptRepository,
                                       VaultCredentialRepository credentialRepository,
                                       UrlScanResultRepository scanResultRepository,
                                       SecurityAlertRepository alertRepository,
                                       SecurityIncidentRepository incidentRepository,
                                       AuditLogRepository auditLogRepository,
                                       SecurityPolicyRepository policyRepository,
                                       UserNotificationRepository notificationRepository,
                                       AdminActionRepository adminActionRepository,
                                       AuthService authService,
                                       AuditAndAlertService auditAndAlertService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.sessionRepository = sessionRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.loginAttemptRepository = loginAttemptRepository;
        this.credentialRepository = credentialRepository;
        this.scanResultRepository = scanResultRepository;
        this.alertRepository = alertRepository;
        this.incidentRepository = incidentRepository;
        this.auditLogRepository = auditLogRepository;
        this.policyRepository = policyRepository;
        this.notificationRepository = notificationRepository;
        this.adminActionRepository = adminActionRepository;
        this.authService = authService;
        this.auditAndAlertService = auditAndAlertService;
    }

    public List<SessionDto> listSessions(String email, String currentSid, boolean allUsers) {
        UserEntity caller = getUser(email);
        List<UserSessionEntity> sessions = allUsers
            ? sessionRepository.findAllByOrderByCreatedAtDesc()
            : sessionRepository.findByUserIdOrderByCreatedAtDesc(caller.getId());
        Map<Long, String> emailCache = new HashMap<>();
        userRepository.findAll().forEach(u -> emailCache.put(u.getId(), u.getEmail()));

        return sessions.stream()
            .map(s -> new SessionDto(
                s.getId(),
                s.getSessionUid(),
                s.getUserId(),
                emailCache.getOrDefault(s.getUserId(), "unknown"),
                s.getIpAddress(),
                s.getBrowser(),
                s.getOsName(),
                s.getDeviceType(),
                s.getApproxLocation(),
                Boolean.TRUE.equals(s.getActive()),
                Boolean.TRUE.equals(s.getSuspicious()),
                s.getSessionUid().equals(currentSid),
                s.getCreatedAt(),
                s.getLastSeenAt(),
                s.getRevokedAt()
            ))
            .toList();
    }

    @Transactional
    public void terminateSession(String callerEmail, Long sessionId, boolean isAdmin, String ip) {
        UserEntity caller = getUser(callerEmail);
        UserSessionEntity session = sessionRepository.findById(sessionId)
            .orElseThrow(() -> new NotFoundException("Session not found."));
        if (!isAdmin && !session.getUserId().equals(caller.getId())) {
            throw new ForbiddenException("Cannot terminate another user's session.");
        }
        session.setActive(false);
        session.setRevokedAt(Instant.now());
        sessionRepository.save(session);

        refreshTokenRepository.findByUserIdAndRevokedFalse(session.getUserId()).stream()
            .filter(rt -> rt.getSessionId().equals(session.getId()))
            .forEach(rt -> { rt.setRevoked(true); refreshTokenRepository.save(rt); });

        auditAndAlertService.recordAudit(caller.getId(), callerEmail, "SESSION_TERMINATED", "session:" + session.getSessionUid(),
            "MEDIUM", ip, "Session #" + sessionId + " terminated and linked refresh tokens revoked.");
    }

    public List<SecurityAlertEntity> listAlerts(String email, boolean globalView) {
        UserEntity user = getUser(email);
        return globalView ? alertRepository.findAllByOrderByCreatedAtDesc()
            : alertRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    @Transactional
    public SecurityAlertEntity updateAlertStatus(String email, Long alertId, AlertStatusUpdateRequest req, String ip) {
        UserEntity actor = getUser(email);
        SecurityAlertEntity alert = alertRepository.findById(alertId)
            .orElseThrow(() -> new NotFoundException("Security alert not found."));
        String target = req.status().trim().toUpperCase();
        if (!Set.of("OPEN", "ACKNOWLEDGED", "RESOLVED").contains(target)) {
            throw new BadRequestException("Status must be OPEN, ACKNOWLEDGED, or RESOLVED.");
        }
        alert.setStatus(target);
        if ("ACKNOWLEDGED".equals(target)) alert.setAcknowledgedBy(actor.getId());
        if ("RESOLVED".equals(target)) {
            alert.setResolvedBy(actor.getId());
            alert.setResolvedAt(Instant.now());
        }
        SecurityAlertEntity saved = alertRepository.save(alert);
        auditAndAlertService.recordAudit(actor.getId(), email, "ALERT_STATUS_UPDATED", "alert:" + alertId,
            "INFO", ip, "Updated alert #" + alertId + " to " + target);
        return saved;
    }

    public List<UserNotificationEntity> listNotifications(String email) {
        UserEntity user = getUser(email);
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    public List<SecurityIncidentEntity> listIncidents() {
        return incidentRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<AuditLogEntity> searchAuditLogs(String actor, String action, String severity) {
        String a = actor == null ? "" : actor.trim().toLowerCase();
        String act = action == null ? "" : action.trim().toLowerCase();
        String sev = severity == null ? "" : severity.trim().toLowerCase();
        return auditLogRepository.findAllByOrderByIdDesc().stream()
            .filter(l -> a.isEmpty() || l.getActorEmail().toLowerCase().contains(a))
            .filter(l -> act.isEmpty() || l.getActionType().toLowerCase().contains(act))
            .filter(l -> sev.isEmpty() || l.getSeverity().toLowerCase().equals(sev))
            .toList();
    }

    public List<SecurityPolicyEntity> listPolicies() {
        return policyRepository.findAllByOrderByPolicyKeyAsc();
    }

    @Transactional
    public SecurityPolicyEntity updatePolicy(String adminEmail, PolicyUpdateRequest req, String ip) {
        UserEntity admin = getUser(adminEmail);
        SecurityPolicyEntity policy = policyRepository.findByPolicyKey(req.policyKey().trim().toUpperCase())
            .orElseThrow(() -> new NotFoundException("Security policy key not found."));
        String oldVal = policy.getPolicyValue();
        policy.setPolicyValue(req.policyValue().trim());
        policy.setUpdatedBy(adminEmail);
        policy.setUpdatedAt(Instant.now());
        policy = policyRepository.save(policy);

        AdminActionEntity aa = new AdminActionEntity();
        aa.setAdminUserId(admin.getId());
        aa.setActionName("UPDATE_SECURITY_POLICY");
        aa.setTargetEntity(policy.getPolicyKey());
        aa.setRationale("Changed from " + oldVal + " to " + policy.getPolicyValue());
        adminActionRepository.save(aa);

        auditAndAlertService.raiseAlert(null, "POLICY_UPDATED", "MEDIUM",
            "Security Policy Modified: " + policy.getPolicyKey(),
            adminEmail + " updated policy " + policy.getPolicyKey() + " from '" + oldVal + "' to '" + policy.getPolicyValue() + "'.");
        auditAndAlertService.recordAudit(admin.getId(), adminEmail, "SECURITY_POLICY_UPDATED", "policy:" + policy.getPolicyKey(),
            "HIGH", ip, "Policy updated from '" + oldVal + "' to '" + policy.getPolicyValue() + "'.");
        return policy;
    }

    public List<UserSummaryDto> listUsers() {
        return userRepository.findAll().stream().map(authService::toSummary).toList();
    }

    @Transactional
    public UserSummaryDto updateUserGovernance(String adminEmail, Long targetUserId, UserRoleStatusUpdateRequest req, String ip) {
        UserEntity admin = getUser(adminEmail);
        UserEntity target = userRepository.findById(targetUserId)
            .orElseThrow(() -> new NotFoundException("Target user not found."));
        if (target.getId().equals(admin.getId()) && Boolean.FALSE.equals(req.active())) {
            throw new BadRequestException("Administrators cannot deactivate their own active account.");
        }
        if (req.active() != null) {
            target.setActive(req.active());
            if (Boolean.TRUE.equals(req.active())) {
                target.setFailedLoginAttempts(0);
                target.setLockedUntil(null);
            }
        }
        if (req.roles() != null && !req.roles().isEmpty()) {
            Set<RoleEntity> resolvedRoles = new HashSet<>();
            for (String roleName : req.roles()) {
                RoleEntity role = roleRepository.findByName(roleName.trim().toUpperCase())
                    .orElseThrow(() -> new NotFoundException("Role not found: " + roleName));
                resolvedRoles.add(role);
            }
            target.setRoles(resolvedRoles);
        }
        target.setUpdatedAt(Instant.now());
        target = userRepository.save(target);

        AdminActionEntity aa = new AdminActionEntity();
        aa.setAdminUserId(admin.getId());
        aa.setActionName("UPDATE_USER_GOVERNANCE");
        aa.setTargetEntity("user:" + target.getEmail());
        aa.setRationale(req.rationale() != null ? req.rationale() : "Administrative role/status review");
        adminActionRepository.save(aa);

        auditAndAlertService.recordAudit(admin.getId(), adminEmail, "USER_GOVERNANCE_UPDATED", "user:" + target.getId(),
            "HIGH", ip, "Updated user status=" + target.getActive() + ", roles=" + target.getRoles().stream().map(RoleEntity::getName).toList());
        return authService.toSummary(target);
    }

    public List<AdminActionEntity> listAdminActions() {
        return adminActionRepository.findTop100ByOrderByPerformedAtDesc();
    }

    public DashboardAnalyticsDto getAnalytics() {
        long totalUsers = userRepository.count();
        long activeUsers = userRepository.findAll().stream().filter(u -> Boolean.TRUE.equals(u.getActive())).count();
        long activeSessions = sessionRepository.countByActiveTrue();
        long failedLogins = loginAttemptRepository.countBySuccessFalse();
        long suspiciousUrls = scanResultRepository.countByRiskLevelIn(List.of("MEDIUM_RISK", "HIGH_RISK", "CRITICAL_RISK"));
        long criticalAlerts = alertRepository.countBySeverityAndStatus("CRITICAL", "OPEN");
        long openAlerts = alertRepository.findAll().stream().filter(a -> !"RESOLVED".equals(a.getStatus())).count();
        var creds = credentialRepository.findAll();
        long strongCreds = creds.stream().filter(c -> "STRONG".equals(c.getStrengthLabel())).count();
        long moderateCreds = creds.stream().filter(c -> "MODERATE".equals(c.getStrengthLabel())).count();
        long weakCreds = creds.stream().filter(c -> "WEAK".equals(c.getStrengthLabel())).count();

        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("totalUsers", totalUsers);
        kpis.put("activeUsers", activeUsers);
        kpis.put("activeSessions", activeSessions);
        kpis.put("failedLogins", failedLogins);
        kpis.put("suspiciousUrlsDetected", suspiciousUrls);
        kpis.put("criticalAlerts", criticalAlerts);
        kpis.put("openAlerts", openAlerts);
        kpis.put("vaultCredentialsCount", creds.size());

        List<Map<String, Object>> loginTrends = List.of(
            Map.of("day", "Mon", "success", 24, "failed", 2),
            Map.of("day", "Tue", "success", 31, "failed", 1),
            Map.of("day", "Wed", "success", 28, "failed", 4),
            Map.of("day", "Thu", "success", 35, "failed", 2),
            Map.of("day", "Fri", "success", 42, "failed", 3),
            Map.of("day", "Today", "success", Math.max(1, activeSessions * 3), "failed", failedLogins)
        );

        List<Map<String, Object>> incidentsByCat = List.of(
            Map.of("category", "Phishing / URL", "count", suspiciousUrls),
            Map.of("category", "Auth / Lockout", "count", Math.max(1, failedLogins)),
            Map.of("category", "Token / Session", "count", openAlerts),
            Map.of("category", "Vault Hygiene", "count", weakCreds)
        );

        List<Map<String, Object>> pwdDist = List.of(
            Map.of("tier", "STRONG", "count", strongCreds),
            Map.of("tier", "MODERATE", "count", moderateCreds),
            Map.of("tier", "WEAK", "count", weakCreds)
        );

        return new DashboardAnalyticsDto(kpis, loginTrends, incidentsByCat, pwdDist);
    }

    private UserEntity getUser(String email) {
        return userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new NotFoundException("Account not found."));
    }
}
