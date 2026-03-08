const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI;
if (!uri) {
  console.error('MONGO_URI not set in .env');
  process.exit(1);
}

function maskUri(u) {
  try {
    // mask password in URI for logging
    return u.replace(/(mongodb\+srv:\/\/[^:]+:)([^@]+)(@.*)/, (m, a, b, c) => a + '***' + c);
  } catch (e) {
    return '(could not mask)';
  }
}

(async () => {
  console.log('Using MONGO_URI:', maskUri(uri));
  const client = new MongoClient(uri);
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    const ping = await client.db().admin().ping();
    console.log('Ping result:', ping);
    await client.close();
  } catch (err) {
    console.error('Connection failed. Full error:');
    console.error(err);
    process.exitCode = 1;
  }
})();