package com.securevault.sprint25;

import java.util.Objects;

public final class Pbkdf2IterFloorEvaluator {

    public record Pbkdf2IterFloorAssessment(
        String referenceId,
        double observedValue,
        boolean compliant,
        double marginFromCeiling,
        String unit
    ) {}

    public Pbkdf2IterFloorAssessment evaluate(String referenceId, double observedValue, double penaltyFactor) {
        Objects.requireNonNull(referenceId, "referenceId is required");
        if (referenceId.isBlank()) {
            throw new IllegalArgumentException("referenceId must not be blank");
        }
        if (!Double.isFinite(observedValue) || observedValue < 0.0 || penaltyFactor < 0.0) {
            throw new IllegalArgumentException("Invalid numeric input for Pbkdf2IterFloor");
        }
        double effective = Math.round((observedValue * (1.0 + penaltyFactor)) * 100.0) / 100.0;
        boolean compliant = effective >= 100 && effective <= 600;
        double margin = Math.round((600 - effective) * 100.0) / 100.0;
        return new Pbkdf2IterFloorAssessment(referenceId.trim(), effective, compliant, margin, "k_iters");
    }
}
