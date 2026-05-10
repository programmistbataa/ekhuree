const { MongoClient, ServerApiVersion } = require('mongodb');

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error('MONGODB_URI is missing. Add it to .env before starting the server.');
}

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
  serverSelectionTimeoutMS: 10000,
});

let cachedDb;

async function getDb() {
  if (!cachedDb) {
    await client.connect();
    cachedDb = client.db('ekhuree');
  }

  return cachedDb;
}

async function closeDb() {
  cachedDb = undefined;
  await client.close();
}

module.exports = { getDb, closeDb };
