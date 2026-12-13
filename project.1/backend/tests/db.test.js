import { afterEach, expect, jest, test } from '@jest/globals';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';

const originalMongoUri = process.env.MONGO_URI;
const originalMongoDbUri = process.env.MONGODB_URI;

afterEach(() => {
  if (originalMongoUri === undefined) {
    delete process.env.MONGO_URI;
  } else {
    process.env.MONGO_URI = originalMongoUri;
  }
  if (originalMongoDbUri === undefined) {
    delete process.env.MONGODB_URI;
  } else {
    process.env.MONGODB_URI = originalMongoDbUri;
  }
  jest.restoreAllMocks();
});

test('rejects missing MongoDB configuration without exiting the process', async () => {
  delete process.env.MONGO_URI;
  delete process.env.MONGODB_URI;
  const exitSpy = jest.spyOn(process, 'exit').mockImplementation(() => {
    throw new Error('process.exit should not be called');
  });

  await expect(connectDB()).rejects.toThrow(
    'MONGO_URI is missing or still set to the placeholder in backend/.env'
  );
  expect(exitSpy).not.toHaveBeenCalled();
});

test('accepts MONGODB_URI as an environment variable alias', async () => {
  delete process.env.MONGO_URI;
  process.env.MONGODB_URI = 'mongodb://localhost:27017/taskflow';
  const connectSpy = jest.spyOn(mongoose, 'connect').mockResolvedValue(mongoose);

  await connectDB();

  expect(connectSpy).toHaveBeenCalledWith('mongodb://localhost:27017/taskflow', {
    serverSelectionTimeoutMS: 5000,
  });
});
