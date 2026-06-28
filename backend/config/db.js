const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('Database connection process failed: MONGODB_URI environment variable is missing.');
    process.exit(1);
  }

  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000 // 10 seconds timeout for cluster connections
    });
    console.log('MongoDB connected successfully.');
  } catch (error) {
    console.error('Database connection process failed: Could not connect to the MongoDB instance.');
    console.error(error.stack || error.message || error);
    process.exit(1);
  }
};

module.exports = connectDB;
