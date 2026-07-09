-- Seed data for SevaPath system
-- Sample departments and initial configuration

-- Insert sample departments for Karnataka state
INSERT INTO departments (id, name, code, description, contact_email, contact_phone, state, district, is_active) VALUES
(uuid_generate_v4(), 'Public Works Department', 'PWD_KA', 'Responsible for roads, bridges, and infrastructure', 'pwd@karnataka.gov.in', '080-22222222', 'karnataka', 'Bengaluru Urban', true),
(uuid_generate_v4(), 'Bangalore Water Supply and Sewerage Board', 'BWSSB', 'Water supply and sewerage management', 'bwssb@bangalore.gov.in', '080-22250000', 'karnataka', 'Bengaluru Urban', true),
(uuid_generate_v4(), 'Bangalore Electricity Supply Company', 'BESCOM', 'Electricity distribution and services', 'bescom@karnataka.gov.in', '080-22294444', 'karnataka', 'Bengaluru Urban', true),
(uuid_generate_v4(), 'Bruhat Bengaluru Mahanagara Palike', 'BBMP', 'Municipal corporation services', 'bbmp@bangalore.gov.in', '080-22221188', 'karnataka', 'Bengaluru Urban', true),
(uuid_generate_v4(), 'Department of Health and Family Welfare', 'DHFW_KA', 'Public health services and hospitals', 'health@karnataka.gov.in', '080-22235555', 'karnataka', 'Bengaluru Urban', true);

-- Get department IDs for mapping
DO $$
DECLARE
    pwd_id UUID;
    bwssb_id UUID;
    bescom_id UUID;
    bbmp_id UUID;
    dhfw_id UUID;
BEGIN
    SELECT id INTO pwd_id FROM departments WHERE code = 'PWD_KA';
    SELECT id INTO bwssb_id FROM departments WHERE code = 'BWSSB';
    SELECT id INTO bescom_id FROM departments WHERE code = 'BESCOM';
    SELECT id INTO bbmp_id FROM departments WHERE code = 'BBMP';
    SELECT id INTO dhfw_id FROM departments WHERE code = 'DHFW_KA';

    -- Category-Department mappings for Karnataka
    INSERT INTO category_department_mapping (category, department_id, state, district, priority_weight, sla_hours) VALUES
    ('roads_transport', pwd_id, 'karnataka', 'Bengaluru Urban', 1, 48),
    ('water_supply', bwssb_id, 'karnataka', 'Bengaluru Urban', 1, 24),
    ('electricity', bescom_id, 'karnataka', 'Bengaluru Urban', 1, 12),
    ('sanitation_waste', bbmp_id, 'karnataka', 'Bengaluru Urban', 1, 24),
    ('public_health', dhfw_id, 'karnataka', 'Bengaluru Urban', 1, 6),
    ('municipal_services', bbmp_id, 'karnataka', 'Bengaluru Urban', 1, 72);
END $$;

-- Insert sample admin user
INSERT INTO users (id, email, phone, password_hash, role, full_name, is_verified, is_active) VALUES
(uuid_generate_v4(), 'admin@sevapath.gov.in', '9876543210', '$2b$10$rQZ8kHWKQYXHWKQYXHWKQe7vKQYXHWKQYXHWKQYXHWKQYXHWKQYXH', 'admin', 'System Administrator', true, true);

-- Insert sample officer users
INSERT INTO users (id, email, phone, password_hash, role, full_name, is_verified, is_active) VALUES
(uuid_generate_v4(), 'pwd.officer@karnataka.gov.in', '9876543211', '$2b$10$rQZ8kHWKQYXHWKQe7vKQYXHWKQYXHWKQYXHWKQYXHWKQYXHWKQYXH', 'officer', 'PWD Officer Bengaluru', true, true),
(uuid_generate_v4(), 'bwssb.officer@bangalore.gov.in', '9876543212', '$2b$10$rQZ8kHWKQYXHWKQe7vKQYXHWKQYXHWKQYXHWKQYXHWKQYXHWKQYXH', 'officer', 'BWSSB Officer', true, true),
(uuid_generate_v4(), 'bescom.officer@karnataka.gov.in', '9876543213', '$2b$10$rQZ8kHWKQYXHWKQe7vKQYXHWKQYXHWKQYXHWKQYXHWKQYXHWKQYXH', 'officer', 'BESCOM Officer', true, true);

-- Insert sample citizen user
INSERT INTO users (id, email, phone, password_hash, role, full_name, is_verified, is_active) VALUES
(uuid_generate_v4(), 'citizen@example.com', '9876543214', '$2b$10$rQZ8kHWKQYXHWKQe7vKQYXHWKQYXHWKQYXHWKQYXHWKQYXHWKQYXH', 'citizen', 'Sample Citizen', true, true);

-- Sample grievances for testing
DO $$
DECLARE
    citizen_id UUID;
    pwd_id UUID;
    bwssb_id UUID;
    complaint_num VARCHAR(20);
BEGIN
    SELECT id INTO citizen_id FROM users WHERE email = 'citizen@example.com';
    SELECT id INTO pwd_id FROM departments WHERE code = 'PWD_KA';
    SELECT id INTO bwssb_id FROM departments WHERE code = 'BWSSB';
    
    -- Generate complaint numbers
    complaint_num := 'SEV' || TO_CHAR(CURRENT_DATE, 'YYYY') || LPAD(nextval('complaint_seq')::text, 6, '0');
    
    INSERT INTO grievances (
        complaint_number, citizen_id, title, description, category, 
        ai_predicted_category, ai_confidence_score, priority, ai_predicted_priority,
        state, district, city, ward_number, pincode, address,
        assigned_department_id, sla_deadline
    ) VALUES
    (
        'SEV2024000001', citizen_id, 'Pothole on Main Road causing accidents',
        'There is a large pothole on the main road near Silk Board junction that is causing accidents. Multiple vehicles have been damaged. This needs immediate attention as it is a safety hazard.',
        'roads_transport', 'roads_transport', 0.95, 'high', 'high',
        'karnataka', 'Bengaluru Urban', 'Bengaluru', 'Ward 150', '560034', 'Silk Board Junction, Hosur Road',
        pwd_id, CURRENT_TIMESTAMP + INTERVAL '48 hours'
    ),
    (
        'SEV2024000002', citizen_id, 'No water supply for 3 days',
        'Our area has not received water supply for the past 3 days. Many families are facing severe hardship. Please restore water supply immediately.',
        'water_supply', 'water_supply', 0.92, 'high', 'high',
        'karnataka', 'Bengaluru Urban', 'Bengaluru', 'Ward 120', '560068', 'Whitefield Main Road',
        bwssb_id, CURRENT_TIMESTAMP + INTERVAL '24 hours'
    );
END $$;

-- Create sequence for complaint numbers
CREATE SEQUENCE IF NOT EXISTS complaint_seq START 1;