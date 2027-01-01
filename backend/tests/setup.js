const fs = require('fs');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let mongoServer;

const resolveBinaryOptions = () => {
  const localBinaryDir = path.resolve(
    __dirname,
    '../node_modules/mongodb-memory-server/mongodb-binaries'
  );
  if (fs.existsSync(localBinaryDir)) {
    return {
      binary: {
        downloadDir: localBinaryDir,
        version: '7.0.24',
      },
      instance: {
        launchTimeout: 30000,
      },
    };
  }
  return {
    instance: {
      launchTimeout: 30000,
    },
  };
};

const setupTestDB = async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_jwt_secret_for_jest_suite_only';
  process.env.JWT_EXPIRES_IN = '1h';
  process.env.FRONTEND_URL = 'http://localhost:5173';

  mongoServer = await MongoMemoryServer.create(resolveBinaryOptions());
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
};

const clearTestDB = async () => {
  if (mongoose.connection.readyState !== 1) return;
  const { collections } = mongoose.connection;
  const tasks = Object.values(collections).map((collection) => collection.deleteMany({}));
  await Promise.all(tasks);
};

const teardownTestDB = async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
};

module.exports = {
  setupTestDB,
  clearTestDB,
  teardownTestDB,
};
