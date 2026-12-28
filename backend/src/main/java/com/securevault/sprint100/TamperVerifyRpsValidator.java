package com.securevault.sprint100;

import java.util.Objects;

public final class TamperVerifyRpsValidator {

    public record TamperVerifyRpsOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public TamperVerifyRpsOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for TamperVerifyRps");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 1000 && normalized <= 50000;
        double margin = Math.round((50000 - normalized) * 100.0) / 100.0;
        return new TamperVerifyRpsOutcome(subjectId.trim(), normalized, ok, margin, "links_sec");
    }
}
