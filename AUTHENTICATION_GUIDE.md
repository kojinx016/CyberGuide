# 🔐 Authentication System Guide

## Overview
A complete user and admin authentication system has been implemented with persistent login, JWT tokens, and user profile management.

## Features Implemented

### 1. **User Authentication**
- User registration with email validation
- User login with persistent session
- User profile management
- Account details storage (name, phone, address, city, state, zip, country)
- Incident reporting counter
- Last login tracking

### 2. **Admin Authentication**
- Admin login with JWT tokens
- Admin-level access control
- Activity logging
- Admin management dashboard
- View all registered users
- Track admin actions

### 3. **Security Features**
- Password hashing with bcryptjs
- JWT token-based authentication (30-day expiry)
- Protected routes with role-based access
- Secure token storage in localStorage
- Session persistence across page refreshes

### 4. **Database Models**

#### User Model
```javascript
{
  _id: ObjectId,
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  fullName: String,
  phoneNumber: String,
  role: 'user' or 'admin',
  isActive: Boolean,
  lastLogin: Date,
  numberOfIncidentsReported: Number,
  accountCreatedAt: Date,
  address: String,
  city: String,
  state: String,
  zipCode: String,
  country: String,
  timestamps: true
}
```

#### Admin Model
```javascript
{
  _id: ObjectId,
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  fullName: String,
  phoneNumber: String,
  adminLevel: 'super_admin' | 'admin' | 'moderator',
  isActive: Boolean,
  lastLogin: Date,
  accountCreatedAt: Date,
  department: String,
  permissions: Array,
  activityLog: Array,
  timestamps: true
}
```

## API Endpoints

### User Routes (`/api/auth/`)

#### Register User
```
POST /api/auth/user/register
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepassword",
  "fullName": "John Doe",
  "phoneNumber": "+1-555-0000"
}

Response:
{
  "message": "User registered successfully",
  "user": { ...userdata },
  "token": "jwt_token_here"
}
```

#### Login User
```
POST /api/auth/user/login
{
  "email": "john@example.com",
  "password": "securepassword"
}

Response:
{
  "message": "Login successful",
  "user": { ...userdata },
  "token": "jwt_token_here"
}
```

#### Get User Profile
```
GET /api/auth/user/profile
Headers: Authorization: Bearer {token}

Response:
{ ...userdata }
```

#### Update User Profile
```
PUT /api/auth/user/profile
Headers: Authorization: Bearer {token}
{
  "fullName": "Jane Doe",
  "phoneNumber": "+1-555-1111",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "zipCode": "10001",
  "country": "USA"
}
```

#### Change Password
```
POST /api/auth/user/change-password
Headers: Authorization: Bearer {token}
{
  "oldPassword": "securepassword",
  "newPassword": "newsecurepassword",
  "confirmPassword": "newsecurepassword"
}
```

### Admin Routes (`/api/auth/`)

#### Admin Login
```
POST /api/auth/admin/login
{
  "email": "admin@cybersurve.com",
  "password": "adminpassword"
}

Response:
{
  "message": "Admin login successful",
  "admin": { ...admindata },
  "token": "jwt_token_here"
}
```

#### Get Admin Profile
```
GET /api/auth/admin/profile
Headers: Authorization: Bearer {token}
```

#### Get All Users (Admin Only)
```
GET /api/auth/admin/users
Headers: Authorization: Bearer {token}

Response:
[
  { ...user1 },
  { ...user2 },
  ...
]
```

## Frontend Components

### 1. **AuthContext** (`src/contexts/AuthContext.tsx`)
Global state management for authentication
- `user` - Current logged-in user
- `isAuthenticated` - Boolean check
- `isAdmin` - Boolean check
- `token` - JWT token
- `login()` - Login function
- `register()` - Register function
- `logout()` - Logout function
- `updateUserProfile()` - Update profile

### 2. **Pages**
- **`/login`** - User login page
- **`/admin-login`** - Admin login page
- **`/register`** - User registration page
- **`/dashboard`** - User dashboard (protected)
- **`/admin-dashboard`** - Admin dashboard (protected)

### 3. **Components**
- **`Navbar`** - Navigation bar with auth state
- **`ProtectedRoute`** - Route protection wrapper

## Usage

### For Users

1. **Register**
   - Go to `/register`
   - Fill in username, email, password, and full name
   - Click "Create Account"
   - Automatically logged in and redirected to dashboard

2. **Login**
   - Go to `/login`
   - Enter email and password
   - Click "Sign In"
   - Redirected to `/dashboard`

3. **Update Profile**
   - Go to `/dashboard`
   - Click "Edit Profile"
   - Update details (address, phone, etc.)
   - Click "Save Changes"

4. **Report Incident**
   - From dashboard, click "Report Incident"
   - Fill incident details
   - Submit (updates incident counter in profile)

### For Admins

1. **Login**
   - Go to `/admin-login`
   - Enter admin email and password
   - Click "Admin Sign In"
   - Redirected to `/admin-dashboard`

2. **View Dashboard**
   - See total users, incidents, high-risk incidents
   - View list of registered users
   - Monitor system activity

3. **Access User List**
   - All registered users are displayed in table
   - View user details: name, email, phone, join date, status

## Using the useAuth Hook

```tsx
import { useAuth } from '@/contexts/AuthContext';

const MyComponent = () => {
  const { user, isAuthenticated, logout, login } = useAuth();

  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  return (
    <div>
      <h1>Welcome, {user?.fullName}</h1>
      <button onClick={logout}>Logout</button>
    </div>
  );
};
```

## Authentication Flow

1. **Registration**
   - User submits form
   - Password hashed with bcryptjs
   - User stored in MongoDB
   - JWT token generated and returned
   - Token stored in localStorage
   - User redirected to dashboard

2. **Login**
   - User submits credentials
   - Password compared with hash
   - JWT token generated
   - Token and user data stored in localStorage
   - User redirected to dashboard

3. **Session Persistence**
   - On app load, AuthProvider checks localStorage
   - If token exists, user is automatically logged in
   - Protected routes check auth state

4. **Logout**
   - Token and user data removed from localStorage
   - User redirected to login page

## Testing

### Test User Credentials (to be created)
```
Email: user@test.com
Password: test1234
Username: testuser
```

### Test Admin Credentials (to be created)
```
Email: admin@cybersurve.com
Password: admin1234
```

To create test accounts, use the registration endpoints or database seeders.

## Environment Variables

Add to `.env` file:
```
MONGODB_URI=mongodb://localhost:27017/cyber-sentinel
PORT=5000
JWT_SECRET=cyber-sentinel-super-secret-key-2026
```

## Security Best Practices

1. ✅ Passwords are hashed with bcryptjs (10-salt rounds)
2. ✅ JWT tokens expire in 30 days
3. ✅ Tokens stored in localStorage (consider using httpOnly cookies for production)
4. ✅ Protected routes check authentication
5. ✅ Role-based access control for admin routes
6. ✅ Admin actions are logged
7. ⚠️ For production: Enable HTTPS, use secure cookies, add CORS restrictions

## Future Enhancements

1. Email verification for new accounts
2. Password reset functionality
3. Two-factor authentication
4. OAuth integration (Google, GitHub)
5. Session timeout
6. Refresh token mechanism
7. User roles and permissions
8. API rate limiting
9. Account lockout after failed attempts
10. Audit logging

## Troubleshooting

### Issue: "Invalid or expired token"
- Token may have expired (30-day limit)
- User needs to log in again
- Check localStorage for token

### Issue: Can't access admin dashboard as user
- Only users with admin role can access
- Non-admin users are redirected to /dashboard
- Use admin-login for admin accounts

### Issue: Password comparison fails
- Ensure password is correctly hashed
- Check database for corrupted records

## Support

For issues or questions about the authentication system, refer to:
- AuthContext implementation: `src/contexts/AuthContext.tsx`
- Auth routes: `server/routes/auth.js`
- Auth middleware: `server/middleware/authMiddleware.js`
