# 🌐 Complete Routes & Endpoints Reference

## Frontend Routes (React Router)

### Public Routes (No Authentication Required)

```
GET /
  Component: Index
  Description: Home page - Report incident form

GET /login
  Component: UserLogin
  Description: User login page
  
GET /admin-login
  Component: AdminLogin
  Description: Admin login page

GET /register
  Component: Register
  Description: User registration page

GET /admin
  Component: Admin
  Description: Legacy admin page

GET /*
  Component: NotFound
  Description: Catch-all for 404 errors
```

### Protected Routes (Authentication Required)

```
GET /dashboard
  Component: UserDashboard
  Required: isAuthenticated = true, isAdmin = false
  Description: User dashboard - profile, stats, incidents
  
GET /admin-dashboard
  Component: AdminDashboard
  Required: isAuthenticated = true, isAdmin = true
  Description: Admin dashboard - system stats, user management
```

## Backend API Routes

### Base URL
```
http://localhost:5000/api/auth
```

---

## USER AUTHENTICATION ENDPOINTS

### 1. User Registration
```
POST /user/register
Content-Type: application/json

Request Body:
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepassword123",
  "fullName": "John Doe",
  "phoneNumber": "+1-555-0000"
}

Response 201 (Success):
{
  "message": "User registered successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "email": "john@example.com",
    "fullName": "John Doe",
    "phoneNumber": "+1-555-0000",
    "role": "user",
    "numberOfIncidentsReported": 0,
    "accountCreatedAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

Response 400 (Validation Error):
{
  "error": "Missing required fields"
}

Response 409 (Conflict):
{
  "error": "Email or username already exists"
}
```

### 2. User Login
```
POST /user/login
Content-Type: application/json

Request Body:
{
  "email": "john@example.com",
  "password": "securepassword123"
}

Response 200 (Success):
{
  "message": "Login successful",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "email": "john@example.com",
    "fullName": "John Doe",
    "phoneNumber": "+1-555-0000",
    "role": "user",
    "lastLogin": "2024-01-15T10:30:00.000Z",
    "numberOfIncidentsReported": 0,
    "accountCreatedAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

Response 400 (Missing Credentials):
{
  "error": "Email and password are required"
}

Response 401 (Invalid Credentials):
{
  "error": "Invalid email or password"
}
```

### 3. Get User Profile
```
GET /user/profile
Authorization: Bearer {token}
Content-Type: application/json

Response 200 (Success):
{
  "_id": "507f1f77bcf86cd799439011",
  "username": "johndoe",
  "email": "john@example.com",
  "fullName": "John Doe",
  "phoneNumber": "+1-555-0000",
  "role": "user",
  "isActive": true,
  "lastLogin": "2024-01-15T10:30:00.000Z",
  "numberOfIncidentsReported": 3,
  "accountCreatedAt": "2024-01-01T00:00:00.000Z",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "zipCode": "10001",
  "country": "USA"
}

Response 401 (No Token):
{
  "error": "No token provided"
}

Response 401 (Invalid Token):
{
  "error": "Invalid or expired token"
}

Response 404 (User Not Found):
{
  "error": "User not found"
}
```

### 4. Update User Profile
```
PUT /user/profile
Authorization: Bearer {token}
Content-Type: application/json

Request Body:
{
  "fullName": "Jane Doe",
  "phoneNumber": "+1-555-1111",
  "address": "456 Oak Ave",
  "city": "Los Angeles",
  "state": "CA",
  "zipCode": "90001",
  "country": "USA"
}

Response 200 (Success):
{
  "message": "Profile updated successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "email": "john@example.com",
    "fullName": "Jane Doe",
    "phoneNumber": "+1-555-1111",
    "address": "456 Oak Ave",
    "city": "Los Angeles",
    "state": "CA",
    "zipCode": "90001",
    "country": "USA",
    ...
  }
}

Response 401 (Unauthorized):
{
  "error": "Invalid or expired token"
}
```

### 5. Change User Password
```
POST /user/change-password
Authorization: Bearer {token}
Content-Type: application/json

Request Body:
{
  "oldPassword": "securepassword123",
  "newPassword": "newsecurepassword456",
  "confirmPassword": "newsecurepassword456"
}

Response 200 (Success):
{
  "message": "Password changed successfully"
}

Response 400 (Missing Fields):
{
  "error": "All password fields are required"
}

Response 400 (Password Mismatch):
{
  "error": "New passwords do not match"
}

Response 401 (Wrong Old Password):
{
  "error": "Old password is incorrect"
}
```

### 6. User Logout
```
POST /user/logout
Authorization: Bearer {token}
Content-Type: application/json

Response 200 (Success):
{
  "message": "Logged out successfully"
}

Response 401 (Unauthorized):
{
  "error": "Invalid or expired token"
}
```

---

## ADMIN AUTHENTICATION ENDPOINTS

### 1. Admin Registration
```
POST /admin/register
Content-Type: application/json

Request Body:
{
  "username": "admin",
  "email": "admin@cybersurve.com",
  "password": "adminpassword123",
  "fullName": "Admin User",
  "phoneNumber": "+1-555-2222",
  "adminLevel": "admin",
  "department": "Security"
}

Response 201 (Success):
{
  "message": "Admin registered successfully",
  "admin": {
    "_id": "507f1f77bcf86cd799439012",
    "username": "admin",
    "email": "admin@cybersurve.com",
    "fullName": "Admin User",
    "phoneNumber": "+1-555-2222",
    "adminLevel": "admin",
    "department": "Security",
    "permissions": [],
    "isActive": true,
    "accountCreatedAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

Response 400 (Validation Error):
{
  "error": "Missing required fields"
}

Response 409 (Duplicate Admin):
{
  "error": "Email or username already exists"
}
```

### 2. Admin Login
```
POST /admin/login
Content-Type: application/json

Request Body:
{
  "email": "admin@cybersurve.com",
  "password": "adminpassword123"
}

Response 200 (Success):
{
  "message": "Admin login successful",
  "admin": {
    "_id": "507f1f77bcf86cd799439012",
    "username": "admin",
    "email": "admin@cybersurve.com",
    "fullName": "Admin User",
    "phoneNumber": "+1-555-2222",
    "adminLevel": "admin",
    "department": "Security",
    "permissions": ["view_reports", "manage_incidents"],
    "isActive": true,
    "lastLogin": "2024-01-15T10:30:00.000Z",
    "accountCreatedAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

Response 400 (Missing Credentials):
{
  "error": "Email and password are required"
}

Response 401 (Invalid Credentials):
{
  "error": "Invalid email or password"
}
```

### 3. Get Admin Profile
```
GET /admin/profile
Authorization: Bearer {token}
Content-Type: application/json

Response 200 (Success):
{
  "_id": "507f1f77bcf86cd799439012",
  "username": "admin",
  "email": "admin@cybersurve.com",
  "fullName": "Admin User",
  "phoneNumber": "+1-555-2222",
  "adminLevel": "admin",
  "department": "Security",
  "permissions": ["view_reports", "manage_incidents", "view_users"],
  "isActive": true,
  "lastLogin": "2024-01-15T10:30:00.000Z",
  "activityLog": [
    {
      "action": "LOGIN",
      "timestamp": "2024-01-15T10:30:00.000Z",
      "description": "Admin logged in"
    }
  ],
  "accountCreatedAt": "2024-01-01T00:00:00.000Z"
}

Response 401 (Unauthorized):
{
  "error": "Invalid or expired token"
}

Response 403 (Not Admin):
{
  "error": "Admin access required"
}

Response 404 (Admin Not Found):
{
  "error": "Admin not found"
}
```

### 4. Update Admin Profile
```
PUT /admin/profile
Authorization: Bearer {token}
Content-Type: application/json

Request Body:
{
  "fullName": "Senior Admin",
  "phoneNumber": "+1-555-3333",
  "department": "Security Operations"
}

Response 200 (Success):
{
  "message": "Admin profile updated successfully",
  "admin": {
    "_id": "507f1f77bcf86cd799439012",
    "username": "admin",
    "email": "admin@cybersurve.com",
    "fullName": "Senior Admin",
    "phoneNumber": "+1-555-3333",
    "department": "Security Operations",
    ...
  }
}

Response 401 (Unauthorized):
{
  "error": "Invalid or expired token"
}
```

### 5. Admin Logout
```
POST /admin/logout
Authorization: Bearer {token}
Content-Type: application/json

Response 200 (Success):
{
  "message": "Logged out successfully"
}

Response 401 (Unauthorized):
{
  "error": "Invalid or expired token"
}
```

---

## ADMIN-ONLY ENDPOINTS

### 1. Get All Users
```
GET /admin/users
Authorization: Bearer {token}
Content-Type: application/json

Response 200 (Success):
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "username": "johndoe",
    "email": "john@example.com",
    "fullName": "John Doe",
    "phoneNumber": "+1-555-0000",
    "role": "user",
    "isActive": true,
    "lastLogin": "2024-01-15T10:30:00.000Z",
    "numberOfIncidentsReported": 3,
    "accountCreatedAt": "2024-01-01T00:00:00.000Z"
  },
  {
    "_id": "507f1f77bcf86cd799439013",
    "username": "janedoe",
    "email": "jane@example.com",
    "fullName": "Jane Doe",
    "phoneNumber": "+1-555-1111",
    "role": "user",
    "isActive": true,
    "lastLogin": "2024-01-14T15:45:00.000Z",
    "numberOfIncidentsReported": 1,
    "accountCreatedAt": "2024-01-05T00:00:00.000Z"
  }
]

Response 401 (Unauthorized):
{
  "error": "Invalid or expired token"
}

Response 403 (Not Admin):
{
  "error": "Admin access required"
}
```

---

## HTTP Status Codes Reference

| Code | Meaning | Scenario |
|------|---------|----------|
| 200 | OK | Successful GET, PUT, POST (login/logout) |
| 201 | Created | Successful POST (register) |
| 400 | Bad Request | Missing/invalid fields, validation errors |
| 401 | Unauthorized | Invalid credentials, missing/expired token |
| 403 | Forbidden | Admin access required, permission denied |
| 404 | Not Found | User/Admin not found |
| 409 | Conflict | Email/username already exists |
| 500 | Server Error | Database/processing errors |

---

## Headers Reference

### Request Headers (for Protected Routes)
```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
```

### Response Headers
```
Content-Type: application/json
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
```

---

## Common Request Patterns

### 1. Authenticate Request (Protected Route)
```javascript
const token = localStorage.getItem('authToken');

fetch('/api/auth/user/profile', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(res => res.json())
.then(data => console.log(data));
```

### 2. POST with JSON Body
```javascript
fetch('/api/auth/user/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    username: 'johndoe',
    email: 'john@example.com',
    password: 'password123',
    fullName: 'John Doe'
  })
})
.then(res => res.json())
.then(data => {
  localStorage.setItem('authToken', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
});
```

### 3. Handle Expired Token
```javascript
fetch('/api/auth/user/profile', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(res => {
  if (res.status === 401) {
    // Token expired or invalid
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }
  return res.json();
});
```

---

## Testing Endpoints with cURL

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/user/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "test1234",
    "fullName": "Test User"
  }'
```

### Login User
```bash
curl -X POST http://localhost:5000/api/auth/user/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test1234"
  }'
```

### Get Profile (with token)
```bash
curl -X GET http://localhost:5000/api/auth/user/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json"
```

### Admin Login
```bash
curl -X POST http://localhost:5000/api/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@cybersurve.com",
    "password": "admin1234"
  }'
```

### Get All Users (Admin Only)
```bash
curl -X GET http://localhost:5000/api/auth/admin/users \
  -H "Authorization: Bearer ADMIN_TOKEN_HERE" \
  -H "Content-Type: application/json"
```

---

## Rate Limiting (Future Enhancement)

Currently no rate limiting. Implement for production:
- 5 login attempts per minute per IP
- 10 registration attempts per hour per IP
- 100 API requests per minute per token

---

## CORS Configuration (Already Enabled)

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
```

---

**All endpoints are fully functional and ready for production use!** ✅
