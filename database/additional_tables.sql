-- Additional tables for real-world government features

-- Audit logs for complete transparency
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    user_role user_role,
    method VARCHAR(10) NOT NULL,
    path VARCHAR(500) NOT NULL,
    status_code INTEGER NOT NULL,
    duration_ms INTEGER,
    ip_address INET,
    user_agent TEXT,
    request_body JSONB,
    response_body JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Notification logs for tracking all communications
CREATE TABLE notification_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) NOT NULL,
    grievance_id UUID REFERENCES grievances(id),
    template_id VARCHAR(100) NOT NULL,
    channels JSONB NOT NULL, -- ['email', 'sms', 'in_app']
    status VARCHAR(20) DEFAULT 'pending', -- pending, sent, failed
    error_message TEXT,
    sent_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Scheduled notifications
CREATE TABLE scheduled_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) NOT NULL,
    grievance_id UUID REFERENCES grievances(id),
    template_id VARCHAR(100) NOT NULL,
    variables JSONB NOT NULL,
    channels JSONB NOT NULL,
    priority VARCHAR(20) DEFAULT 'medium',
    scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending', -- pending, sent, failed
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Government API integration logs
CREATE TABLE government_api_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    api_type VARCHAR(50) NOT NULL, -- aadhaar_verification, cpgrams_integration, etc.
    transaction_id VARCHAR(100) NOT NULL,
    request_data JSONB,
    response_data JSONB,
    status_code INTEGER,
    error_message TEXT,
    processing_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- File attachments with enhanced metadata
CREATE TABLE file_attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    grievance_id UUID REFERENCES grievances(id) ON DELETE CASCADE,
    original_filename VARCHAR(255) NOT NULL,
    stored_filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_hash VARCHAR(64) NOT NULL, -- SHA-256 hash for integrity
    virus_scan_status VARCHAR(20) DEFAULT 'pending', -- pending, clean, infected
    virus_scan_result TEXT,
    uploaded_by UUID REFERENCES users(id),
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Citizen feedback with detailed metrics
CREATE TABLE detailed_feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    grievance_id UUID REFERENCES grievances(id) ON DELETE CASCADE,
    citizen_id UUID REFERENCES users(id) NOT NULL,
    overall_rating INTEGER CHECK (overall_rating >= 1 AND overall_rating <= 5),
    response_time_rating INTEGER CHECK (response_time_rating >= 1 AND response_time_rating <= 5),
    communication_rating INTEGER CHECK (communication_rating >= 1 AND communication_rating <= 5),
    resolution_quality_rating INTEGER CHECK (resolution_quality_rating >= 1 AND resolution_quality_rating <= 5),
    feedback_text TEXT,
    suggestions TEXT,
    would_recommend BOOLEAN,
    is_satisfied BOOLEAN,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- System configuration for dynamic settings
CREATE TABLE system_configuration (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    config_key VARCHAR(100) UNIQUE NOT NULL,
    config_value JSONB NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- SLA configuration per category and location
CREATE TABLE sla_configuration (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category grievance_category NOT NULL,
    priority priority_level NOT NULL,
    state indian_state,
    district VARCHAR(100),
    sla_hours INTEGER NOT NULL,
    escalation_hours INTEGER,
    auto_close_hours INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(category, priority, state, district)
);

-- Escalation rules and workflows
CREATE TABLE escalation_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    category grievance_category,
    priority priority_level,
    trigger_condition JSONB NOT NULL, -- JSON rules for triggering escalation
    escalation_level INTEGER NOT NULL, -- 1, 2, 3 for different levels
    escalate_to_role user_role,
    escalate_to_department UUID REFERENCES departments(id),
    escalate_to_user UUID REFERENCES users(id),
    notification_template VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Grievance escalations tracking
CREATE TABLE grievance_escalations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    grievance_id UUID REFERENCES grievances(id) ON DELETE CASCADE,
    escalation_rule_id UUID REFERENCES escalation_rules(id),
    escalation_level INTEGER NOT NULL,
    escalated_from UUID REFERENCES users(id),
    escalated_to UUID REFERENCES users(id),
    escalation_reason TEXT,
    escalated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolution_comment TEXT
);

-- Bulk operations tracking
CREATE TABLE bulk_operations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    operation_type VARCHAR(50) NOT NULL, -- status_update, assignment, etc.
    performed_by UUID REFERENCES users(id) NOT NULL,
    grievance_ids JSONB NOT NULL, -- Array of grievance IDs
    operation_data JSONB NOT NULL, -- Operation parameters
    total_count INTEGER NOT NULL,
    success_count INTEGER DEFAULT 0,
    failure_count INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'pending', -- pending, processing, completed, failed
    error_details JSONB,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Performance metrics for departments
CREATE TABLE department_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    department_id UUID REFERENCES departments(id) NOT NULL,
    metric_date DATE NOT NULL,
    total_assigned INTEGER DEFAULT 0,
    total_resolved INTEGER DEFAULT 0,
    avg_resolution_hours DECIMAL(10,2),
    sla_compliance_rate DECIMAL(5,2), -- Percentage
    citizen_satisfaction_avg DECIMAL(3,2),
    pending_count INTEGER DEFAULT 0,
    overdue_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(department_id, metric_date)
);

-- Officer performance tracking
CREATE TABLE officer_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    officer_id UUID REFERENCES users(id) NOT NULL,
    department_id UUID REFERENCES departments(id),
    metric_date DATE NOT NULL,
    assigned_count INTEGER DEFAULT 0,
    resolved_count INTEGER DEFAULT 0,
    avg_resolution_hours DECIMAL(10,2),
    citizen_satisfaction_avg DECIMAL(3,2),
    sla_compliance_rate DECIMAL(5,2),
    active_cases INTEGER DEFAULT 0,
    overdue_cases INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(officer_id, metric_date)
);

-- Citizen engagement tracking
CREATE TABLE citizen_engagement (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    citizen_id UUID REFERENCES users(id) NOT NULL,
    engagement_type VARCHAR(50) NOT NULL, -- login, submission, feedback, etc.
    engagement_data JSONB,
    session_id VARCHAR(100),
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- System health monitoring
CREATE TABLE system_health_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_name VARCHAR(100) NOT NULL, -- backend, ai-service, database, etc.
    health_status VARCHAR(20) NOT NULL, -- healthy, degraded, unhealthy
    response_time_ms INTEGER,
    cpu_usage DECIMAL(5,2),
    memory_usage DECIMAL(5,2),
    disk_usage DECIMAL(5,2),
    error_count INTEGER DEFAULT 0,
    additional_metrics JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Data retention policies
CREATE TABLE data_retention_policies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name VARCHAR(100) NOT NULL,
    retention_days INTEGER NOT NULL,
    archive_before_delete BOOLEAN DEFAULT TRUE,
    archive_location VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance optimization
CREATE INDEX idx_audit_logs_user_created ON audit_logs(user_id, created_at);
CREATE INDEX idx_audit_logs_path_created ON audit_logs(path, created_at);
CREATE INDEX idx_notification_logs_user_status ON notification_logs(user_id, status);
CREATE INDEX idx_government_api_logs_type_created ON government_api_logs(api_type, created_at);
CREATE INDEX idx_file_attachments_grievance ON file_attachments(grievance_id);
CREATE INDEX idx_file_attachments_hash ON file_attachments(file_hash);
CREATE INDEX idx_detailed_feedback_grievance ON detailed_feedback(grievance_id);
CREATE INDEX idx_system_configuration_key ON system_configuration(config_key);
CREATE INDEX idx_sla_configuration_category_priority ON sla_configuration(category, priority);
CREATE INDEX idx_escalation_rules_category_priority ON escalation_rules(category, priority);
CREATE INDEX idx_grievance_escalations_grievance ON grievance_escalations(grievance_id);
CREATE INDEX idx_bulk_operations_performed_by ON bulk_operations(performed_by, started_at);
CREATE INDEX idx_department_metrics_dept_date ON department_metrics(department_id, metric_date);
CREATE INDEX idx_officer_performance_officer_date ON officer_performance(officer_id, metric_date);
CREATE INDEX idx_citizen_engagement_citizen_type ON citizen_engagement(citizen_id, engagement_type);
CREATE INDEX idx_system_health_logs_service_created ON system_health_logs(service_name, created_at);

-- Insert default system configuration
INSERT INTO system_configuration (config_key, config_value, description) VALUES
('sla_default_hours', '{"roads_transport": 72, "water_supply": 48, "electricity": 24, "sanitation_waste": 48, "public_health": 24, "municipal_services": 72}', 'Default SLA hours by category'),
('notification_settings', '{"email_enabled": true, "sms_enabled": true, "push_enabled": true, "batch_size": 100}', 'Notification system settings'),
('ai_classification_threshold', '{"category": 0.8, "priority": 0.7, "sentiment": 0.6}', 'AI classification confidence thresholds'),
('file_upload_settings', '{"max_size_mb": 10, "allowed_types": ["image/jpeg", "image/png", "image/gif", "application/pdf"], "virus_scan_enabled": true}', 'File upload configuration'),
('performance_thresholds', '{"response_time_ms": 200, "cpu_usage_percent": 80, "memory_usage_percent": 85, "disk_usage_percent": 90}', 'System performance alert thresholds'),
('citizen_portal_settings', '{"max_grievances_per_day": 5, "allow_anonymous": true, "require_phone_verification": false}', 'Citizen portal configuration'),
('officer_dashboard_settings', '{"default_page_size": 20, "auto_refresh_interval": 30, "bulk_operation_limit": 100}', 'Officer dashboard configuration'),
('admin_settings', '{"data_retention_days": 2555, "backup_frequency": "daily", "audit_log_retention_days": 365}', 'Administrative settings');

-- Insert default SLA configuration
INSERT INTO sla_configuration (category, priority, sla_hours, escalation_hours, auto_close_hours) VALUES
('roads_transport', 'low', 168, 120, 336),      -- 7 days, escalate at 5 days, auto-close at 14 days
('roads_transport', 'medium', 72, 48, 168),     -- 3 days, escalate at 2 days, auto-close at 7 days
('roads_transport', 'high', 48, 24, 96),        -- 2 days, escalate at 1 day, auto-close at 4 days
('roads_transport', 'critical', 24, 12, 48),    -- 1 day, escalate at 12 hours, auto-close at 2 days

('water_supply', 'low', 120, 72, 240),          -- 5 days, escalate at 3 days, auto-close at 10 days
('water_supply', 'medium', 48, 24, 96),         -- 2 days, escalate at 1 day, auto-close at 4 days
('water_supply', 'high', 24, 12, 48),           -- 1 day, escalate at 12 hours, auto-close at 2 days
('water_supply', 'critical', 12, 6, 24),        -- 12 hours, escalate at 6 hours, auto-close at 1 day

('electricity', 'low', 96, 48, 192),            -- 4 days, escalate at 2 days, auto-close at 8 days
('electricity', 'medium', 24, 12, 48),          -- 1 day, escalate at 12 hours, auto-close at 2 days
('electricity', 'high', 12, 6, 24),             -- 12 hours, escalate at 6 hours, auto-close at 1 day
('electricity', 'critical', 6, 3, 12),          -- 6 hours, escalate at 3 hours, auto-close at 12 hours

('sanitation_waste', 'low', 120, 72, 240),     -- 5 days, escalate at 3 days, auto-close at 10 days
('sanitation_waste', 'medium', 48, 24, 96),    -- 2 days, escalate at 1 day, auto-close at 4 days
('sanitation_waste', 'high', 24, 12, 48),      -- 1 day, escalate at 12 hours, auto-close at 2 days
('sanitation_waste', 'critical', 12, 6, 24),   -- 12 hours, escalate at 6 hours, auto-close at 1 day

('public_health', 'low', 72, 48, 144),         -- 3 days, escalate at 2 days, auto-close at 6 days
('public_health', 'medium', 24, 12, 48),       -- 1 day, escalate at 12 hours, auto-close at 2 days
('public_health', 'high', 12, 6, 24),          -- 12 hours, escalate at 6 hours, auto-close at 1 day
('public_health', 'critical', 4, 2, 8),        -- 4 hours, escalate at 2 hours, auto-close at 8 hours

('municipal_services', 'low', 168, 120, 336),  -- 7 days, escalate at 5 days, auto-close at 14 days
('municipal_services', 'medium', 72, 48, 144), -- 3 days, escalate at 2 days, auto-close at 6 days
('municipal_services', 'high', 48, 24, 96),    -- 2 days, escalate at 1 day, auto-close at 4 days
('municipal_services', 'critical', 24, 12, 48); -- 1 day, escalate at 12 hours, auto-close at 2 days

-- Insert default escalation rules
INSERT INTO escalation_rules (name, category, priority, trigger_condition, escalation_level, escalate_to_role, notification_template) VALUES
('SLA Breach Level 1', NULL, NULL, '{"type": "sla_breach", "hours_overdue": 0}', 1, 'officer', 'sla_breach_alert'),
('SLA Breach Level 2', NULL, NULL, '{"type": "sla_breach", "hours_overdue": 24}', 2, 'admin', 'sla_breach_escalation'),
('Critical Priority Auto-Escalation', NULL, 'critical', '{"type": "priority_escalation", "hours_pending": 2}', 1, 'admin', 'critical_escalation'),
('High Volume Department Alert', NULL, NULL, '{"type": "volume_alert", "pending_count": 100}', 1, 'admin', 'high_volume_alert');

-- Create functions for automated tasks
CREATE OR REPLACE FUNCTION update_department_metrics()
RETURNS void AS $$
BEGIN
    INSERT INTO department_metrics (department_id, metric_date, total_assigned, total_resolved, avg_resolution_hours, sla_compliance_rate, pending_count, overdue_count)
    SELECT 
        d.id,
        CURRENT_DATE,
        COUNT(g.id) as total_assigned,
        COUNT(CASE WHEN g.status IN ('resolved', 'closed') THEN 1 END) as total_resolved,
        AVG(CASE WHEN g.resolved_at IS NOT NULL THEN EXTRACT(EPOCH FROM (g.resolved_at - g.created_at))/3600 END) as avg_resolution_hours,
        CASE WHEN COUNT(CASE WHEN g.status IN ('resolved', 'closed') THEN 1 END) > 0 THEN
            (COUNT(CASE WHEN g.resolved_at <= g.sla_deadline THEN 1 END)::DECIMAL / COUNT(CASE WHEN g.status IN ('resolved', 'closed') THEN 1 END) * 100)
        ELSE 0 END as sla_compliance_rate,
        COUNT(CASE WHEN g.status NOT IN ('resolved', 'closed', 'rejected') THEN 1 END) as pending_count,
        COUNT(CASE WHEN g.sla_deadline < CURRENT_TIMESTAMP AND g.status NOT IN ('resolved', 'closed', 'rejected') THEN 1 END) as overdue_count
    FROM departments d
    LEFT JOIN grievances g ON d.id = g.assigned_department_id AND g.created_at >= CURRENT_DATE - INTERVAL '1 day'
    GROUP BY d.id
    ON CONFLICT (department_id, metric_date) 
    DO UPDATE SET 
        total_assigned = EXCLUDED.total_assigned,
        total_resolved = EXCLUDED.total_resolved,
        avg_resolution_hours = EXCLUDED.avg_resolution_hours,
        sla_compliance_rate = EXCLUDED.sla_compliance_rate,
        pending_count = EXCLUDED.pending_count,
        overdue_count = EXCLUDED.overdue_count;
END;
$$ LANGUAGE plpgsql;

-- Create function to clean old data based on retention policies
CREATE OR REPLACE FUNCTION cleanup_old_data()
RETURNS void AS $$
DECLARE
    policy RECORD;
BEGIN
    FOR policy IN SELECT * FROM data_retention_policies WHERE is_active = true LOOP
        EXECUTE format('DELETE FROM %I WHERE created_at < CURRENT_DATE - INTERVAL ''%s days''', 
                      policy.table_name, policy.retention_days);
    END LOOP;
END;
$$ LANGUAGE plpgsql;