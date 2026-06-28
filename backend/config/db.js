const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction) {
    if (!uri) {
      console.error('Database connection process failed: MONGODB_URI environment variable is missing.');
      process.exit(1);
    }
    
    console.log('Connecting to production database...');
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000 // 10 seconds timeout for remote Atlas clusters
      });
    } catch (error) {
      console.error('Database connection process failed: Could not connect to the remote cluster.');
      console.error(error.stack || error.message || error);
      process.exit(1);
    }
    return;
  }

  // Development/Local environment logic
  try {
    if (uri) {
      try {
        console.log(`Connecting to database at ${uri}...`);
        await mongoose.connect(uri, {
          serverSelectionTimeoutMS: 2500 // Quick timeout for local check
        });
        console.log('MongoDB connected successfully.');
        return;
      } catch (devConnError) {
        console.log('Provided MongoDB URI refused connection. Falling back to In-Memory Database...');
      }
    }

    // In-memory MongoDB fallback for local development
    console.log('Initializing In-Memory MongoDB Server...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    
    await mongoose.connect(mongoUri);
    console.log('In-Memory MongoDB Server connected.');

    // Cleanup handler
    const cleanup = async () => {
      await mongoose.disconnect();
      await mongoServer.stop();
      process.exit(0);
    };
    process.on('SIGINT', cleanup);
    process.on('SIGTERM', cleanup);
  } catch (error) {
    console.error('Database connection process failed during development initialization:');
    console.error(error.stack || error.message || error);
    process.exit(1);
  }
};

module.exports = connectDB;
