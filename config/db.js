const mongoose = require('mongoose');
const { validateEnv } = require('./env');

/**
 * Connect to MongoDB using the validated MONGO_URI environment variable.
 */
const connectDB = async (providedUri) => {
  let mongoUri = providedUri;
  if (!mongoUri) {
    try {
      ({ mongoUri } = validateEnv());
    } catch (error) {
      console.error(error.message);
      process.exit(1);
    }
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
