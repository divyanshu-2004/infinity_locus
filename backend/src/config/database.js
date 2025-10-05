const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/campus_events';

  try {
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected successfully');
    global.__DB_CONNECTED__ = true;
  } catch (error) {
    console.warn('MongoDB connection warning: could not connect to', uri);
    console.warn('Backend will continue running but database functionality will be limited.');
    console.warn(error && error.message ? error.message : error);
    global.__DB_CONNECTED__ = false;
    // don't exit; let the server run so frontend can be developed. API calls will fail until DB is available.
  }
};

module.exports = connectDB;
