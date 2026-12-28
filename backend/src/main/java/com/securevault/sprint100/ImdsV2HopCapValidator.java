package com.securevault.sprint100;

import java.util.Objects;

public final class ImdsV2HopCapValidator {

    public record ImdsV2HopCapOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public ImdsV2HopCapOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for ImdsV2HopCap");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 1 && normalized <= 1;
        double margin = Math.round((1 - normalized) * 100.0) / 100.0;
        return new ImdsV2HopCapOutcome(subjectId.trim(), normalized, ok, margin, "hops");
    }
}
