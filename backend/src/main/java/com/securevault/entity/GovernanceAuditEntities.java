package com.securevault.entity;

import jakarta.persistence.*;
import java.time.Instant;

public final class GovernanceAuditEntities {
    private GovernanceAuditEntities() {}

    @Entity
    @Table(name = "security_alerts")
    public static class SecurityAlertEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "user_id")
        private Long userId;
        @Column(name = "alert_type", nullable = false, length = 60)
        private String alertType;
        @Column(nullable = false, length = 20)
        private String severity;
        @Column(nullable = false, length = 160)
        private String title;
        @Column(nullable = false, length = 512)
        private String description;
        @Column(nullable = false, length = 30)
        private String status = "OPEN";
        @Column(name = "acknowledged_by")
        private Long acknowledgedBy;
        @Column(name = "resolved_by")
        private Long resolvedBy;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();
        @Column(name = "resolved_at")
        private Instant resolvedAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getAlertType() { return alertType; }
        public void setAlertType(String alertType) { this.alertType = alertType; }
        public String getSeverity() { return severity; }
        public void setSeverity(String severity) { this.severity = severity; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public Long getAcknowledgedBy() { return acknowledgedBy; }
        public void setAcknowledgedBy(Long acknowledgedBy) { this.acknowledgedBy = acknowledgedBy; }
        public Long getResolvedBy() { return resolvedBy; }
        public void setResolvedBy(Long resolvedBy) { this.resolvedBy = resolvedBy; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getResolvedAt() { return resolvedAt; }
        public void setResolvedAt(Instant resolvedAt) { this.resolvedAt = resolvedAt; }
    }

    @Entity
    @Table(name = "security_incidents")
    public static class SecurityIncidentEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "incident_code", nullable = false, unique = true, length = 40)
        private String incidentCode;
        @Column(nullable = false, length = 60)
        private String category;
        @Column(nullable = false, length = 20)
        private String severity;
        @Column(nullable = false, length = 255)
        private String summary;
        @Column(nullable = false, length = 30)
        private String status = "OPEN";
        @Column(name = "reported_by")
        private Long reportedBy;
        @Column(name = "assigned_to")
        private Long assignedTo;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();
        @Column(name = "closed_at")
        private Instant closedAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getIncidentCode() { return incidentCode; }
        public void setIncidentCode(String incidentCode) { this.incidentCode = incidentCode; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getSeverity() { return severity; }
        public void setSeverity(String severity) { this.severity = severity; }
        public String getSummary() { return summary; }
        public void setSummary(String summary) { this.summary = summary; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public Long getReportedBy() { return reportedBy; }
        public void setReportedBy(Long reportedBy) { this.reportedBy = reportedBy; }
        public Long getAssignedTo() { return assignedTo; }
        public void setAssignedTo(Long assignedTo) { this.assignedTo = assignedTo; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getClosedAt() { return closedAt; }
        public void setClosedAt(Instant closedAt) { this.closedAt = closedAt; }
    }

    @Entity
    @Table(name = "audit_logs")
    public static class AuditLogEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "actor_user_id")
        private Long actorUserId;
        @Column(name = "actor_email", nullable = false, length = 160)
        private String actorEmail;
        @Column(name = "action_type", nullable = false, length = 80)
        private String actionType;
        @Column(name = "target_resource", nullable = false, length = 120)
        private String targetResource;
        @Column(nullable = false, length = 20)
        private String severity;
        @Column(name = "ip_address", nullable = false, length = 64)
        private String ipAddress;
        @Column(nullable = false, length = 512)
        private String details;
        @Column(name = "previous_hash", nullable = false, length = 128)
        private String previousHash;
        @Column(name = "entry_hash", nullable = false, length = 128)
        private String entryHash;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getActorUserId() { return actorUserId; }
        public void setActorUserId(Long actorUserId) { this.actorUserId = actorUserId; }
        public String getActorEmail() { return actorEmail; }
        public void setActorEmail(String actorEmail) { this.actorEmail = actorEmail; }
        public String getActionType() { return actionType; }
        public void setActionType(String actionType) { this.actionType = actionType; }
        public String getTargetResource() { return targetResource; }
        public void setTargetResource(String targetResource) { this.targetResource = targetResource; }
        public String getSeverity() { return severity; }
        public void setSeverity(String severity) { this.severity = severity; }
        public String getIpAddress() { return ipAddress; }
        public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }
        public String getDetails() { return details; }
        public void setDetails(String details) { this.details = details; }
        public String getPreviousHash() { return previousHash; }
        public void setPreviousHash(String previousHash) { this.previousHash = previousHash; }
        public String getEntryHash() { return entryHash; }
        public void setEntryHash(String entryHash) { this.entryHash = entryHash; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "security_policies")
    public static class SecurityPolicyEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "policy_key", nullable = false, unique = true, length = 80)
        private String policyKey;
        @Column(name = "policy_value", nullable = false, length = 160)
        private String policyValue;
        @Column(nullable = false, length = 255)
        private String description;
        @Column(name = "updated_by", nullable = false, length = 160)
        private String updatedBy;
        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getPolicyKey() { return policyKey; }
        public void setPolicyKey(String policyKey) { this.policyKey = policyKey; }
        public String getPolicyValue() { return policyValue; }
        public void setPolicyValue(String policyValue) { this.policyValue = policyValue; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getUpdatedBy() { return updatedBy; }
        public void setUpdatedBy(String updatedBy) { this.updatedBy = updatedBy; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity
    @Table(name = "user_notifications")
    public static class UserNotificationEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "user_id", nullable = false)
        private Long userId;
        @Column(nullable = false, length = 160)
        private String title;
        @Column(nullable = false, length = 512)
        private String message;
        @Column(nullable = false, length = 20)
        private String severity;
        @Column(name = "read_flag", nullable = false)
        private Boolean readFlag = false;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public String getSeverity() { return severity; }
        public void setSeverity(String severity) { this.severity = severity; }
        public Boolean getReadFlag() { return readFlag; }
        public void setReadFlag(Boolean readFlag) { this.readFlag = readFlag; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "admin_actions")
    public static class AdminActionEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "admin_user_id", nullable = false)
        private Long adminUserId;
        @Column(name = "action_name", nullable = false, length = 80)
        private String actionName;
        @Column(name = "target_entity", nullable = false, length = 120)
        private String targetEntity;
        @Column(nullable = false, length = 255)
        private String rationale;
        @Column(name = "performed_at", nullable = false)
        private Instant performedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getAdminUserId() { return adminUserId; }
        public void setAdminUserId(Long adminUserId) { this.adminUserId = adminUserId; }
        public String getActionName() { return actionName; }
        public void setActionName(String actionName) { this.actionName = actionName; }
        public String getTargetEntity() { return targetEntity; }
        public void setTargetEntity(String targetEntity) { this.targetEntity = targetEntity; }
        public String getRationale() { return rationale; }
        public void setRationale(String rationale) { this.rationale = rationale; }
        public Instant getPerformedAt() { return performedAt; }
        public void setPerformedAt(Instant performedAt) { this.performedAt = performedAt; }
    }
}
