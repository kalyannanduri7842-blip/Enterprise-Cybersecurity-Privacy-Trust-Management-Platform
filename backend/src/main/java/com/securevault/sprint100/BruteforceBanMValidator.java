package com.securevault.sprint100;

import java.util.Objects;

public final class BruteforceBanMValidator {

    public record BruteforceBanMOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public BruteforceBanMOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for BruteforceBanM");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 15 && normalized <= 120;
        double margin = Math.round((120 - normalized) * 100.0) / 100.0;
        return new BruteforceBanMOutcome(subjectId.trim(), normalized, ok, margin, "minutes");
    }
}
