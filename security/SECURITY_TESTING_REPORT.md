# SECUREVAULT Security Controls & Verification Report

1. **Authentication & Session Security:**
   - BCrypt (cost 12) password hashing, short-lived JWT access tokens (`15m`), SHA-256 hashed refresh tokens with automatic rotation and reuse detection.
   - Configurable brute-force lockout (`AUTH_LOCKOUT_ATTEMPTS=5`, `AUTH_LOCKOUT_MINUTES=15`) and MFA verification codes.
2. **Cryptographic Vault Protection:**
   - `PBKDF2WithHmacSHA256` (`310,000` iterations) key derivation + `AES/GCM/NoPadding` authenticated encryption with unique 12-byte random IVs.
   - Wrong master password causes AEAD tag verification failure (`401`). Database inspection confirms no plaintext secrets are persisted.
3. **SSRF & Phishing Scanner Defense:**
   - Enforces HTTP/HTTPS-only parsing, blocks loopback/RFC1918/IPv6 local/cloud metadata (`169.254.169.254`) hosts and private DNS resolutions.
   - Clearly outputs non-guarantee safety disclaimer on all scan results.
4. **Tamper-Evident Audit Logging & RBAC:**
   - `audit_logs` records SHA-256 hash chaining (`previous_hash` + canonical fields -> `entry_hash`) verifiable via `/api/v1/audit-logs/verify-integrity`.
   - `SECURITY_AUDITOR` role has read/export access and is explicitly blocked (`403 Forbidden`) from modifying security policies or terminating sessions.
