-- Revert Migration: Removes verification columns from the users table

ALTER TABLE users 
DROP COLUMN is_email_verified,
DROP COLUMN is_phone_verified,
DROP COLUMN email_verification_token,
DROP COLUMN email_verification_expiry,
DROP COLUMN otp,
DROP COLUMN otp_expiry,
DROP COLUMN otp_resend_count,
DROP COLUMN otp_verify_count;
