-- Run as root or a user with CREATE USER and GRANT privileges
-- Sprint 2 Task T2.8-T2.10: Create dedicated database user for Quizify app

-- T2.8: Create dedicated application user
CREATE USER IF NOT EXISTS 'quizify_app'@'localhost' IDENTIFIED BY 'StrongPassword123!@#';

-- T2.9: Grant minimal required privileges
GRANT SELECT, INSERT, UPDATE, DELETE ON quizify.* TO 'quizify_app'@'localhost';

-- Apply privilege changes
FLUSH PRIVILEGES;

-- T2.10: Verify grants
SHOW GRANTS FOR 'quizify_app'@'localhost';

-- Expected output should show only SELECT, INSERT, UPDATE, DELETE on quizify.*
-- If successful, update .env with:
--   DB_USERNAME=quizify_app
--   DB_PASSWORD=StrongPassword123!@#
