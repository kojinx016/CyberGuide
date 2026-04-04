# Google OAuth Quick Reference

## Installation

```bash
# Backend
cd server
npm install

# Frontend
npm install
```

## Configuration

### Backend .env
```env
GOOGLE_CLIENT_ID=YOUR_CLIENT_ID
GOOGLE_CLIENT_SECRET=YOUR_CLIENT_SECRET
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
SESSION_SECRET=your-secret-key
```

### Frontend .env.local
```env
VITE_GOOGLE_CLIENT_ID=YOUR_CLIENT_ID
```

## API Endpoints

### Google Login
```
POST /api/auth/google/login
Content-Type: application/json

{
  "googleId": "google-user-id",
  "email": "user@gmail.com",
  "fullName": "User Name",
  "profilePhoto": "https://..."
}

Response:
{
  "message": "Google login successful",
  "user": { ... },
  "token": "eyJhbGc..."
}
```

### Check Email Exists
```
POST /api/auth/check-email
Content-Type: application/json

{
  "email": "test@gmail.com"
}

Response:
{
  "exists": true
}
```

## Frontend Usage

### Using the Google Login Button
```tsx
import GoogleLoginButton from '@/components/GoogleLoginButton';

<GoogleLoginButton onError={(error) => console.error(error)} />
```

### Using Auth Context
```tsx
import { useAuth } from '@/contexts/AuthContext';

const { loginWithGoogle } = useAuth();

const handleGoogleLogin = async () => {
  try {
    await loginWithGoogle(googleId, email, name, picture);
    // User is logged in and stored in context
  } catch (error) {
    console.error('Login failed:', error);
  }
};
```

### Checking Auth Status
```tsx
const { user, isAuthenticated, token } = useAuth();

if (isAuthenticated) {
  console.log('User:', user.email);
} else {
  console.log('Not authenticated');
}
```

## Common Tasks

### Create a Protected Route
```tsx
import ProtectedRoute from '@/components/ProtectedRoute';

<Route 
  path="/dashboard"
  element={
    <ProtectedRoute>
      <UserDashboard />
    </ProtectedRoute>
  }
/>
```

### Get Current User
```tsx
import { useAuth } from '@/contexts/AuthContext';

const MyComponent = () => {
  const { user } = useAuth();
  
  return <div>Welcome, {user?.fullName}!</div>;
};
```

### Logout User
```tsx
const { logout } = useAuth();

const handleLogout = () => {
  logout();
  navigate('/login');
};
```

### Update User Profile
```tsx
const { updateUserProfile } = useAuth();

const updateProfile = async (data) => {
  try {
    await updateUserProfile({
      fullName: 'New Name',
      phoneNumber: '+1-555-0000',
      city: 'New York'
    });
    console.log('Profile updated');
  } catch (error) {
    console.error('Update failed:', error);
  }
};
```

## Debugging Tips

### Check if Google Client ID is set
```javascript
console.log(import.meta.env.VITE_GOOGLE_CLIENT_ID);
```

### Check JWT Token
```javascript
const token = localStorage.getItem('authToken');
console.log(token);
```

### Check User Data
```javascript
const user = JSON.parse(localStorage.getItem('user'));
console.log(user);
```

### Backend Health Check
```bash
curl http://localhost:5000/api/health
```

### Test Google Login Endpoint
```bash
curl -X POST http://localhost:5000/api/auth/google/login \
  -H "Content-Type: application/json" \
  -d '{
    "googleId": "test-id",
    "email": "test@gmail.com",
    "fullName": "Test User",
    "profilePhoto": "https://..."
  }'
```

## Environment Setup Checklist

- [ ] Created Google Cloud Project
- [ ] Enabled Google+ API
- [ ] Created OAuth 2.0 Web credentials
- [ ] Added authorized JavaScript origins
- [ ] Added authorized redirect URIs
- [ ] Created `.env` file in server directory
- [ ] Created `.env.local` file in root directory
- [ ] Added GOOGLE_CLIENT_ID to both files
- [ ] Added GOOGLE_CLIENT_SECRET to server/.env
- [ ] Ran `npm install` in both directories
- [ ] Database is running locally
- [ ] Started backend: `cd server && npm run dev`
- [ ] Started frontend: `npm run dev`
- [ ] Tested Google login at http://localhost:5173/login

## Deployment Notes

When deploying to production:

1. Update `GOOGLE_CALLBACK_URL` to your production domain
2. Update Google Cloud Console redirect URIs to production domain
3. Add production domain to authorized JavaScript origins
4. Set all environment variables on your hosting platform
5. Ensure MongoDB connection string works in production
6. Use strong, random SESSION_SECRET and JWT_SECRET
7. Set NODE_ENV=production

Example production .env:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/cyber-sentinel
GOOGLE_CLIENT_ID=your-production-client-id
GOOGLE_CLIENT_SECRET=your-production-client-secret
GOOGLE_CALLBACK_URL=https://yourdomain.com/api/auth/google/callback
SESSION_SECRET=long-random-string
JWT_SECRET=another-long-random-string
NODE_ENV=production
```

## Support

For detailed setup: See [GOOGLE_OAUTH_SETUP.md](GOOGLE_OAUTH_SETUP.md)
For implementation details: See [GOOGLE_OAUTH_IMPLEMENTATION.md](GOOGLE_OAUTH_IMPLEMENTATION.md)
For architecture: See [AUTH_ARCHITECTURE.md](AUTH_ARCHITECTURE.md)
