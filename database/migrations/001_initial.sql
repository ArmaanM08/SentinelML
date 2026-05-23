CREATE TABLE IF NOT EXISTS prediction_records (
    id SERIAL PRIMARY KEY,
    input_payload JSON NOT NULL,
    prediction VARCHAR(64) NOT NULL,
    confidence DOUBLE PRECISION NOT NULL,
    anomaly_label VARCHAR(32) NOT NULL DEFAULT 'normal',
    anomaly_score DOUBLE PRECISION NOT NULL DEFAULT 0,
    model_version VARCHAR(64) NOT NULL DEFAULT 'baseline',
    analytics JSON NOT NULL DEFAULT '{}'::json,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS prediction_logs (
    id SERIAL PRIMARY KEY,
    prediction_id INTEGER NOT NULL REFERENCES prediction_records(id) ON DELETE CASCADE,
    level VARCHAR(20) NOT NULL DEFAULT 'info',
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_response_cache (
    id SERIAL PRIMARY KEY,
    request_type VARCHAR(80) NOT NULL,
    cache_key VARCHAR(128) NOT NULL UNIQUE,
    prompt_text TEXT NOT NULL,
    input_payload JSON NOT NULL,
    response_payload JSON NOT NULL,
    model_name VARCHAR(80) NOT NULL,
    hit_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NULL
);

CREATE TABLE IF NOT EXISTS explanation_logs (
    id SERIAL PRIMARY KEY,
    prediction_id INTEGER NULL REFERENCES prediction_records(id) ON DELETE CASCADE,
    method VARCHAR(40) NOT NULL DEFAULT 'shap',
    explanation_text TEXT NOT NULL,
    confidence_score DOUBLE PRECISION NOT NULL DEFAULT 0,
    feature_importance JSON NOT NULL DEFAULT '{}'::json,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS automation_jobs (
    id SERIAL PRIMARY KEY,
    job_type VARCHAR(80) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'queued',
    schedule_expression VARCHAR(120) NOT NULL,
    payload JSON NOT NULL DEFAULT '{}'::json,
    last_run_at TIMESTAMPTZ NULL,
    next_run_at TIMESTAMPTZ NULL,
    output_summary TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS automation_alerts (
    id SERIAL PRIMARY KEY,
    alert_type VARCHAR(80) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'info',
    threshold_value DOUBLE PRECISION NOT NULL DEFAULT 0,
    observed_value DOUBLE PRECISION NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL DEFAULT 'open',
    acknowledged_at TIMESTAMPTZ NULL,
    resolved_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS workflow_history (
    id SERIAL PRIMARY KEY,
    workflow_name VARCHAR(120) NOT NULL,
    step_name VARCHAR(120) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'started',
    run_id VARCHAR(120) NOT NULL,
    details JSON NOT NULL DEFAULT '{}'::json,
    duration_seconds DOUBLE PRECISION NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS automation_reports (
    id SERIAL PRIMARY KEY,
    report_type VARCHAR(80) NOT NULL,
    title VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    summary JSON NOT NULL DEFAULT '{}'::json,
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS file_uploads (
    id SERIAL PRIMARY KEY,
    original_filename VARCHAR(255) NOT NULL,
    stored_filename VARCHAR(255) NOT NULL,
    file_extension VARCHAR(20) NOT NULL,
    mime_type VARCHAR(120) NOT NULL,
    file_size INTEGER NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'uploaded',
    error_message TEXT NULL,
    storage_path VARCHAR(500) NOT NULL,
    processed_path VARCHAR(500) NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    user_id INTEGER NULL
);

CREATE TABLE IF NOT EXISTS upload_logs (
    id SERIAL PRIMARY KEY,
    upload_id INTEGER NOT NULL REFERENCES file_uploads(id) ON DELETE CASCADE,
    level VARCHAR(20) NOT NULL DEFAULT 'info',
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
