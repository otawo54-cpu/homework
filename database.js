const { MongoClient } = require('mongodb');

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Set MONGODB_URI in .env before starting the server.');
  }

  const client = new MongoClient(uri);
  try {
    await client.connect();
    await client.db().command({ ping: 1 });
  } catch (error) {
    await client.close();
    throw error;
  }

  console.log('database connected successfully');
}

module.exports = { connectDatabase };
