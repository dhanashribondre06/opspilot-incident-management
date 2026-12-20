
import mongoose from 'mongoose';

export async function connectDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing. Add it to server/.env');
  }

  await mongoose.connect(process.env.MONGODB_URI);

  console.log('MongoDB connected successfully');
  console.log('Host:', mongoose.connection.host);
  console.log('Database:', mongoose.connection.name);
}
