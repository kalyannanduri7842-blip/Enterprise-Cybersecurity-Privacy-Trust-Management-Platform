package com.securevault.sprint100;

import java.util.Objects;

public final class AnonKAnonymityValidator {

    public record AnonKAnonymityOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public AnonKAnonymityOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for AnonKAnonymity");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 10 && normalized <= 1000;
        double margin = Math.round((1000 - normalized) * 100.0) / 100.0;
        return new AnonKAnonymityOutcome(subjectId.trim(), normalized, ok, margin, "k_group");
    }
}
