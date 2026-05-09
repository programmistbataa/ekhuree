require('dotenv').config();

const { getDb, closeDb } = require('./db');

async function main() {
  const db = await getDb();
  await db.command({ ping: 1 });
  console.log(`Connected to MongoDB database: ${db.databaseName}`);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb().catch(() => {});
  });
