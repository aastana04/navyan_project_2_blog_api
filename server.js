
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

dotenv.config();
const app = express();
const connectDB = require('./config/db.js');

connectDB();

// General rate limit: 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes in milliseconds
  max: 100,                  // Max 100 requests per window
  standardHeaders: true,     // Return rate limit info in headers
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes',
  },
});

// Strict limit for auth routes (prevent brute-force login attacks)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,  // Only 10 login attempts per 15 minutes
  message: { success: false, message: 'Too many login attempts' },
});

// Apply general limit to ALL routes
app.use('/api', limiter);

// Apply strict limit only to auth routes
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);


// Import all route files
const authRoutes    = require('./routers/authRouter.js');
const postRoutes    = require('./routers/postRouter.js');
const commentRoutes = require('./routers/commentRouter.js');
const likeRoutes    = require('./routers/likeRouter.js');

// Connect to MongoDB


// Create Express application
//const app = express();

// ── SECURITY MIDDLEWARE 
app.use(helmet());  

// CORS: allow frontend to call this API
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? 'https://yourdomain.com' : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

/*// ── RATE LIMITING 
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests, slow down!' },
});
app.use('/api', limiter);*/

// ── BODY PARSING MIDDLEWARE ───────────────────────────────────────────
app.use(express.json());                 // Parse JSON request body
app.use(express.urlencoded({ extended: true })); // Parse form data

// ── LOGGING ───────────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev')); // Logs: GET /api/posts 200 12.345ms
}

// ── HEALTH CHECK ──────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ success: true, message: ' Blog Platform API is running!', version: '1.0.0' });
});

// ── API ROUTES ────────────────────────────────────────────────────────
app.use('/api/auth',    authRoutes);
app.use('/api/posts',   postRoutes);
app.use('/api/posts/:postId/comments',   commentRoutes);  // Nested: /api/posts/:postId/comments
app.use('/api/posts/:postId/like',   likeRoutes);     // Nested: /api/posts/:postId/like

// ── 404 HANDLER (catches undefined routes) ────────────────────────────
app.use( (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ── GLOBAL ERROR HANDLER ──────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// ── START SERVER ──────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(` Server running on http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});

module.exports = app;
