-- SECUREVAULT Enterprise Cybersecurity Platform — Normalized 25-Table Schema

CREATE TABLE roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE permissions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255) NOT NULL
);

CREATE TABLE role_permissions (
    role_id BIGINT NOT NULL,
    permission_id BIGINT NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    CONSTRAINT fk_rp_role FOREIGN KEY (role_id) REFERENCES roles(id),
    CONSTRAINT fk_rp_perm FOREIGN KEY (permission_id) REFERENCES permissions(id)
);

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    failed_login_attempts INT NOT NULL DEFAULT 0,
    locked_until TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_users_email ON users(email);

CREATE TABLE user_roles (
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT fk_ur_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_ur_role FOREIGN KEY (role_id) REFERENCES roles(id)
);

CREATE TABLE user_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    department VARCHAR(100),
    job_title VARCHAR(100),
    phone VARCHAR(30),
    timezone VARCHAR(60) DEFAULT 'UTC',
    security_tier VARCHAR(40) DEFAULT 'STANDARD',
    CONSTRAINT fk_up_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE mfa_settings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    totp_secret_hash VARCHAR(128),
    backup_code_hash VARCHAR(128),
    last_verified_at TIMESTAMP NULL,
    CONSTRAINT fk_mfa_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE email_verification_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token_hash VARCHAR(128) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    verified_at TIMESTAMP NULL,
    CONSTRAINT fk_evt_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE password_reset_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token_hash VARCHAR(128) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP NULL,
    CONSTRAINT fk_prt_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE user_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_uid VARCHAR(64) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    ip_address VARCHAR(64) NOT NULL,
    user_agent VARCHAR(255) NOT NULL,
    browser VARCHAR(80) NOT NULL,
    os_name VARCHAR(80) NOT NULL,
    device_type VARCHAR(40) NOT NULL,
    approx_location VARCHAR(120) DEFAULT 'Local Network',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    suspicious BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_seen_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMP NULL,
    CONSTRAINT fk_sess_user FOREIGN KEY (user_id) REFERENCES users(id)
);
CREATE INDEX idx_sess_user_active ON user_sessions(user_id, active);

CREATE TABLE refresh_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    token_hash VARCHAR(128) NOT NULL UNIQUE,
    family_id VARCHAR(64) NOT NULL,
    user_id BIGINT NOT NULL,
    session_id BIGINT NOT NULL,
    parent_token_id BIGINT NULL,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP NULL,
    revoked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_rt_sess FOREIGN KEY (session_id) REFERENCES user_sessions(id)
);
CREATE INDEX idx_rt_family ON refresh_tokens(family_id);

CREATE TABLE login_attempts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(160) NOT NULL,
    ip_address VARCHAR(64) NOT NULL,
    user_agent VARCHAR(255),
    success BOOLEAN NOT NULL,
    failure_reason VARCHAR(120),
    attempted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_la_email_time ON login_attempts(email, attempted_at);

CREATE TABLE password_vaults (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    kdf_algorithm VARCHAR(40) NOT NULL,
    kdf_salt VARCHAR(128) NOT NULL,
    kdf_iterations INT NOT NULL,
    verifier_ciphertext VARCHAR(512) NOT NULL,
    verifier_iv VARCHAR(64) NOT NULL,
    auto_lock_seconds INT NOT NULL DEFAULT 600,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pv_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE vault_folders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    vault_id BIGINT NOT NULL,
    name VARCHAR(80) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_vf_vault FOREIGN KEY (vault_id) REFERENCES password_vaults(id),
    CONSTRAINT uq_vf_vault_name UNIQUE (vault_id, name)
);

CREATE TABLE vault_credentials (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    vault_id BIGINT NOT NULL,
    folder_id BIGINT NULL,
    title VARCHAR(140) NOT NULL,
    website_url VARCHAR(255),
    username_encrypted VARCHAR(2048) NOT NULL,
    username_iv VARCHAR(64) NOT NULL,
    password_encrypted VARCHAR(2048) NOT NULL,
    password_iv VARCHAR(64) NOT NULL,
    password_fingerprint VARCHAR(128) NOT NULL,
    strength_score INT NOT NULL,
    strength_label VARCHAR(30) NOT NULL,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_vc_vault FOREIGN KEY (vault_id) REFERENCES password_vaults(id),
    CONSTRAINT fk_vc_folder FOREIGN KEY (folder_id) REFERENCES vault_folders(id)
);
CREATE INDEX idx_vc_vault ON vault_credentials(vault_id);

CREATE TABLE secure_notes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    vault_id BIGINT NOT NULL,
    title VARCHAR(140) NOT NULL,
    category VARCHAR(60) DEFAULT 'GENERAL',
    content_encrypted VARCHAR(4096) NOT NULL,
    content_iv VARCHAR(64) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_sn_vault FOREIGN KEY (vault_id) REFERENCES password_vaults(id)
);

CREATE TABLE url_scan_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    submitted_by BIGINT NOT NULL,
    submitted_url VARCHAR(1024) NOT NULL,
    normalized_domain VARCHAR(255),
    scheme VARCHAR(20),
    ssrf_blocked BOOLEAN NOT NULL DEFAULT FALSE,
    block_reason VARCHAR(255),
    submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usr_user FOREIGN KEY (submitted_by) REFERENCES users(id)
);
CREATE INDEX idx_usr_user_time ON url_scan_requests(submitted_by, submitted_at);

CREATE TABLE url_scan_results (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL UNIQUE,
    risk_score INT NOT NULL,
    risk_level VARCHAR(30) NOT NULL,
    https_valid BOOLEAN NOT NULL,
    domain_reputation VARCHAR(40) NOT NULL,
    certificate_status VARCHAR(80) NOT NULL,
    recommendations VARCHAR(2048) NOT NULL,
    safety_disclaimer VARCHAR(255) NOT NULL,
    evaluated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usres_req FOREIGN KEY (request_id) REFERENCES url_scan_requests(id)
);

CREATE TABLE url_threat_indicators (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    result_id BIGINT NOT NULL,
    indicator_code VARCHAR(80) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    description VARCHAR(255) NOT NULL,
    weight INT NOT NULL,
    CONSTRAINT fk_uti_res FOREIGN KEY (result_id) REFERENCES url_scan_results(id)
);

CREATE TABLE security_alerts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    alert_type VARCHAR(60) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    title VARCHAR(160) NOT NULL,
    description VARCHAR(512) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    acknowledged_by BIGINT NULL,
    resolved_by BIGINT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    CONSTRAINT fk_sa_user FOREIGN KEY (user_id) REFERENCES users(id)
);
CREATE INDEX idx_sa_status_sev ON security_alerts(status, severity);

CREATE TABLE security_incidents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    incident_code VARCHAR(40) NOT NULL UNIQUE,
    category VARCHAR(60) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    summary VARCHAR(255) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    reported_by BIGINT NULL,
    assigned_to BIGINT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    closed_at TIMESTAMP NULL
);

CREATE TABLE audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    actor_user_id BIGINT NULL,
    actor_email VARCHAR(160) NOT NULL,
    action_type VARCHAR(80) NOT NULL,
    target_resource VARCHAR(120) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    ip_address VARCHAR(64) NOT NULL,
    details VARCHAR(512) NOT NULL,
    previous_hash VARCHAR(128) NOT NULL,
    entry_hash VARCHAR(128) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_audit_time_action ON audit_logs(created_at, action_type);

CREATE TABLE security_policies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    policy_key VARCHAR(80) NOT NULL UNIQUE,
    policy_value VARCHAR(160) NOT NULL,
    description VARCHAR(255) NOT NULL,
    updated_by VARCHAR(160) NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(160) NOT NULL,
    message VARCHAR(512) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    read_flag BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_un_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE admin_actions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    admin_user_id BIGINT NOT NULL,
    action_name VARCHAR(80) NOT NULL,
    target_entity VARCHAR(120) NOT NULL,
    rationale VARCHAR(255) NOT NULL,
    performed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_aa_admin FOREIGN KEY (admin_user_id) REFERENCES users(id)
);
