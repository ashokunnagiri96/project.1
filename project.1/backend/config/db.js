import mongoose from 'mongoose';

const connectDB = async () => {
  const mongoUri =
    process.env.MONGO_URI?.trim() || process.env.MONGODB_URI?.trim();

  if (!mongoUri || mongoUri === 'your_mongodb_atlas_connection_string_here') {
    throw new Error(
      'MONGO_URI is missing or still set to the placeholder in backend/.env'
    );
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    throw new Error(`MongoDB connection failed: ${error.message}`);
  }
};

export default connectDB;
