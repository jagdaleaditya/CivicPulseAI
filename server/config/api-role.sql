-- Run once as project owner after schema.sql. Assign the login password privately.
CREATE ROLE civicpulse_api LOGIN NOINHERIT CONNECTION LIMIT 8;
GRANT USAGE ON SCHEMA civicpulse TO civicpulse_api;
GRANT SELECT, INSERT ON civicpulse.users TO civicpulse_api;
GRANT SELECT ON civicpulse.admins TO civicpulse_api;
GRANT SELECT, INSERT, UPDATE, DELETE ON civicpulse.complaints TO civicpulse_api;
GRANT USAGE ON SEQUENCE civicpulse.users_id_seq, civicpulse.complaints_id_seq TO civicpulse_api;

-- Only Express connects as this role. It checks each session's role and report access.
CREATE POLICY api_read_users ON civicpulse.users FOR SELECT TO civicpulse_api USING (true);
CREATE POLICY api_create_user ON civicpulse.users FOR INSERT TO civicpulse_api WITH CHECK (role = 'citizen');
CREATE POLICY api_read_admins ON civicpulse.admins FOR SELECT TO civicpulse_api USING (true);
CREATE POLICY api_manage_reports ON civicpulse.complaints FOR ALL TO civicpulse_api USING (true) WITH CHECK (true);
