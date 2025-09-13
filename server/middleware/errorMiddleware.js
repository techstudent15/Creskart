// server/middleware/errorMiddleware.js

/**
 * @desc General error handling middleware for Express.
 * Catches errors thrown in route handlers or other middleware.
 * @param {Object} err - The error object.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function (required for error handling middleware).
 */
const errorHandler = (err, req, res, next) => {
  // Determine the status code: if a status code is already set on the response, use it, otherwise default to 500 (Internal Server Error)
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);

  // Send a JSON response with the error message and stack trace (only in development)
  res.json({
    message: err.message,
    // Stack trace is useful for debugging in development, but should not be exposed in production
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

/**
 * @desc Middleware to handle 404 Not Found errors.
 * This should be placed after all other routes.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 */
const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error); // Pass the error to the general error handler
};

module.exports = { errorHandler, notFound };
