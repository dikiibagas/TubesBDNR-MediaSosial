require('dotenv').config();

const mongoose = require('mongoose');

const collections = [
  'users',
  'posts',
  'comments',
  'follows',
  'notifications'
];

async function initDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const db = mongoose.connection.db;

    console.log('Connected to:', db.databaseName);

    for (const collectionName of collections) {
      const exists = await db
        .listCollections({ name: collectionName })
        .hasNext();

      if (!exists) {
        await db.createCollection(collectionName);
        console.log(`Created collection: ${collectionName}`);
      } else {
        console.log(`Collection already exists: ${collectionName}`);
      }
    }

    console.log('\nAll collections initialized successfully!');

  } catch (error) {
    console.error('Initialization failed:', error);
  } finally {
    await mongoose.disconnect();
  }
}

initDatabase();