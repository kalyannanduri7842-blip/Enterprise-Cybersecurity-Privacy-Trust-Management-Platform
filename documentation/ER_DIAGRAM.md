# SECUREVAULT Normalized Database ER Diagram (25 Tables)

```mermaid
erDiagram
  users ||--o{ user_roles : assigned
  roles ||--o{ user_roles : grants
  roles ||--o{ role_permissions : includes
  permissions ||--o{ role_permissions : mapped
  users ||--|| user_profiles : owns
  users ||--|| mfa_settings : configures
  users ||--o{ user_sessions : opens
  user_sessions ||--o{ refresh_tokens : rotates
  users ||--|| password_vaults : owns
  password_vaults ||--o{ vault_folders : organizes
  password_vaults ||--o{ vault_credentials : encrypts
  password_vaults ||--o{ secure_notes : encrypts
  users ||--o{ url_scan_requests : submits
  url_scan_requests ||--|| url_scan_results : produces
  url_scan_results ||--o{ url_threat_indicators : flags
  users ||--o{ security_alerts : triggers
  users ||--o{ user_notifications : receives
```
