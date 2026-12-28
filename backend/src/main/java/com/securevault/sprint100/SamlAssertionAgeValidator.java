package com.securevault.sprint100;

import java.util.Objects;

public final class SamlAssertionAgeValidator {

    public record SamlAssertionAgeOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public SamlAssertionAgeOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for SamlAssertionAge");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 10 && normalized <= 180;
        double margin = Math.round((180 - normalized) * 100.0) / 100.0;
        return new SamlAssertionAgeOutcome(subjectId.trim(), normalized, ok, margin, "seconds");
    }
}
