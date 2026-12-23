package com.securevault.service;

import com.securevault.dto.SecureVaultDtos.ThreatIndicatorDto;
import com.securevault.dto.SecureVaultDtos.UrlScanDto;
import com.securevault.entity.IdentitySessionEntities.UserEntity;
import com.securevault.entity.VaultThreatEntities.UrlScanRequestEntity;
import com.securevault.entity.VaultThreatEntities.UrlScanResultEntity;
import com.securevault.entity.VaultThreatEntities.UrlThreatIndicatorEntity;
import com.securevault.enums.SecurityEnums.RiskLevel;
import com.securevault.exception.SecureVaultExceptions.BadRequestException;
import com.securevault.exception.SecureVaultExceptions.NotFoundException;
import com.securevault.repository.SecureVaultRepositories.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.InetAddress;
import java.net.URI;
import java.util.*;

@Service
public class UrlScannerService {
    private static final String SAFETY_DISCLAIMER =
        "Advisory only: a LOW_RISK result checks syntax, SSRF safety, and threat heuristics and does NOT guarantee a URL is safe.";

    private static final Set<String> SHORTENERS = Set.of(
        "bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "rb.gy", "ow.ly", "shorturl.at"
    );
    private static final Set<String> RISKY_TLDS = Set.of(
        "zip", "mov", "tk", "ml", "ga", "cf", "gq", "top", "xyz", "click", "loan"
    );
    private static final List<String> BRANDS = List.of(
        "paypal", "microsoft", "google", "amazon", "apple", "github", "binance", "chase", "dropbox"
    );
    private static final List<String> SUSPICIOUS_KEYWORDS = List.of(
        "login", "verify", "update-account", "signin", "wallet-connect", "security-alert", "unlock"
    );

    private final UrlScanRequestRepository requestRepository;
    private final UrlScanResultRepository resultRepository;
    private final UrlThreatIndicatorRepository indicatorRepository;
    private final UserRepository userRepository;
    private final AuditAndAlertService auditAndAlertService;
    private final String safeBrowsingKey;
    private final String virusTotalKey;

    public UrlScannerService(UrlScanRequestRepository requestRepository,
                             UrlScanResultRepository resultRepository,
                             UrlThreatIndicatorRepository indicatorRepository,
                             UserRepository userRepository,
                             AuditAndAlertService auditAndAlertService,
                             @Value("${securevault.integrations.google-safe-browsing-key:}") String safeBrowsingKey,
                             @Value("${securevault.integrations.virustotal-api-key:}") String virusTotalKey) {
        this.requestRepository = requestRepository;
        this.resultRepository = resultRepository;
        this.indicatorRepository = indicatorRepository;
        this.userRepository = userRepository;
        this.auditAndAlertService = auditAndAlertService;
        this.safeBrowsingKey = safeBrowsingKey;
        this.virusTotalKey = virusTotalKey;
    }

    @Transactional
    public UrlScanDto scanUrl(String email, String rawUrl, String ip) {
        UserEntity user = userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new NotFoundException("User account not found."));

        String trimmed = rawUrl == null ? "" : rawUrl.trim();
        URI uri;
        try {
            uri = URI.create(trimmed);
        } catch (Exception ex) {
            throw new BadRequestException("Malformed URL syntax.");
        }

        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase();
        String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase();

        UrlScanRequestEntity req = new UrlScanRequestEntity();
        req.setSubmittedBy(user.getId());
        req.setSubmittedUrl(trimmed.length() > 1000 ? trimmed.substring(0, 1000) : trimmed);
        req.setScheme(scheme);
        req.setNormalizedDomain(host);

        List<ThreatIndicatorDto> indicators = new ArrayList<>();
        List<String> recommendations = new ArrayList<>();
        int score = 0;

        // 1. SSRF Prevention — block non-HTTP(S), localhost, metadata endpoints, private IPv4/IPv6
        String ssrfReason = checkSsrfTarget(scheme, host, uri.getRawAuthority());
        if (ssrfReason != null) {
            req.setSsrfBlocked(true);
            req.setBlockReason(ssrfReason);
            req = requestRepository.save(req);

            indicators.add(new ThreatIndicatorDto("SSRF_TARGET_BLOCKED", "CRITICAL", ssrfReason, 95));
            recommendations.add("Target blocked by SSRF protection. Never submit internal, loopback, or cloud metadata addresses.");
            UrlScanResultEntity res = saveResult(req.getId(), 95, RiskLevel.CRITICAL_RISK.name(), false,
                "BLOCKED_INTERNAL_TARGET", "NOT_FETCHED_SSRF_GUARD", recommendations, indicators);

            auditAndAlertService.raiseAlert(user.getId(), "SSRF_PROBE_BLOCKED", "HIGH",
                "SSRF / Internal Target Blocked by URL Scanner",
                "Submitted URL blocked before network resolution: " + ssrfReason);
            auditAndAlertService.recordAudit(user.getId(), email, "URL_SCAN_SSRF_BLOCKED", "scan:" + req.getId(),
                "HIGH", ip, "SSRF guard blocked submission: " + ssrfReason);
            return toDto(req, res, indicators);
        }

        req = requestRepository.save(req);

        // 2. HTTPS check
        boolean httpsValid = "https".equals(scheme);
        if (!httpsValid) {
            score += 22;
            indicators.add(new ThreatIndicatorDto("INSECURE_HTTP", "MEDIUM", "URL uses unencrypted HTTP instead of HTTPS.", 22));
            recommendations.add("Avoid entering credentials or personal data over unencrypted HTTP.");
        }

        // 3. Raw IP address literal in host
        if (host.matches("^(\\d{1,3}\\.){3}\\d{1,3}$") || host.contains(":")) {
            score += 35;
            indicators.add(new ThreatIndicatorDto("IP_LITERAL_HOST", "HIGH", "Host uses an IP address literal instead of an organization domain.", 35));
            recommendations.add("Legitimate enterprise services rarely require direct IP links.");
        }

        // 4. Userinfo obfuscation (@)
        if (uri.getRawUserInfo() != null && !uri.getRawUserInfo().isBlank()) {
            score += 35;
            indicators.add(new ThreatIndicatorDto("USERINFO_OBFUSCATION", "HIGH", "Contains '@' authority trick commonly used in phishing redirects.", 35));
            recommendations.add("Inspect the host portion after '@' carefully before visiting.");
        }

        // 5. Punycode IDN homograph check
        if (host.contains("xn--")) {
            score += 30;
            indicators.add(new ThreatIndicatorDto("PUNYCODE_HOMOGRAPH", "HIGH", "Internationalized Punycode domain (xn--) may disguise lookalike characters.", 30));
            recommendations.add("Verify Punycode characters independently; homograph attacks spoof brand domains.");
        }

        // 6. URL Shortener detection
        if (SHORTENERS.contains(host)) {
            score += 25;
            indicators.add(new ThreatIndicatorDto("URL_SHORTENER", "MEDIUM", "URL shortener masks the true final destination.", 25));
            recommendations.add("Expand shortened links via a trusted link-preview tool prior to opening.");
        }

        // 7. Brand Lookalike (Levenshtein / homoglyph) check
        String lookalike = detectLookalikeBrand(host);
        if (lookalike != null) {
            score += 40;
            indicators.add(new ThreatIndicatorDto("LOOKALIKE_DOMAIN", "CRITICAL",
                "Domain closely mimics known brand '" + lookalike + "'.", 40));
            recommendations.add("Potential brand impersonation of '" + lookalike + "'. Navigate via saved bookmark instead.");
        }

        // 8. Non-standard port
        if (uri.getPort() != -1 && uri.getPort() != 80 && uri.getPort() != 443) {
            score += 20;
            indicators.add(new ThreatIndicatorDto("NON_STANDARD_PORT", "MEDIUM", "URL targets non-standard port " + uri.getPort() + ".", 20));
        }

        // 9. Excessive subdomains or risky TLD or phishing keywords
        String[] labels = host.split("\\.");
        if (labels.length >= 4) {
            score += 15;
            indicators.add(new ThreatIndicatorDto("DEEP_SUBDOMAIN_CHAIN", "MEDIUM", "Domain contains " + labels.length + " nested labels.", 15));
        }
        String tld = labels.length > 0 ? labels[labels.length - 1] : "";
        if (RISKY_TLDS.contains(tld)) {
            score += 18;
            indicators.add(new ThreatIndicatorDto("HIGH_ABUSE_TLD", "MEDIUM", "Top-level domain '." + tld + "' has elevated phishing prevalence.", 18));
        }
        String lowerFull = trimmed.toLowerCase();
        if (SUSPICIOUS_KEYWORDS.stream().anyMatch(lowerFull::contains) && score > 0) {
            score += 15;
            indicators.add(new ThreatIndicatorDto("CREDENTIAL_LURE_KEYWORDS", "MEDIUM", "Path/query contains credential or urgent action keywords.", 15));
        }

        // 10. Controlled DNS check (never fetches HTTP content)
        boolean dnsResolved = false;
        String certStatus = httpsValid ? "HTTPS_SCHEME_DECLARED_NOT_FETCHED" : "NO_TLS_SCHEME";
        String reputation = (safeBrowsingKey.isBlank() && virusTotalKey.isBlank())
            ? "LOCAL_HEURISTIC_ENGINE"
            : "EXTERNAL_FEED_READY";
        try {
            InetAddress[] resolved = InetAddress.getAllByName(host);
            for (InetAddress addr : resolved) {
                if (isPrivateOrReserved(addr)) {
                    score = 95;
                    indicators.add(new ThreatIndicatorDto("DNS_REBIND_PRIVATE_IP", "CRITICAL",
                        "Domain resolved to private/loopback IP space (" + addr.getHostAddress() + ").", 95));
                    recommendations.add("Potential DNS rebinding or internal network exposure detected.");
                }
            }
            dnsResolved = resolved.length > 0;
        } catch (Exception ex) {
            if (indicators.isEmpty()) {
                score = 20;
                indicators.add(new ThreatIndicatorDto("DNS_UNRESOLVED", "LOW",
                    "Domain did not resolve in sandbox DNS or host is offline.", 20));
            }
        }

        score = Math.min(100, score);
        String riskLevel;
        if (!dnsResolved && indicators.stream().allMatch(i -> "DNS_UNRESOLVED".equals(i.code()))) {
            riskLevel = RiskLevel.UNKNOWN.name();
        } else if (score >= 75) {
            riskLevel = RiskLevel.CRITICAL_RISK.name();
        } else if (score >= 50) {
            riskLevel = RiskLevel.HIGH_RISK.name();
        } else if (score >= 20) {
            riskLevel = RiskLevel.MEDIUM_RISK.name();
        } else {
            riskLevel = RiskLevel.LOW_RISK.name();
        }

        if (recommendations.isEmpty()) {
            recommendations.add("No automated threat indicators triggered, but always verify sender identity and TLS certificate in your browser.");
        }

        UrlScanResultEntity result = saveResult(req.getId(), score, riskLevel, httpsValid, reputation, certStatus, recommendations, indicators);
        if (score >= 50) {
            auditAndAlertService.raiseAlert(user.getId(), "SUSPICIOUS_URL_DETECTED", score >= 75 ? "CRITICAL" : "HIGH",
                riskLevel + " URL Submitted (" + host + ")",
                "URL scanner flagged " + host + " with score " + score + "/100.");
        }
        auditAndAlertService.recordAudit(user.getId(), email, "URL_SCANNED", "scan:" + req.getId(),
            score >= 50 ? "HIGH" : "INFO", ip, "Scanned domain '" + host + "' -> " + riskLevel + " (" + score + ")");
        return toDto(req, result, indicators);
    }

    public List<UrlScanDto> getHistory(String email, boolean allUsers) {
        UserEntity user = userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new NotFoundException("User account not found."));
        List<UrlScanRequestEntity> requests = allUsers
            ? requestRepository.findTop100ByOrderBySubmittedAtDesc()
            : requestRepository.findBySubmittedByOrderBySubmittedAtDesc(user.getId());
        return requests.stream()
            .map(r -> {
                UrlScanResultEntity res = resultRepository.findByRequestId(r.getId()).orElse(null);
                if (res == null) return null;
                List<ThreatIndicatorDto> inds = indicatorRepository.findByResultId(res.getId()).stream()
                    .map(i -> new ThreatIndicatorDto(i.getIndicatorCode(), i.getSeverity(), i.getDescription(), i.getWeight()))
                    .toList();
                return toDto(r, res, inds);
            })
            .filter(Objects::nonNull)
            .toList();
    }

    private UrlScanResultEntity saveResult(Long reqId, int score, String riskLevel, boolean httpsValid, String rep,
                                           String certStatus, List<String> recs, List<ThreatIndicatorDto> inds) {
        UrlScanResultEntity res = new UrlScanResultEntity();
        res.setRequestId(reqId);
        res.setRiskScore(score);
        res.setRiskLevel(riskLevel);
        res.setHttpsValid(httpsValid);
        res.setDomainReputation(rep);
        res.setCertificateStatus(certStatus);
        res.setRecommendations(String.join(" | ", recs));
        res.setSafetyDisclaimer(SAFETY_DISCLAIMER);
        res = resultRepository.save(res);

        for (ThreatIndicatorDto ind : inds) {
            UrlThreatIndicatorEntity entity = new UrlThreatIndicatorEntity();
            entity.setResultId(res.getId());
            entity.setIndicatorCode(ind.code());
            entity.setSeverity(ind.severity());
            entity.setDescription(ind.description());
            entity.setWeight(ind.weight());
            indicatorRepository.save(entity);
        }
        return res;
    }

    private String checkSsrfTarget(String scheme, String host, String authority) {
        if (!"http".equals(scheme) && !"https".equals(scheme)) {
            return "Blocked unsupported/dangerous scheme '" + scheme + "'. Only HTTP/HTTPS URLs are analyzed.";
        }
        if (host.isBlank() && (authority == null || authority.isBlank())) {
            return "Missing valid target hostname.";
        }
        String checkHost = host.isBlank() ? authority.toLowerCase() : host;
        if (checkHost.equals("localhost") || checkHost.endsWith(".localhost")
                || checkHost.endsWith(".local") || checkHost.endsWith(".internal")
                || checkHost.equals("169.254.169.254") || checkHost.equals("metadata.google.internal")
                || checkHost.equals("[::1]") || checkHost.equals("::1")) {
            return "Blocked internal, loopback, or cloud metadata host: " + checkHost;
        }
        if (checkHost.startsWith("127.") || checkHost.startsWith("10.")
                || checkHost.startsWith("192.168.") || checkHost.startsWith("169.254.")) {
            return "Blocked RFC1918 / loopback / link-local IPv4 range: " + checkHost;
        }
        if (checkHost.matches("^172\\.(1[6-9]|2\\d|3[0-1])\\..*")) {
            return "Blocked RFC1918 172.16.0.0/12 address range: " + checkHost;
        }
        return null;
    }

    private boolean isPrivateOrReserved(InetAddress addr) {
        return addr.isAnyLocalAddress() || addr.isLoopbackAddress() || addr.isLinkLocalAddress()
            || addr.isSiteLocalAddress() || addr.isMulticastAddress();
    }

    private String detectLookalikeBrand(String host) {
        String base = host.split("\\.")[0];
        String normalizedLeet = base.replace('0', 'o').replace('1', 'l').replace('3', 'e').replace('4', 'a').replace('5', 's');
        for (String brand : BRANDS) {
            if (host.endsWith("." + brand + ".com") || host.equals(brand + ".com") || host.equals(brand + ".org")) {
                return null;
            }
            if (!base.equals(brand) && (normalizedLeet.equals(brand) || levenshtein(base, brand) <= 1 || levenshtein(normalizedLeet, brand) <= 1)) {
                return brand;
            }
        }
        return null;
    }

    private int levenshtein(String a, String b) {
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        for (int i = 0; i <= a.length(); i++) dp[i][0] = i;
        for (int j = 0; j <= b.length(); j++) dp[0][j] = j;
        for (int i = 1; i <= a.length(); i++) {
            for (int j = 1; j <= b.length(); j++) {
                int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                dp[i][j] = Math.min(Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1), dp[i - 1][j - 1] + cost);
            }
        }
        return dp[a.length()][b.length()];
    }

    private UrlScanDto toDto(UrlScanRequestEntity req, UrlScanResultEntity res, List<ThreatIndicatorDto> inds) {
        return new UrlScanDto(
            req.getId(),
            req.getSubmittedUrl(),
            req.getNormalizedDomain(),
            req.getScheme(),
            Boolean.TRUE.equals(req.getSsrfBlocked()),
            req.getBlockReason(),
            res.getRiskScore(),
            res.getRiskLevel(),
            Boolean.TRUE.equals(res.getHttpsValid()),
            res.getDomainReputation(),
            res.getCertificateStatus(),
            Arrays.asList(res.getRecommendations().split(" \\| ")),
            res.getSafetyDisclaimer(),
            inds,
            res.getEvaluatedAt()
        );
    }
}
