package com.securevault.service;

import com.securevault.dto.SecureVaultDtos.AuditIntegrityReport;
import com.securevault.entity.GovernanceAuditEntities.AuditLogEntity;
import com.securevault.entity.GovernanceAuditEntities.SecurityAlertEntity;
import com.securevault.entity.GovernanceAuditEntities.UserNotificationEntity;
import com.securevault.repository.SecureVaultRepositories.AuditLogRepository;
import com.securevault.repository.SecureVaultRepositories.SecurityAlertRepository;
import com.securevault.repository.SecureVaultRepositories.UserNotificationRepository;
import com.securevault.security.CryptoUtility;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class AuditAndAlertService {
    private static final String GENESIS_HASH = "0000000000000000000000000000000000000000000000000000000000000000";

    private final AuditLogRepository auditLogRepository;
    private final SecurityAlertRepository alertRepository;
    private final UserNotificationRepository notificationRepository;

    public AuditAndAlertService(AuditLogRepository auditLogRepository,
                                SecurityAlertRepository alertRepository,
                                UserNotificationRepository notificationRepository) {
        this.auditLogRepository = auditLogRepository;
        this.alertRepository = alertRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public synchronized AuditLogEntity recordAudit(Long actorUserId, String actorEmail, String actionType,
                                                   String targetResource, String severity, String ipAddress, String details) {
        String prevHash = auditLogRepository.findTopByOrderByIdDesc()
            .map(AuditLogEntity::getEntryHash)
            .orElse(GENESIS_HASH);
        Instant now = Instant.now();
        String safeEmail = actorEmail == null ? "system@securevault.local" : actorEmail;
        String safeIp = ipAddress == null ? "127.0.0.1" : ipAddress;
        String safeDetails = details == null ? "" : details.substring(0, Math.min(details.length(), 500));
        String canonical = prevHash + "|" + now.toEpochMilli() + "|" + safeEmail + "|" + actionType + "|" + targetResource + "|" + severity + "|" + safeDetails;
        String entryHash = CryptoUtility.sha256Hex(canonical);

        AuditLogEntity log = new AuditLogEntity();
        log.setActorUserId(actorUserId);
        log.setActorEmail(safeEmail);
        log.setActionType(actionType);
        log.setTargetResource(targetResource);
        log.setSeverity(severity);
        log.setIpAddress(safeIp);
        log.setDetails(safeDetails);
        log.setPreviousHash(prevHash);
        log.setEntryHash(entryHash);
        log.setCreatedAt(now);
        return auditLogRepository.save(log);
    }

    public AuditIntegrityReport verifyChainIntegrity() {
        List<AuditLogEntity> logs = auditLogRepository.findAllByOrderByIdAsc();
        String expectedPrev = GENESIS_HASH;
        long checked = 0;
        for (AuditLogEntity log : logs) {
            if (!expectedPrev.equals(log.getPreviousHash())) {
                return new AuditIntegrityReport(false, checked, log.getId(),
                    "Hash chain discontinuity detected at audit entry #" + log.getId());
            }
            String canonical = log.getPreviousHash() + "|" + log.getCreatedAt().toEpochMilli() + "|" + log.getActorEmail()
                + "|" + log.getActionType() + "|" + log.getTargetResource() + "|" + log.getSeverity() + "|" + log.getDetails();
            String expectedHash = CryptoUtility.sha256Hex(canonical);
            if (!expectedHash.equals(log.getEntryHash())) {
                return new AuditIntegrityReport(false, checked, log.getId(),
                    "Entry digest mismatch detected at audit entry #" + log.getId());
            }
            expectedPrev = log.getEntryHash();
            checked++;
        }
        return new AuditIntegrityReport(true, checked, null,
            "All " + checked + " append-only audit log entries passed SHA-256 chain verification.");
    }

    @Transactional
    public SecurityAlertEntity raiseAlert(Long userId, String alertType, String severity, String title, String description) {
        SecurityAlertEntity alert = new SecurityAlertEntity();
        alert.setUserId(userId);
        alert.setAlertType(alertType);
        alert.setSeverity(severity);
        alert.setTitle(title);
        alert.setDescription(description);
        alert.setStatus("OPEN");
        SecurityAlertEntity saved = alertRepository.save(alert);

        if (userId != null) {
            UserNotificationEntity note = new UserNotificationEntity();
            note.setUserId(userId);
            note.setTitle(title);
            note.setMessage(description);
            note.setSeverity(severity);
            notificationRepository.save(note);
        }
        return saved;
    }

    public String exportAuditCsv(List<AuditLogEntity> logs) {
        StringBuilder sb = new StringBuilder("id,timestamp,actorEmail,actionType,targetResource,severity,ipAddress,previousHash,entryHash,details\n");
        for (AuditLogEntity l : logs) {
            sb.append(l.getId()).append(',')
              .append(csvEscape(l.getCreatedAt().toString())).append(',')
              .append(csvEscape(l.getActorEmail())).append(',')
              .append(csvEscape(l.getActionType())).append(',')
              .append(csvEscape(l.getTargetResource())).append(',')
              .append(csvEscape(l.getSeverity())).append(',')
              .append(csvEscape(l.getIpAddress())).append(',')
              .append(csvEscape(l.getPreviousHash())).append(',')
              .append(csvEscape(l.getEntryHash())).append(',')
              .append(csvEscape(l.getDetails())).append('\n');
        }
        return sb.toString();
    }

    private String csvEscape(String value) {
        if (value == null) return "\"\"";
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }
}
