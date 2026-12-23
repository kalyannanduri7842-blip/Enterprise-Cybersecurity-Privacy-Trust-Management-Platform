package com.securevault.controller;

import com.securevault.dto.SecureVaultDtos.*;
import com.securevault.entity.GovernanceAuditEntities.*;
import com.securevault.service.AuditAndAlertService;
import com.securevault.service.GovernanceOperationsService;
import com.securevault.service.UrlScannerService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class SecurityOperationsController {
    private final UrlScannerService urlScannerService;
    private final GovernanceOperationsService governanceService;
    private final AuditAndAlertService auditAndAlertService;

    public SecurityOperationsController(UrlScannerService urlScannerService,
                                        GovernanceOperationsService governanceService,
                                        AuditAndAlertService auditAndAlertService) {
        this.urlScannerService = urlScannerService;
        this.governanceService = governanceService;
        this.auditAndAlertService = auditAndAlertService;
    }

    // URL Threat & Phishing Scanner
    @PostMapping("/url-scanner/scan")
    public ApiResponse<UrlScanDto> scanUrl(Authentication auth, @Valid @RequestBody UrlScanSubmitRequest req, HttpServletRequest http) {
        return ApiResponse.ok("URL threat analysis complete", urlScannerService.scanUrl(auth.getName(), req.url(), clientIp(http)));
    }

    @GetMapping("/url-scanner/history")
    public ApiResponse<List<UrlScanDto>> scanHistory(Authentication auth) {
        boolean canViewAll = hasAnyRole(auth, "ROLE_SUPER_ADMIN", "ROLE_SECURITY_ADMIN", "ROLE_SECURITY_AUDITOR");
        return ApiResponse.ok(urlScannerService.getHistory(auth.getName(), canViewAll));
    }

    // Session Monitoring
    @GetMapping("/sessions")
    public ApiResponse<List<SessionDto>> listSessions(Authentication auth) {
        boolean isAdminOrAuditor = hasAnyRole(auth, "ROLE_SUPER_ADMIN", "ROLE_SECURITY_ADMIN", "ROLE_SECURITY_AUDITOR");
        String currentSid = auth.getCredentials() instanceof String s ? s : "";
        return ApiResponse.ok(governanceService.listSessions(auth.getName(), currentSid, isAdminOrAuditor));
    }

    @DeleteMapping("/sessions/{id}")
    @PreAuthorize("!hasRole('SECURITY_AUDITOR')")
    public ApiResponse<String> terminateSession(Authentication auth, @PathVariable Long id, HttpServletRequest http) {
        boolean isAdmin = hasAnyRole(auth, "ROLE_SUPER_ADMIN", "ROLE_SECURITY_ADMIN");
        governanceService.terminateSession(auth.getName(), id, isAdmin, clientIp(http));
        return ApiResponse.ok("Session terminated", "REVOKED");
    }

    // Alerts & Notifications
    @GetMapping("/alerts")
    public ApiResponse<List<SecurityAlertEntity>> listAlerts(Authentication auth) {
        boolean global = hasAnyRole(auth, "ROLE_SUPER_ADMIN", "ROLE_SECURITY_ADMIN", "ROLE_SECURITY_AUDITOR");
        return ApiResponse.ok(governanceService.listAlerts(auth.getName(), global));
    }

    @PatchMapping("/alerts/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SECURITY_ADMIN')")
    public ApiResponse<SecurityAlertEntity> updateAlertStatus(Authentication auth, @PathVariable Long id,
                                                              @Valid @RequestBody AlertStatusUpdateRequest req, HttpServletRequest http) {
        return ApiResponse.ok("Alert updated", governanceService.updateAlertStatus(auth.getName(), id, req, clientIp(http)));
    }

    @GetMapping("/notifications")
    public ApiResponse<List<UserNotificationEntity>> listNotifications(Authentication auth) {
        return ApiResponse.ok(governanceService.listNotifications(auth.getName()));
    }

    @GetMapping("/incidents")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SECURITY_ADMIN','SECURITY_AUDITOR')")
    public ApiResponse<List<SecurityIncidentEntity>> listIncidents() {
        return ApiResponse.ok(governanceService.listIncidents());
    }

    // Audit Logs (Read-only enforced for SECURITY_AUDITOR; append-only chain)
    @GetMapping("/audit-logs")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SECURITY_ADMIN','SECURITY_AUDITOR')")
    public ApiResponse<List<AuditLogEntity>> searchAuditLogs(@RequestParam(required = false) String actor,
                                                             @RequestParam(required = false) String action,
                                                             @RequestParam(required = false) String severity) {
        return ApiResponse.ok(governanceService.searchAuditLogs(actor, action, severity));
    }

    @GetMapping("/audit-logs/verify-integrity")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SECURITY_ADMIN','SECURITY_AUDITOR')")
    public ApiResponse<AuditIntegrityReport> verifyAuditIntegrity() {
        return ApiResponse.ok(auditAndAlertService.verifyChainIntegrity());
    }

    @GetMapping("/audit-logs/export")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SECURITY_ADMIN','SECURITY_AUDITOR')")
    public ResponseEntity<String> exportAuditCsv() {
        String csv = auditAndAlertService.exportAuditCsv(governanceService.searchAuditLogs(null, null, null));
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"securevault-audit-logs.csv\"")
            .contentType(MediaType.parseMediaType("text/csv"))
            .body(csv);
    }

    // Admin Governance & Security Policies
    @GetMapping("/admin/users")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SECURITY_ADMIN','SECURITY_AUDITOR')")
    public ApiResponse<List<UserSummaryDto>> listUsers() {
        return ApiResponse.ok(governanceService.listUsers());
    }

    @PatchMapping("/admin/users/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SECURITY_ADMIN')")
    public ApiResponse<UserSummaryDto> updateUser(Authentication auth, @PathVariable Long id,
                                                  @RequestBody UserRoleStatusUpdateRequest req, HttpServletRequest http) {
        return ApiResponse.ok("User updated", governanceService.updateUserGovernance(auth.getName(), id, req, clientIp(http)));
    }

    @GetMapping("/admin/policies")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SECURITY_ADMIN','SECURITY_AUDITOR')")
    public ApiResponse<List<SecurityPolicyEntity>> listPolicies() {
        return ApiResponse.ok(governanceService.listPolicies());
    }

    @PutMapping("/admin/policies")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SECURITY_ADMIN')")
    public ApiResponse<SecurityPolicyEntity> updatePolicy(Authentication auth, @Valid @RequestBody PolicyUpdateRequest req, HttpServletRequest http) {
        return ApiResponse.ok("Security policy updated", governanceService.updatePolicy(auth.getName(), req, clientIp(http)));
    }

    @GetMapping("/admin/actions")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','SECURITY_ADMIN','SECURITY_AUDITOR')")
    public ApiResponse<List<AdminActionEntity>> listAdminActions() {
        return ApiResponse.ok(governanceService.listAdminActions());
    }

    // Analytics Dashboard
    @GetMapping("/analytics/dashboard")
    public ApiResponse<DashboardAnalyticsDto> analytics() {
        return ApiResponse.ok(governanceService.getAnalytics());
    }

    private boolean hasAnyRole(Authentication auth, String... roles) {
        for (String role : roles) {
            if (auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals(role))) {
                return true;
            }
        }
        return false;
    }

    private String clientIp(HttpServletRequest req) {
        String forwarded = req.getHeader("X-Forwarded-For");
        return (forwarded != null && !forwarded.isBlank()) ? forwarded.split(",")[0].trim() : req.getRemoteAddr();
    }
}
