# Verification API Documentation (MySQL)

This document describes the endpoints for Email and Phone Verification added to the PharmEasy Clone.

---

## 1. Login Authentication (Updated for Verification)
**Endpoint:** `/api/auth/login`
**Method:** `POST`

**Response when Email is Not Verified (403 Forbidden):**
```json
{
  "success": false,
  "emailVerified": false,
  "phoneVerified": false,
  "message": "Please verify your email address."
}
```

**Response when Phone is Not Verified (403 Forbidden):**
```json
{
  "success": false,
  "emailVerified": true,
  "phoneVerified": false,
  "message": "Please verify your phone number."
}
```

---

## 2. Verify Email
Verifies a user's email address using a token sent to their inbox.

**Endpoint:** `/api/auth/verify-email`
**Method:** `GET`

**Query Parameters:**
| Parameter | Type   | Description               |
|-----------|--------|---------------------------|
| `token`   | string | The verification token    |

**Success Response (200 OK):**
```json
{
  "message": "Email verified successfully"
}
```

---

## 3. Resend Verification Email
Generates a new token and resends the verification email.

**Endpoint:** `/api/auth/resend-email` (or `/resend-verification-email`)
**Method:** `POST`

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Success Response (200 OK):**
```json
{
  "message": "Verification email sent successfully"
}
```

---

## 4. Send OTP
Generates a 6-digit OTP and sends it via SMS to the registered phone number.

**Endpoint:** `/api/auth/send-otp` (or `/resend-otp`)
**Method:** `POST`

**Request Body:**
```json
{
  "phone": "+1234567890"
}
```

**Success Response (200 OK):**
```json
{
  "message": "OTP sent successfully"
}
```

---

## 5. Verify OTP
Validates the provided OTP against the hashed OTP in the database.

**Endpoint:** `/api/auth/verify-otp`
**Method:** `POST`

**Request Body:**
```json
{
  "phone": "+1234567890",
  "otp": "123456"
}
```

**Success Response (200 OK):**
```json
{
  "message": "Phone verified successfully"
}
```

---

## 6. Verification Status
Retrieves the current verification status for a given email.

**Endpoint:** `/api/auth/verification-status`
**Method:** `GET`

**Query Parameters:**
| Parameter | Type   | Description               |
|-----------|--------|---------------------------|
| `email`   | string | User's email address      |

**Success Response (200 OK):**
```json
{
  "emailVerified": true,
  "phoneVerified": false
}
```
