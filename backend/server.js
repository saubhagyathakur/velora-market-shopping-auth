require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { seedProductsIfEmpty } = require('./utils/seedProducts');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    try {
      await connectDB();
      console.log('Connected to MongoDB');
    } catch (dbErr) {
      if (process.env.NODE_ENV === 'production') {
        throw dbErr;
      }
      console.warn(`Local MongoDB unavailable (${dbErr.message}). Starting in-memory MongoDB for dev...`);
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      await connectDB(mongoServer.getUri());
      console.log('Connected to in-memory MongoDB');
    }

    await seedProductsIfEmpty();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

startServer();
