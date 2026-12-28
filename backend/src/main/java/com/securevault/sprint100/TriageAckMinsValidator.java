package com.securevault.sprint100;

import java.util.Objects;

public final class TriageAckMinsValidator {

    public record TriageAckMinsOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public TriageAckMinsOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for TriageAckMins");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 1 && normalized <= 5;
        double margin = Math.round((5 - normalized) * 100.0) / 100.0;
        return new TriageAckMinsOutcome(subjectId.trim(), normalized, ok, margin, "minutes");
    }
}
