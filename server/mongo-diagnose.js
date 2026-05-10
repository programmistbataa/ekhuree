require('dotenv').config();

const dns = require('dns').promises;
const { MongoClient, ServerApiVersion } = require('mongodb');

const uri = process.env.MONGODB_URI;

function print(label, value) {
  console.log(`${label}: ${value}`);
}

async function main() {
  print('Node', `${process.version} / OpenSSL ${process.versions.openssl}`);

  if (!uri) {
    throw new Error('MONGODB_URI is missing from .env');
  }

  const parsed = new URL(uri);
  print('Mongo host', parsed.host);
  print('Database', parsed.pathname.replace(/^\//, '') || '(from driver default)');
  print('Has password', parsed.password ? 'yes' : 'no');

  try {
    const records = await dns.resolveSrv(`_mongodb._tcp.${parsed.host}`);
    print('SRV records', records.map((record) => `${record.name}:${record.port}`).join(', '));
  } catch (error) {
    print('SRV lookup failed', error.message);
  }

  const client = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
    serverSelectionTimeoutMS: 10000,
  });

  try {
    await client.connect();
    const db = client.db('ekhuree');
    await db.command({ ping: 1 });
    print('Mongo ping', 'ok');
  } finally {
    await client.close().catch(() => {});
  }
}

main().catch((error) => {
  print('Mongo ping failed', error.message);
  process.exitCode = 1;
});
