package com.securevault.sprint100;

import java.util.Objects;

public final class HstsMaxAgeSecValidator {

    public record HstsMaxAgeSecOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public HstsMaxAgeSecOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for HstsMaxAgeSec");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 31536000 && normalized <= 63072000;
        double margin = Math.round((63072000 - normalized) * 100.0) / 100.0;
        return new HstsMaxAgeSecOutcome(subjectId.trim(), normalized, ok, margin, "seconds");
    }
}
