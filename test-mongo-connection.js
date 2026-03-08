// Test MongoDB Connection
require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const { MongoClient } = require('mongodb');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventease';

console.log('Testing MongoDB connection...');
console.log('URI:', MONGO_URI ? MONGO_URI.replace(/:[^:@]+@/, ':****@') : 'NOT SET');
console.log('');

const client = new MongoClient(MONGO_URI, {
    serverSelectionTimeoutMS: 5000,
});

client.connect()
    .then(async () => {
        console.log('✓ MongoDB connection successful!');
        // Extract database name from URI (after the last / and before ?)
        const uriParts = MONGO_URI.split('/');
        const dbPart = uriParts[uriParts.length - 1].split('?')[0];
        const dbName = dbPart || 'eventease';
        const db = client.db(dbName);
        
        // Check collections
        const collections = await db.listCollections().toArray();
        console.log('✓ Database:', dbName);
        console.log('✓ Collections found:', collections.map(c => c.name).join(', ') || 'none');
        
        // Check document counts
        const usersCount = await db.collection('users').countDocuments();
        const eventsCount = await db.collection('events').countDocuments();
        const vendorsCount = await db.collection('vendors').countDocuments();
        
        console.log('');
        console.log('Document counts:');
        console.log('  - Users:', usersCount);
        console.log('  - Events:', eventsCount);
        console.log('  - Vendors:', vendorsCount);
        
        await client.close();
        process.exit(0);
    })
    .catch(err => {
        console.log('✗ MongoDB connection failed!');
        console.log('Error:', err.message);
        console.log('');
        console.log('The server will use fallback file-based storage.');
        console.log('To fix:');
        console.log('  1. Check your .env file has MONGO_URI set');
        console.log('  2. Verify MongoDB Atlas connection string is correct');
        console.log('  3. Check network/firewall settings');
        process.exit(1);
    });

