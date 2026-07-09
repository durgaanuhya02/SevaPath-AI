-- SevaPath Database Schema
-- Indian Government Grievance Redressal System

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create sequence for complaint numbers
CREATE SEQUENCE complaint_seq START 1;

-- User roles enum
CREATE TYPE user_role AS ENUM ('citizen', 'officer', 'admin', 'super_admin');

-- Grievance categories (India-specific)
CREATE TYPE grievance_category AS ENUM (
    'roads_transport',
    'water_supply', 
    'electricity',
    'sanitation_waste',
    'public_health',
    'municipal_services'
);

-- Priority levels
CREATE TYPE priority_level AS ENUM ('low', 'medium', 'high', 'critical');

-- Complaint status
CREATE TYPE complaint_status AS ENUM (
    'submitted',
    'under_review',
    'in_progress', 
    'resolved',
    'closed',
    'rejected'
);

-- Indian states and UTs
CREATE TYPE indian_state AS ENUM (
    'andhra_pradesh', 'arunachal_pradesh', 'assam', 'bihar', 'chhattisgarh',
    'goa', 'gujarat', 'haryana', 'himachal_pradesh', 'jharkhand', 'karnataka',
    'kerala', 'madhya_pradesh', 'maharashtra', 'manipur', 'meghalaya', 'mizoram',
    'nagaland', 'odisha', 'punjab', 'rajasthan', 'sikkim', 'tamil_nadu',
    'telangana', 'tripura', 'uttar_pradesh', 'uttarakhand', 'west_bengal',
    'andaman_nicobar', 'chandigarh', 'dadra_nagar_haveli', 'daman_diu',
    'delhi', 'jammu_kashmir', 'ladakh', 'lakshadweep', 'puducherry'
);

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(15),
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'citizen',
    full_name VARCHAR(255) NOT NULL,
    aadhaar_hash VARCHAR(255), -- Hashed Aadhaar for verification
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE
);

-- Government departments
CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL, -- PWD, BWSSB, BESCOM, etc.
    description TEXT,
    contact_email VARCHAR(255),
    contact_phone VARCHAR(15),
    head_officer_id UUID REFERENCES users(id),
    state indian_state,
    district VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Category-Department mapping
CREATE TABLE category_department_mapping (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category grievance_category NOT NULL,
    department_id UUID REFERENCES departments(id),
    state indian_state,
    district VARCHAR(100),
    priority_weight INTEGER DEFAULT 1,
    sla_hours INTEGER DEFAULT 72, -- Service Level Agreement in hours
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Grievances/Complaints table
CREATE TABLE grievances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_number VARCHAR(20) UNIQUE NOT NULL, -- SEV2024001234
    citizen_id UUID REFERENCES users(id) NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    category grievance_category,
    ai_predicted_category grievance_category,
    ai_confidence_score DECIMAL(3,2), -- 0.00 to 1.00
    priority priority_level DEFAULT 'medium',
    ai_predicted_priority priority_level,
    status complaint_status DEFAULT 'submitted',
    
    -- Location details
    state indian_state NOT NULL,
    district VARCHAR(100) NOT NULL,
    city VARCHAR(100),
    ward_number VARCHAR(50),
    pincode VARCHAR(6),
    address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    
    -- Assignment
    assigned_department_id UUID REFERENCES departments(id),
    assigned_officer_id UUID REFERENCES users(id),
    assigned_at TIMESTAMP WITH TIME ZONE,
    
    -- SLA tracking
    sla_deadline TIMESTAMP WITH TIME ZONE,
    resolved_at TIMESTAMP WITH TIME ZONE,
    closed_at TIMESTAMP WITH TIME ZONE,
    
    -- Metadata
    source VARCHAR(50) DEFAULT 'web_portal', -- web_portal, mobile_app, phone, email
    language VARCHAR(10) DEFAULT 'en', -- en, hi, ta, te, etc.
    is_anonymous BOOLEAN DEFAULT FALSE,
    is_urgent BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Grievance attachments (images, documents)
CREATE TABLE grievance_attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    grievance_id UUID REFERENCES grievances(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_type VARCHAR(50) NOT NULL, -- image/jpeg, application/pdf
    file_size INTEGER NOT NULL,
    uploaded_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Status updates and comments
CREATE TABLE grievance_updates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    grievance_id UUID REFERENCES grievances(id) ON DELETE CASCADE,
    updated_by UUID REFERENCES users(id) NOT NULL,
    previous_status complaint_status,
    new_status complaint_status NOT NULL,
    comment TEXT,
    is_public BOOLEAN DEFAULT TRUE, -- Visible to citizen
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- AI processing logs
CREATE TABLE ai_processing_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    grievance_id UUID REFERENCES grievances(id) ON DELETE CASCADE,
    model_version VARCHAR(50),
    processing_time_ms INTEGER,
    input_text TEXT,
    predicted_category grievance_category,
    category_confidence DECIMAL(3,2),
    predicted_priority priority_level,
    priority_confidence DECIMAL(3,2),
    explanation TEXT, -- Explainable AI output
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Citizen feedback
CREATE TABLE citizen_feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    grievance_id UUID REFERENCES grievances(id) ON DELETE CASCADE,
    citizen_id UUID REFERENCES users(id) NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    feedback_text TEXT,
    is_satisfied BOOLEAN,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- System notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    grievance_id UUID REFERENCES grievances(id),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'info', -- info, warning, success, error
    is_read BOOLEAN DEFAULT FALSE,
    sent_via VARCHAR(50), -- email, sms, push, in_app
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Analytics and reporting views
CREATE VIEW grievance_analytics AS
SELECT 
    DATE_TRUNC('day', created_at) as date,
    category,
    priority,
    status,
    state,
    district,
    COUNT(*) as count,
    AVG(EXTRACT(EPOCH FROM (resolved_at - created_at))/3600) as avg_resolution_hours
FROM grievances 
GROUP BY DATE_TRUNC('day', created_at), category, priority, status, state, district;

-- Department performance view
CREATE VIEW department_performance AS
SELECT 
    d.name as department_name,
    d.code as department_code,
    COUNT(g.id) as total_complaints,
    COUNT(CASE WHEN g.status = 'resolved' THEN 1 END) as resolved_complaints,
    COUNT(CASE WHEN g.resolved_at <= g.sla_deadline THEN 1 END) as within_sla,
    AVG(EXTRACT(EPOCH FROM (g.resolved_at - g.created_at))/3600) as avg_resolution_hours
FROM departments d
LEFT JOIN grievances g ON d.id = g.assigned_department_id
GROUP BY d.id, d.name, d.code;

-- Indexes for performance
CREATE INDEX idx_grievances_citizen_id ON grievances(citizen_id);
CREATE INDEX idx_grievances_category ON grievances(category);
CREATE INDEX idx_grievances_status ON grievances(status);
CREATE INDEX idx_grievances_created_at ON grievances(created_at);
CREATE INDEX idx_grievances_state_district ON grievances(state, district);
CREATE INDEX idx_grievances_assigned_department ON grievances(assigned_department_id);
CREATE INDEX idx_grievances_complaint_number ON grievances(complaint_number);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_grievances_updated_at BEFORE UPDATE ON grievances
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();