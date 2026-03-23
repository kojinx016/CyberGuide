# 🏗️ Authentication System Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CYBER SENTINEL                           │
│                   Authentication System                         │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────┐          ┌──────────────────────┐
│   Frontend (React)  │          │  Backend (Express)   │
│                     │          │                      │
│  • Auth Context     │◄────────►│  • Auth Routes       │
│  • Login Pages      │  HTTP    │  • Auth Middleware   │
│  • Dashboard        │          │  • JWT Verification  │
│  • Navbar           │          │                      │
└─────────────────────┘          └──────────────────────┘
         │                                │
         │                                │
         └────────────────┬───────────────┘
                          │
                    ┌─────▼──────┐
                    │  MongoDB   │
                    │            │
                    │  • Users   │
                    │  • Admins  │
                    │            │
                    └────────────┘
```

## Authentication Flow Diagrams

### 1. User Registration Flow

```
User visits /register
    │
    ▼
┌─────────────────────────────┐
│ Registration Form           │
│ - Username                  │
│ - Email                     │
│ - Password                  │
│ - Full Name                 │
│ - Phone (optional)          │
└─────────────────────────────┘
    │
    ▼
[Validate Input]
    │
    ├─ Invalid ──► Show Error ──► User corrects
    │
    └─ Valid
        │
        ▼
POST /api/auth/user/register
    │
    ▼
[Check if email/username exists]
    │
    ├─ Exists ──► 409 Conflict ──► Show error
    │
    └─ Not exists
        │
        ▼
[Hash Password with bcryptjs]
    │
    ▼
[Create User in MongoDB]
    │
    ▼
[Generate JWT Token]
    │
    ▼
Response: {
  user: {...user data},
  token: "eyJhbGc..."
}
    │
    ▼
[Store token + user in localStorage]
    │
    ▼
Redirect to /dashboard
```

### 2. User Login Flow

```
User visits /login
    │
    ▼
┌─────────────────────────────┐
│ Login Form                  │
│ - Email                     │
│ - Password                  │
└─────────────────────────────┘
    │
    ▼
POST /api/auth/user/login
    │
    ▼
[Find user by email]
    │
    ├─ Not found ──► 401 Unauthorized
    │
    └─ Found
        │
        ▼
[Compare password with bcrypt]
    │
    ├─ No match ──► 401 Unauthorized
    │
    └─ Match
        │
        ▼
[Update lastLogin timestamp]
    │
    ▼
[Generate JWT Token]
    │
    ▼
Response: {
  user: {...user data},
  token: "eyJhbGc..."
}
    │
    ▼
[Store token + user in localStorage]
    │
    ▼
Redirect to /dashboard
```

### 3. Protected Route Access Flow

```
User navigates to /dashboard
    │
    ▼
[ProtectedRoute component]
    │
    ▼
[Check isAuthenticated]
    │
    ├─ False ──► Redirect to /login
    │
    └─ True
        │
        ├─ requireAdmin = true
        │   │
        │   ├─ isAdmin = false ──► Redirect to /dashboard
        │   │
        │   └─ isAdmin = true ──► Allow access
        │
        └─ requireAdmin = false ──► Allow access
            │
            ▼
Display Protected Component
```

### 4. Admin Access Control Flow

```
Admin visits /admin-login
    │
    ▼
POST /api/auth/admin/login
    │
    ▼
[Find admin by email]
    │
    ├─ Not found ──► 401 Unauthorized
    │
    └─ Found
        │
        ▼
[Verify password]
    │
    ├─ No match ──► 401 Unauthorized
    │
    └─ Match
        │
        ▼
[Log activity: LOGIN]
    │
    ▼
[Generate JWT with adminLevel]
    │
    ▼
Response: {
  admin: {...admin data},
  token: "eyJhbGc..."
}
    │
    ▼
[Store in localStorage]
    │
    ▼
Redirect to /admin-dashboard
    │
    ▼
[Protected route checks: requireAdmin=true, isAdmin=true]
    │
    ▼
Display Admin Dashboard
```

## Component Architecture

### Frontend Layer Structure

```
┌──────────────────────────────────────────────────────────┐
│                      App.tsx                             │
│  (Routes, Providers, Main Layout)                       │
└──────────────────────────────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
    ┌────────┐    ┌──────────┐    ┌─────────┐
    │ Navbar │    │ Routes   │    │  Auth   │
    │        │    │          │    │ Provider│
    └────────┘    └──────────┘    └─────────┘
        │              │               │
        │    ┌─────────┼─────────┐     │
        │    │         │         │     │
        ▼    ▼         ▼         ▼     ▼
    ┌──────────────────────────────────────┐
    │      Protected Routes Layer          │
    │  (Check auth + role before access)   │
    └──────────────────────────────────────┘
        │
        ├─ Public Routes
        │   ├─ /login (UserLogin.tsx)
        │   ├─ /admin-login (AdminLogin.tsx)
        │   ├─ /register (Register.tsx)
        │   └─ / (Index.tsx)
        │
        └─ Protected Routes
            ├─ /dashboard (UserDashboard.tsx) [requireAdmin=false]
            └─ /admin-dashboard (AdminDashboard.tsx) [requireAdmin=true]
```

### Data Flow Architecture

```
┌────────────────────────────────────────────────┐
│            React Components                    │
│  (UserLogin, Register, Dashboard, etc.)        │
└─────────────────┬──────────────────────────────┘
                  │
                  ▼
┌────────────────────────────────────────────────┐
│         AuthContext (Global State)             │
│  • user                                        │
│  • token                                       │
│  • isAuthenticated                             │
│  • login()                                     │
│  • register()                                  │
│  • logout()                                    │
│  • updateUserProfile()                         │
└─────────────────┬──────────────────────────────┘
                  │
                  ▼
┌────────────────────────────────────────────────┐
│        API Layer (fetch)                       │
│  /api/auth/user/register                      │
│  /api/auth/user/login                         │
│  /api/auth/admin/login                        │
│  /api/auth/[user|admin]/profile               │
└─────────────────┬──────────────────────────────┘
                  │
                  ▼
┌────────────────────────────────────────────────┐
│    Backend Server (Express)                    │
│  • Auth Routes                                 │
│  • Auth Middleware (JWT)                       │
│  • Password Hashing                            │
│  • Token Generation                            │
└─────────────────┬──────────────────────────────┘
                  │
                  ▼
┌────────────────────────────────────────────────┐
│         MongoDB Database                       │
│  • Users Collection                            │
│  • Admins Collection                           │
└────────────────────────────────────────────────┘
```

## Security Layer Architecture

```
┌─────────────────────────────────────────────────────┐
│          Frontend Security                         │
│                                                     │
│  • localStorage for token (client-side)           │
│  • Protected route checks                         │
│  • Role-based conditional rendering              │
│  • Secure data in context                         │
└─────────────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────┐
│          API/Network Security                      │
│                                                     │
│  POST/PUT requests with:                          │
│  • Content-Type: application/json                 │
│  • Authorization: Bearer {token}                  │
│  • CORS enabled                                   │
└─────────────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────┐
│        Backend Middleware Security                 │
│                                                     │
│  1. JWT Verification                              │
│     • Decode token                                │
│     • Verify signature                            │
│     • Check expiration (30 days)                  │
│                                                    │
│  2. Role Validation                               │
│     • Check user role                             │
│     • Check admin level                           │
│     • Validate permissions                        │
│                                                    │
│  3. Input Validation                              │
│     • Email format                                │
│     • Username uniqueness                         │
│     • Password strength                           │
└─────────────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────┐
│       Database Security                            │
│                                                     │
│  • Password Hashing (bcryptjs)                    │
│    - 10 salt rounds                               │
│    - Compared with bcrypt.compare()               │
│                                                     │
│  • Unique Constraints                             │
│    - username: unique                             │
│    - email: unique                                │
│                                                     │
│  • Indexes                                        │
│    - Fast lookups by email/username              │
└─────────────────────────────────────────────────────┘
```

## Session Management Flow

```
┌─────────────────────────────────────┐
│     App Initialization              │
└──────────────┬──────────────────────┘
               │
               ▼
        AuthProvider
               │
               ▼
    [Check localStorage]
               │
        ┌──────┴──────┐
        │             │
      Found         Not Found
        │             │
        ▼             ▼
   Load Token    User = null
   Load User     Token = null
   Set isAuth    isAuth = false
   isAuth=true   Loading = false
        │
        │ Loading Complete
        │
        ▼
   ┌──────────────────────────┐
   │  User Navigation         │
   │                          │
   │  If isAuth:              │
   │  ├─ Access protected     │
   │  ├─ Show logout button   │
   │  └─ Display user info    │
   │                          │
   │  If not isAuth:          │
   │  ├─ Redirect to login    │
   │  ├─ Show login buttons   │
   │  └─ Allow registration   │
   └──────────────────────────┘
```

## Token Structure

### JWT Token Format

```
Header.Payload.Signature

Example Decoded Token:
{
  "header": {
    "alg": "HS256",
    "typ": "JWT"
  },
  "payload": {
    "id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "username": "johndoe",
    "role": "user",
    "iat": 1704067200,
    "exp": 1706745600  (30 days later)
  },
  "signature": "HMACSHA256(base64(header) + '.' + base64(payload), secret)"
}
```

### Token Lifecycle

```
User Login/Register
    │
    ▼
[Create Token Payload]
  • user_id
  • email
  • username
  • role
  • iat (issued at)
  • exp (expires at) = now + 30 days
    │
    ▼
[Sign with JWT_SECRET]
    │
    ▼
Token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    │
    ▼
[Return to Frontend]
    │
    ▼
[Store in localStorage]
    │
    ▼
[Use in API Requests]
Authorization: Bearer {token}
    │
    ▼
[Server Validates]
    • Verify signature
    • Check expiration
    • Decode payload
    │
    ├─ Valid ──► Grant access
    │
    └─ Invalid ──► Return 401 Unauthorized
                   ├─ Expired ──► User must login again
                   └─ Tampered ──► Reject request
```

## Database Schema Relationships

```
┌──────────────────────────────────────────────────┐
│              MongoDB Collections                 │
└──────────────────────────────────────────────────┘

┌──────────────────────┐        ┌──────────────────┐
│    users            │        │    admins        │
├──────────────────────┤        ├──────────────────┤
│ _id (ObjectId)      │        │ _id (ObjectId)   │
│ username (unique)   │        │ username (unique)│
│ email (unique)      │        │ email (unique)   │
│ password (hashed)   │        │ password (hashed)│
│ fullName            │        │ fullName         │
│ phoneNumber         │        │ phoneNumber      │
│ role = "user"       │        │ adminLevel       │
│ isActive            │        │ isActive         │
│ lastLogin           │        │ lastLogin        │
│ numberOfIncidents   │        │ department       │
│ accountCreatedAt    │        │ permissions[]    │
│ address             │        │ activityLog[]    │
│ city                │        │ accountCreatedAt │
│ state               │        │ createdAt        │
│ zipCode             │        │ updatedAt        │
│ country             │        │                  │
│ createdAt           │        │                  │
│ updatedAt           │        │                  │
└──────────────────────┘        └──────────────────┘

Relationships:
- users ◄──────────► incidents (via userId in future)
- admins ◄──────────► activityLog (internal array)
- Both have separate JWT verification chains
```

## Error Handling Flow

```
API Request
    │
    ▼
┌─────────────────────────────────┐
│  Validation Errors              │
│  (400 Bad Request)              │
│                                 │
│  • Missing fields               │
│  • Invalid format               │
│  • Password mismatch            │
└─────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────┐
│  Authentication Errors          │
│  (401 Unauthorized)             │
│                                 │
│  • Invalid credentials          │
│  • Missing token                │
│  • Expired token                │
│  • Invalid token                │
└─────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────┐
│  Authorization Errors           │
│  (403 Forbidden)                │
│                                 │
│  • Admin access required        │
│  • Insufficient permissions     │
└─────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────┐
│  Resource Errors                │
│  (404 Not Found)                │
│                                 │
│  • User not found               │
│  • Admin not found              │
└─────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────┐
│  Conflict Errors                │
│  (409 Conflict)                 │
│                                 │
│  • Email already exists         │
│  • Username already exists      │
└─────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────┐
│  Server Errors                  │
│  (500 Internal Server Error)    │
│                                 │
│  • Database errors              │
│  • Hashing errors               │
│  • Token generation errors      │
└─────────────────────────────────┘
    │
    ▼
Frontend Error Handling
    │
    ├─ Display error message
    ├─ Clear sensitive fields
    ├─ Redirect to login if 401
    └─ Log error for debugging
```

---

This architecture provides a complete, secure, and scalable authentication system for the Cyber Sentinel application.
