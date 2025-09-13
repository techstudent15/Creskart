// server/config/db.js

const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

/**
 * Connects to the MongoDB database using Mongoose.
 * The MongoDB URI is fetched from environment variables for security and flexibility.
 */
const connectDB = async () => {
  try {
    // Attempt to connect to MongoDB
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,       // Use the new URL parser
      useUnifiedTopology: true,    // Use the new unified topology engine
      // useCreateIndex: true,     // Deprecated in Mongoose 6.0+
      // useFindAndModify: false,  // Deprecated in Mongoose 6.0+
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // Log any connection errors
    console.error(`Error: ${error.message}`);
    // Exit process with failure
    process.exit(1);
  }
};

module.exports = connectDB;
