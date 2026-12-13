import mongoose from 'mongoose';

export const requireDatabase = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'Database is currently unavailable. Please check your connection and try again.',
    });
  }
  next();
};
