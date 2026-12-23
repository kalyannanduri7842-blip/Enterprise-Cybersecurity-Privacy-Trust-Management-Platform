package com.securevault.sprint25;

import java.util.Objects;

public final class Sev1ContainmentMttrEvaluator {

    public record Sev1ContainmentMttrAssessment(
        String referenceId,
        double observedValue,
        boolean compliant,
        double marginFromCeiling,
        String unit
    ) {}

    public Sev1ContainmentMttrAssessment evaluate(String referenceId, double observedValue, double penaltyFactor) {
        Objects.requireNonNull(referenceId, "referenceId is required");
        if (referenceId.isBlank()) {
            throw new IllegalArgumentException("referenceId must not be blank");
        }
        if (!Double.isFinite(observedValue) || observedValue < 0.0 || penaltyFactor < 0.0) {
            throw new IllegalArgumentException("Invalid numeric input for Sev1ContainmentMttr");
        }
        double effective = Math.round((observedValue * (1.0 + penaltyFactor)) * 100.0) / 100.0;
        boolean compliant = effective >= 1 && effective <= 20;
        double margin = Math.round((20 - effective) * 100.0) / 100.0;
        return new Sev1ContainmentMttrAssessment(referenceId.trim(), effective, compliant, margin, "minutes");
    }
}
