package com.securevault.sprint100;

import java.util.Objects;

public final class RsaKeyMinBitsValidator {

    public record RsaKeyMinBitsOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public RsaKeyMinBitsOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for RsaKeyMinBits");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 3072 && normalized <= 4096;
        double margin = Math.round((4096 - normalized) * 100.0) / 100.0;
        return new RsaKeyMinBitsOutcome(subjectId.trim(), normalized, ok, margin, "bits");
    }
}
