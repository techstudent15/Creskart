// server/server.js

const app = require('./app'); // Import the Express app configured in app.js
const dotenv = require('dotenv');

// Load environment variables from .env file FIRST
// This should be at the very top of your main server file
dotenv.config();

const PORT = process.env.PORT || 5000; // Use port from .env or default to 5000

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
