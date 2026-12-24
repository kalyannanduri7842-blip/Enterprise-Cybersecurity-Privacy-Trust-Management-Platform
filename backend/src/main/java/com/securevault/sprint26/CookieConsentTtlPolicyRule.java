package com.securevault.sprint26;

import java.util.Objects;

public final class CookieConsentTtlPolicyRule {

    public record CookieConsentTtlVerdict(
        String targetId,
        double adjustedReading,
        boolean withinPolicy,
        double deltaToLimit,
        String unit
    ) {}

    public CookieConsentTtlVerdict evaluate(String targetId, double measuredReading, double factorPct) {
        Objects.requireNonNull(targetId, "targetId must not be null");
        if (targetId.isBlank()) {
            throw new IllegalArgumentException("targetId must not be blank");
        }
        if (!Double.isFinite(measuredReading) || measuredReading < 0.0 || factorPct < -50.0) {
            throw new IllegalArgumentException("Invalid threshold input for CookieConsentTtl");
        }
        double adjusted = Math.round((measuredReading * (1.0 + factorPct / 100.0)) * 100.0) / 100.0;
        boolean ok = adjusted >= 1 && adjusted <= 180;
        double delta = Math.round((180 - adjusted) * 100.0) / 100.0;
        return new CookieConsentTtlVerdict(targetId.trim(), adjusted, ok, delta, "days");
    }
}
