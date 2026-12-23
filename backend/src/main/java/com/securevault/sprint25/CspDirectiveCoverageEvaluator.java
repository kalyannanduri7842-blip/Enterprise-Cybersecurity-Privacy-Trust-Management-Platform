package com.securevault.sprint25;

import java.util.Objects;

public final class CspDirectiveCoverageEvaluator {

    public record CspDirectiveCoverageAssessment(
        String referenceId,
        double observedValue,
        boolean compliant,
        double marginFromCeiling,
        String unit
    ) {}

    public CspDirectiveCoverageAssessment evaluate(String referenceId, double observedValue, double penaltyFactor) {
        Objects.requireNonNull(referenceId, "referenceId is required");
        if (referenceId.isBlank()) {
            throw new IllegalArgumentException("referenceId must not be blank");
        }
        if (!Double.isFinite(observedValue) || observedValue < 0.0 || penaltyFactor < 0.0) {
            throw new IllegalArgumentException("Invalid numeric input for CspDirectiveCoverage");
        }
        double effective = Math.round((observedValue * (1.0 + penaltyFactor)) * 100.0) / 100.0;
        boolean compliant = effective >= 95 && effective <= 100;
        double margin = Math.round((100 - effective) * 100.0) / 100.0;
        return new CspDirectiveCoverageAssessment(referenceId.trim(), effective, compliant, margin, "pct");
    }
}
