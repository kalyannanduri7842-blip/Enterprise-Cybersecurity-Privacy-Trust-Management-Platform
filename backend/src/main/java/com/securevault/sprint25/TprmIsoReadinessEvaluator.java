package com.securevault.sprint25;

import java.util.Objects;

public final class TprmIsoReadinessEvaluator {

    public record TprmIsoReadinessAssessment(
        String referenceId,
        double observedValue,
        boolean compliant,
        double marginFromCeiling,
        String unit
    ) {}

    public TprmIsoReadinessAssessment evaluate(String referenceId, double observedValue, double penaltyFactor) {
        Objects.requireNonNull(referenceId, "referenceId is required");
        if (referenceId.isBlank()) {
            throw new IllegalArgumentException("referenceId must not be blank");
        }
        if (!Double.isFinite(observedValue) || observedValue < 0.0 || penaltyFactor < 0.0) {
            throw new IllegalArgumentException("Invalid numeric input for TprmIsoReadiness");
        }
        double effective = Math.round((observedValue * (1.0 + penaltyFactor)) * 100.0) / 100.0;
        boolean compliant = effective >= 78 && effective <= 100;
        double margin = Math.round((100 - effective) * 100.0) / 100.0;
        return new TprmIsoReadinessAssessment(referenceId.trim(), effective, compliant, margin, "score");
    }
}
