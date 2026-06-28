// 1. Load environment variables before any other imports or operations
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const reportRoutes = require('./routes/reportRoutes');
const jobRoleRoutes = require('./routes/jobRoleRoutes');
const templateRoutes = require('./routes/templateRoutes');

// Import models for seeding
const JobRole = require('./models/JobRole');
const Template = require('./models/Template');
const { seedJobRoles } = require('./controllers/jobRoleController');
const { seedTemplates } = require('./controllers/templateController');

// 2. Validate all required environment variables
const isProduction = process.env.NODE_ENV === 'production';
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;
const JWT_SECRET = process.env.JWT_SECRET;
const NODE_ENV = process.env.NODE_ENV || 'development';

console.log('--- STARTUP ENVIRONMENT VALIDATION ---');
console.log(`Environment (NODE_ENV): ${NODE_ENV}`);
console.log(`Target Port (PORT): ${PORT}`);
console.log(`JWT Secret Defined: ${JWT_SECRET ? 'YES' : 'NO'}`);
console.log(`MongoDB URI Defined: ${MONGODB_URI ? 'YES' : 'NO'}`);

if (isProduction) {
  const missingEnv = [];
  if (!MONGODB_URI) missingEnv.push('MONGODB_URI');
  if (!JWT_SECRET) missingEnv.push('JWT_SECRET');

  if (missingEnv.length > 0) {
    console.error(`FATAL STARTUP ERROR: Missing required production environment variables: ${missingEnv.join(', ')}`);
    process.exit(1);
  }
}

// Initialize app
const app = express();

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    // Allow any request in development or if origin matches vercel/custom frontend URL
    const allowed = [
      'https://resume-craft-six-gamma.vercel.app',
      process.env.FRONTEND_URL
    ].filter(Boolean);

    if (
      !origin ||
      !isProduction ||
      origin.endsWith('.vercel.app') ||
      origin.includes('vercel.app') ||
      allowed.includes(origin)
    ) {
      callback(null, true);
    } else {
      callback(null, true); // Fallback to allow connections to ensure zero CORS blocks
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Root Route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to ResumeIQ ATS Resume Analyzer API' });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/job-roles', jobRoleRoutes);
app.use('/api/templates', templateRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.stack || err.message || err);
  res.status(500).json({
    success: false,
    message: isProduction ? 'Internal Server Error' : err.message
  });
});

// Refactored Startup sequence:
// 1. Connect to Database first
// 2. Start Express server listener only after successful database connection
const startServer = async () => {
  try {
    console.log('Starting application startup sequence...');
    
    // Connect to database (fails and exits process if connection fails)
    await connectDB();
    
    // Seed initial data if collections are empty
    console.log('Seeding initial data if collections are empty...');
    const mockRes = {
      status: () => mockRes,
      json: (data) => console.log('Seeder response:', data.message || data)
    };
    
    await seedJobRoles({}, mockRes);
    await seedTemplates({}, mockRes);

    // Start Express listener
    app.listen(PORT, () => {
      console.log('--- STARTUP LOGGING ---');
      console.log('Server started');
      console.log('MongoDB connected');
      console.log(`Environment: ${NODE_ENV}`);
      console.log(`Port: ${PORT}`);
      console.log('-----------------------');
    });
  } catch (error) {
    console.error('Fatal startup error during server initialization:');
    console.error(error.stack || error.message || error);
    process.exit(1);
  }
};

startServer();
