package com.securevault.sprint100;

import java.util.Objects;

public final class Argon2MemMibValidator {

    public record Argon2MemMibOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public Argon2MemMibOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for Argon2MemMib");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 64 && normalized <= 512;
        double margin = Math.round((512 - normalized) * 100.0) / 100.0;
        return new Argon2MemMibOutcome(subjectId.trim(), normalized, ok, margin, "MiB");
    }
}
