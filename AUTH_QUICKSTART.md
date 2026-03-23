# 🚀 Authentication Quick Start

## Installation & Setup

### 1. Install Dependencies (Already Done ✅)
Backend packages: `bcryptjs`, `jsonwebtoken`

### 2. Create Environment File

Create `.env` file in root directory:
```
MONGODB_URI=mongodb://localhost:27017/cyber-sentinel
PORT=5000
JWT_SECRET=cyber-sentinel-super-secret-key-2026
NODE_ENV=development
```

### 3. Start the Application

**Terminal 1 - Backend (Port 5000)**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend (Port 5173)**
```bash
npm run dev
```

Or run both together:
```bash
npm run dev:all
```

## Testing the Authentication System

### Test Flow

#### 1. Register a New User
```
URL: http://localhost:5173/register
Steps:
1. Enter Full Name: "John Doe"
2. Enter Username: "johndoe"
3. Enter Email: "john@example.com"
4. Enter Phone: "+1-555-0000"
5. Enter Password: "password123"
6. Confirm Password: "password123"
7. Click "Create Account"

Expected: Auto-login and redirect to /dashboard
```

#### 2. View User Dashboard
```
URL: http://localhost:5173/dashboard
Features:
- See "Welcome back, John Doe!"
- View incident reports count (starts at 0)
- View account type (User)
- View member since date
- Click "Edit Profile" to update details
```

#### 3. Update User Profile
```
Steps:
1. Click "Edit Profile" button
2. Update any fields (address, city, etc.)
3. Click "Save Changes"
4. See confirmation message
5. Logout and login to verify persistence
```

#### 4. Logout and Login Again
```
Steps:
1. Click "Logout" button
2. Go to http://localhost:5173/login
3. Enter email: john@example.com
4. Enter password: password123
5. Click "Sign In"

Expected: Login successful, redirect to dashboard
```

#### 5. Test Admin Login
```
URL: http://localhost:5173/admin-login
Steps:
1. Create admin in database OR use API to register
2. Enter admin email and password
3. Click "Admin Sign In"

Note: You need to manually create an admin in the database first
See "Creating Test Accounts" section below
```

## Creating Test Accounts via API

### Create User Account
```bash
curl -X POST http://localhost:5000/api/auth/user/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "test1234",
    "fullName": "Test User",
    "phoneNumber": "+1-555-0000"
  }'

Response:
{
  "message": "User registered successfully",
  "user": { ...user data },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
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

### Create Admin Account
```bash
curl -X POST http://localhost:5000/api/auth/admin/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@cybersurve.com",
    "password": "admin1234",
    "fullName": "Admin User",
    "adminLevel": "admin",
    "department": "Security"
  }'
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

## Database Verification

### Check Users Collection
```mongodb
// In MongoDB
use cyber-sentinel
db.users.find().pretty()

// Should show your registered users
```

### Check Admins Collection
```mongodb
// In MongoDB
use cyber-sentinel
db.admins.find().pretty()

// Should show your admin accounts
```

## Key Features to Test

### ✅ Authentication Features
- [x] User registration
- [x] User login with email/password
- [x] Admin login with email/password
- [x] Persistent login (localStorage)
- [x] Session recovery on page reload
- [x] Logout functionality
- [x] Protected routes (redirect if not authenticated)

### ✅ User Dashboard Features
- [x] View user details
- [x] Edit profile information
- [x] Update address and location
- [x] View incident count
- [x] View joined date
- [x] Last login timestamp

### ✅ Admin Dashboard Features
- [x] View system statistics
- [x] View all registered users
- [x] User list with details
- [x] Admin profile info
- [x] User status (active/inactive)

### ✅ Navigation Features
- [x] Navbar shows login/logout buttons
- [x] Navbar shows user name when logged in
- [x] Mobile responsive menu
- [x] Quick action buttons

## Common Issues & Solutions

### Issue: "MONGODB_URI not found"
**Solution:** Create `.env` file with `MONGODB_URI` value

### Issue: Token expired message
**Solution:** Login again - tokens expire in 30 days

### Issue: Admin can't see admin dashboard
**Solution:** Must login with admin account, not user account

### Issue: Can't register - email already exists
**Solution:** Email is already registered, use different email or login instead

### Issue: Password doesn't match
**Solution:** Ensure both password fields are identical

### Issue: Navbar not showing auth buttons
**Solution:** Ensure AuthProvider is wrapping the app in App.tsx

## Database Seeding (Optional)

Create a seed file to add test data:

**server/scripts/seedAuth.js:**
```javascript
const User = require('../models/User');
const Admin = require('../models/Admin');
const mongoose = require('mongoose');
require('dotenv').config();

const seedAuth = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Clear existing
    await User.deleteMany({});
    await Admin.deleteMany({});
    
    // Create test user
    const user = new User({
      username: 'testuser',
      email: 'test@example.com',
      password: 'test1234',
      fullName: 'Test User',
      phoneNumber: '+1-555-0000',
    });
    await user.save();
    console.log('✅ Test user created:', user.email);
    
    // Create test admin
    const admin = new Admin({
      username: 'admin',
      email: 'admin@cybersurve.com',
      password: 'admin1234',
      fullName: 'Admin User',
      adminLevel: 'admin',
      department: 'Security',
    });
    await admin.save();
    console.log('✅ Test admin created:', admin.email);
    
    mongoose.disconnect();
  } catch (error) {
    console.error('Seeding error:', error);
  }
};

seedAuth();
```

Run with: `node server/scripts/seedAuth.js`

## Next Steps

1. ✅ Complete authentication implementation
2. ⚠️ Create test accounts using registration or API
3. ⚠️ Test all login/logout flows
4. ⚠️ Verify user dashboard functionality
5. ⚠️ Verify admin dashboard functionality
6. ⚠️ Test profile updates and persistence
7. ⚠️ Test protected routes and redirects
8. ⚠️ Integrate incidents with user profiles (update counter)

## Checklist for Integration

- [ ] Link incident submission to logged-in user
- [ ] Update user's `numberOfIncidentsReported` when incident is created
- [ ] Add user ID to incident records
- [ ] Update admin dashboard with incident analytics
- [ ] Add email verification (optional)
- [ ] Add password recovery (optional)
- [ ] Add two-factor authentication (optional)

## Support Resources

- [JWT.io](https://jwt.io) - JWT token decoder/encoder
- [Bcrypt.js](https://github.com/dcodeIO/bcrypt.js) - Password hashing library
- [MongoDB Documentation](https://docs.mongodb.com) - Database help
- [React Context API](https://react.dev/reference/react/useContext) - State management

---

**Ready to go!** 🎉

Start the app and test the authentication system. Let me know if you need any adjustments!
