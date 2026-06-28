const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    
    // If MONGODB_URI is provided and is a non-localhost/custom Atlas link, try connecting directly
    if (uri && !uri.includes('localhost') && !uri.includes('127.0.0.1')) {
      await mongoose.connect(uri);
      console.log('MongoDB connected successfully to remote database.');
      return;
    }

    // Try connecting to local MongoDB first
    try {
      console.log('Attempting connection to local MongoDB...');
      await mongoose.connect(uri || 'mongodb://127.0.0.1:27017/resumeiq', {
        serverSelectionTimeoutMS: 2500
      });
      console.log('MongoDB connected locally on port 27017.');
    } catch (localErr) {
      console.log('Local MongoDB not running. Initializing In-Memory MongoDB Server...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log('In-Memory MongoDB Server is running and connected at:', mongoUri);
      
      // Handle cleanup on exit
      process.on('SIGINT', async () => {
        await mongoose.disconnect();
        await mongoServer.stop();
        process.exit(0);
      });
      process.on('SIGTERM', async () => {
        await mongoose.disconnect();
        await mongoServer.stop();
        process.exit(0);
      });
    }
  } catch (error) {
    console.error('Database connection process failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
