INSERT INTO roles (role_id, role_code, role_name, create_datetime)
VALUES (gen_random_uuid(), 'REPORTING_READ', 'Reporting read', now());

INSERT INTO user_role (role_id, user_id)
SELECT r.role_id, u.user_id
FROM roles r, users u
WHERE r.role_code = 'REPORTING_READ' AND u.username = 'AUTH_ADM';
