const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI environment variable is not set. Check your .env file.');
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000, // 10s timeout for initial connection
      socketTimeoutMS:          45000,
      maxPoolSize:              10,    // max 10 concurrent connections
      minPoolSize:              2,
    });

    console.log(`✅ MongoDB connected: ${conn.connection.host}`);

    mongoose.connection.on('error',        (err) => console.error('MongoDB error:', err.message));
    mongoose.connection.on('disconnected', ()    => console.warn('⚠️  MongoDB disconnected'));
    mongoose.connection.on('reconnected',  ()    => console.log('✅ MongoDB reconnected'));

  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
