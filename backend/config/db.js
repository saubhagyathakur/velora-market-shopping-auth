const mongoose = require('mongoose');

const connectDB = async (uri) => {
  const mongoUri = uri || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shopping_auth_app';
  const conn = await mongoose.connect(mongoUri);
  return conn;
};

module.exports = connectDB;
