const mongoose = require('mongoose');

/**
 * Establishes connection to MongoDB using the URI defined in the
 * environment variables. Exits the process if the connection fails,
 * since the API cannot function without a database.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
