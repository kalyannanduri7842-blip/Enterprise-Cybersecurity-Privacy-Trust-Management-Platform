package com.securevault.entity;

import jakarta.persistence.*;
import java.time.Instant;

public final class VaultThreatEntities {
    private VaultThreatEntities() {}

    @Entity
    @Table(name = "password_vaults")
    public static class PasswordVaultEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "user_id", nullable = false, unique = true)
        private Long userId;
        @Column(name = "kdf_algorithm", nullable = false, length = 40)
        private String kdfAlgorithm;
        @Column(name = "kdf_salt", nullable = false, length = 128)
        private String kdfSalt;
        @Column(name = "kdf_iterations", nullable = false)
        private Integer kdfIterations;
        @Column(name = "verifier_ciphertext", nullable = false, length = 512)
        private String verifierCiphertext;
        @Column(name = "verifier_iv", nullable = false, length = 64)
        private String verifierIv;
        @Column(name = "auto_lock_seconds", nullable = false)
        private Integer autoLockSeconds = 600;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();
        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getKdfAlgorithm() { return kdfAlgorithm; }
        public void setKdfAlgorithm(String kdfAlgorithm) { this.kdfAlgorithm = kdfAlgorithm; }
        public String getKdfSalt() { return kdfSalt; }
        public void setKdfSalt(String kdfSalt) { this.kdfSalt = kdfSalt; }
        public Integer getKdfIterations() { return kdfIterations; }
        public void setKdfIterations(Integer kdfIterations) { this.kdfIterations = kdfIterations; }
        public String getVerifierCiphertext() { return verifierCiphertext; }
        public void setVerifierCiphertext(String verifierCiphertext) { this.verifierCiphertext = verifierCiphertext; }
        public String getVerifierIv() { return verifierIv; }
        public void setVerifierIv(String verifierIv) { this.verifierIv = verifierIv; }
        public Integer getAutoLockSeconds() { return autoLockSeconds; }
        public void setAutoLockSeconds(Integer autoLockSeconds) { this.autoLockSeconds = autoLockSeconds; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity
    @Table(name = "vault_folders")
    public static class VaultFolderEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "vault_id", nullable = false)
        private Long vaultId;
        @Column(nullable = false, length = 80)
        private String name;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getVaultId() { return vaultId; }
        public void setVaultId(Long vaultId) { this.vaultId = vaultId; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "vault_credentials")
    public static class VaultCredentialEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "vault_id", nullable = false)
        private Long vaultId;
        @Column(name = "folder_id")
        private Long folderId;
        @Column(nullable = false, length = 140)
        private String title;
        @Column(name = "website_url", length = 255)
        private String websiteUrl;
        @Column(name = "username_encrypted", nullable = false, length = 2048)
        private String usernameEncrypted;
        @Column(name = "username_iv", nullable = false, length = 64)
        private String usernameIv;
        @Column(name = "password_encrypted", nullable = false, length = 2048)
        private String passwordEncrypted;
        @Column(name = "password_iv", nullable = false, length = 64)
        private String passwordIv;
        @Column(name = "password_fingerprint", nullable = false, length = 128)
        private String passwordFingerprint;
        @Column(name = "strength_score", nullable = false)
        private Integer strengthScore;
        @Column(name = "strength_label", nullable = false, length = 30)
        private String strengthLabel;
        @Column(name = "expires_at")
        private Instant expiresAt;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();
        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getVaultId() { return vaultId; }
        public void setVaultId(Long vaultId) { this.vaultId = vaultId; }
        public Long getFolderId() { return folderId; }
        public void setFolderId(Long folderId) { this.folderId = folderId; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getWebsiteUrl() { return websiteUrl; }
        public void setWebsiteUrl(String websiteUrl) { this.websiteUrl = websiteUrl; }
        public String getUsernameEncrypted() { return usernameEncrypted; }
        public void setUsernameEncrypted(String usernameEncrypted) { this.usernameEncrypted = usernameEncrypted; }
        public String getUsernameIv() { return usernameIv; }
        public void setUsernameIv(String usernameIv) { this.usernameIv = usernameIv; }
        public String getPasswordEncrypted() { return passwordEncrypted; }
        public void setPasswordEncrypted(String passwordEncrypted) { this.passwordEncrypted = passwordEncrypted; }
        public String getPasswordIv() { return passwordIv; }
        public void setPasswordIv(String passwordIv) { this.passwordIv = passwordIv; }
        public String getPasswordFingerprint() { return passwordFingerprint; }
        public void setPasswordFingerprint(String passwordFingerprint) { this.passwordFingerprint = passwordFingerprint; }
        public Integer getStrengthScore() { return strengthScore; }
        public void setStrengthScore(Integer strengthScore) { this.strengthScore = strengthScore; }
        public String getStrengthLabel() { return strengthLabel; }
        public void setStrengthLabel(String strengthLabel) { this.strengthLabel = strengthLabel; }
        public Instant getExpiresAt() { return expiresAt; }
        public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity
    @Table(name = "secure_notes")
    public static class SecureNoteEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "vault_id", nullable = false)
        private Long vaultId;
        @Column(nullable = false, length = 140)
        private String title;
        @Column(length = 60)
        private String category = "GENERAL";
        @Column(name = "content_encrypted", nullable = false, length = 4096)
        private String contentEncrypted;
        @Column(name = "content_iv", nullable = false, length = 64)
        private String contentIv;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();
        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getVaultId() { return vaultId; }
        public void setVaultId(Long vaultId) { this.vaultId = vaultId; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getContentEncrypted() { return contentEncrypted; }
        public void setContentEncrypted(String contentEncrypted) { this.contentEncrypted = contentEncrypted; }
        public String getContentIv() { return contentIv; }
        public void setContentIv(String contentIv) { this.contentIv = contentIv; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity
    @Table(name = "url_scan_requests")
    public static class UrlScanRequestEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "submitted_by", nullable = false)
        private Long submittedBy;
        @Column(name = "submitted_url", nullable = false, length = 1024)
        private String submittedUrl;
        @Column(name = "normalized_domain", length = 255)
        private String normalizedDomain;
        @Column(length = 20)
        private String scheme;
        @Column(name = "ssrf_blocked", nullable = false)
        private Boolean ssrfBlocked = false;
        @Column(name = "block_reason", length = 255)
        private String blockReason;
        @Column(name = "submitted_at", nullable = false)
        private Instant submittedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getSubmittedBy() { return submittedBy; }
        public void setSubmittedBy(Long submittedBy) { this.submittedBy = submittedBy; }
        public String getSubmittedUrl() { return submittedUrl; }
        public void setSubmittedUrl(String submittedUrl) { this.submittedUrl = submittedUrl; }
        public String getNormalizedDomain() { return normalizedDomain; }
        public void setNormalizedDomain(String normalizedDomain) { this.normalizedDomain = normalizedDomain; }
        public String getScheme() { return scheme; }
        public void setScheme(String scheme) { this.scheme = scheme; }
        public Boolean getSsrfBlocked() { return ssrfBlocked; }
        public void setSsrfBlocked(Boolean ssrfBlocked) { this.ssrfBlocked = ssrfBlocked; }
        public String getBlockReason() { return blockReason; }
        public void setBlockReason(String blockReason) { this.blockReason = blockReason; }
        public Instant getSubmittedAt() { return submittedAt; }
        public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }
    }

    @Entity
    @Table(name = "url_scan_results")
    public static class UrlScanResultEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "request_id", nullable = false, unique = true)
        private Long requestId;
        @Column(name = "risk_score", nullable = false)
        private Integer riskScore;
        @Column(name = "risk_level", nullable = false, length = 30)
        private String riskLevel;
        @Column(name = "https_valid", nullable = false)
        private Boolean httpsValid;
        @Column(name = "domain_reputation", nullable = false, length = 40)
        private String domainReputation;
        @Column(name = "certificate_status", nullable = false, length = 80)
        private String certificateStatus;
        @Column(nullable = false, length = 2048)
        private String recommendations;
        @Column(name = "safety_disclaimer", nullable = false, length = 255)
        private String safetyDisclaimer;
        @Column(name = "evaluated_at", nullable = false)
        private Instant evaluatedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getRequestId() { return requestId; }
        public void setRequestId(Long requestId) { this.requestId = requestId; }
        public Integer getRiskScore() { return riskScore; }
        public void setRiskScore(Integer riskScore) { this.riskScore = riskScore; }
        public String getRiskLevel() { return riskLevel; }
        public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }
        public Boolean getHttpsValid() { return httpsValid; }
        public void setHttpsValid(Boolean httpsValid) { this.httpsValid = httpsValid; }
        public String getDomainReputation() { return domainReputation; }
        public void setDomainReputation(String domainReputation) { this.domainReputation = domainReputation; }
        public String getCertificateStatus() { return certificateStatus; }
        public void setCertificateStatus(String certificateStatus) { this.certificateStatus = certificateStatus; }
        public String getRecommendations() { return recommendations; }
        public void setRecommendations(String recommendations) { this.recommendations = recommendations; }
        public String getSafetyDisclaimer() { return safetyDisclaimer; }
        public void setSafetyDisclaimer(String safetyDisclaimer) { this.safetyDisclaimer = safetyDisclaimer; }
        public Instant getEvaluatedAt() { return evaluatedAt; }
        public void setEvaluatedAt(Instant evaluatedAt) { this.evaluatedAt = evaluatedAt; }
    }

    @Entity
    @Table(name = "url_threat_indicators")
    public static class UrlThreatIndicatorEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "result_id", nullable = false)
        private Long resultId;
        @Column(name = "indicator_code", nullable = false, length = 80)
        private String indicatorCode;
        @Column(nullable = false, length = 20)
        private String severity;
        @Column(nullable = false, length = 255)
        private String description;
        @Column(nullable = false)
        private Integer weight;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getResultId() { return resultId; }
        public void setResultId(Long resultId) { this.resultId = resultId; }
        public String getIndicatorCode() { return indicatorCode; }
        public void setIndicatorCode(String indicatorCode) { this.indicatorCode = indicatorCode; }
        public String getSeverity() { return severity; }
        public void setSeverity(String severity) { this.severity = severity; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Integer getWeight() { return weight; }
        public void setWeight(Integer weight) { this.weight = weight; }
    }
}
