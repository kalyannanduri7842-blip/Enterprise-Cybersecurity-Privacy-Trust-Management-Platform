package com.securevault.enums;

public final class SecurityEnums {
    private SecurityEnums() {}

    public enum RoleType {
        SUPER_ADMIN,
        SECURITY_ADMIN,
        REGULAR_USER,
        SECURITY_AUDITOR
    }

    public enum RiskLevel {
        LOW_RISK,
        MEDIUM_RISK,
        HIGH_RISK,
        CRITICAL_RISK,
        UNKNOWN
    }

    public enum AlertSeverity {
        LOW,
        MEDIUM,
        HIGH,
        CRITICAL
    }

    public enum AlertStatus {
        OPEN,
        ACKNOWLEDGED,
        RESOLVED
    }

    public enum IncidentStatus {
        OPEN,
        INVESTIGATING,
        CONTAINED,
        CLOSED
    }
}
