package com.securevault.sprint26;

import java.util.Objects;

public final class ChainAnchorIntervalPolicyRule {

    public record ChainAnchorIntervalVerdict(
        String targetId,
        double adjustedReading,
        boolean withinPolicy,
        double deltaToLimit,
        String unit
    ) {}

    public ChainAnchorIntervalVerdict evaluate(String targetId, double measuredReading, double factorPct) {
        Objects.requireNonNull(targetId, "targetId must not be null");
        if (targetId.isBlank()) {
            throw new IllegalArgumentException("targetId must not be blank");
        }
        if (!Double.isFinite(measuredReading) || measuredReading < 0.0 || factorPct < -50.0) {
            throw new IllegalArgumentException("Invalid threshold input for ChainAnchorInterval");
        }
        double adjusted = Math.round((measuredReading * (1.0 + factorPct / 100.0)) * 100.0) / 100.0;
        boolean ok = adjusted >= 1 && adjusted <= 6;
        double delta = Math.round((6 - adjusted) * 100.0) / 100.0;
        return new ChainAnchorIntervalVerdict(targetId.trim(), adjusted, ok, delta, "hours");
    }
}
