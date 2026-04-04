const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

// Only configure Passport when the full server-side OAuth callback flow is enabled.
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    'google',
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Check if user already exists with Google ID
          let user = await User.findOne({ googleId: profile.id });

          if (user) {
            // User exists, update last login
            user.lastLogin = new Date();
            await user.save();
            return done(null, user);
          }

          // Check if user exists with email
          user = await User.findOne({ email: profile.emails?.[0]?.value });

          if (user) {
            // User exists, link Google ID
            user.googleId = profile.id;
            user.loginProvider = 'google';
            user.lastLogin = new Date();
            if (!user.profilePhoto && profile.photos?.[0]?.value) {
              user.profilePhoto = profile.photos[0].value;
            }
            await user.save();
            return done(null, user);
          }

          // Create new user
          const newUser = new User({
            googleId: profile.id,
            email: profile.emails?.[0]?.value,
            fullName: profile.displayName,
            profilePhoto: profile.photos?.[0]?.value,
            username: profile.emails?.[0]?.value?.split('@')[0] + '_' + Date.now(),
            role: 'user',
            loginProvider: 'google',
            lastLogin: new Date(),
          });

          await newUser.save();
          return done(null, newUser);
        } catch (error) {
          console.error('Google OAuth error:', error);
          return done(error, null);
        }
      }
    )
  );
} else {
  console.warn('⚠️  Google OAuth callback credentials not configured. Passport-based OAuth is disabled, but client-side Google sign-in can still work if GOOGLE_CLIENT_ID is set.');
}

// Serialize user to session
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

module.exports = passport;
