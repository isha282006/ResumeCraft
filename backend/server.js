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

// Initialize app
const app = express();

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for testing/development
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' })); // support larger base64 profiles/photos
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
  console.error('Unhandled Server Error:', err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Connect to Database & Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // 1. Connect to Database (falls back to mongodb-memory-server automatically)
    await connectDB();

    // 2. Perform Auto-Seeding for Job Roles & Templates
    console.log('Seeding initial data if collections are empty...');
    
    // Mock request/response objects to run seeders
    const mockRes = {
      status: () => mockRes,
      json: (data) => console.log('Seeder response:', data.message || data)
    };
    
    await seedJobRoles({}, mockRes);
    await seedTemplates({}, mockRes);

    // 3. Start Listener
    app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server failed to start:', error.message);
    process.exit(1);
  }
};

startServer();
