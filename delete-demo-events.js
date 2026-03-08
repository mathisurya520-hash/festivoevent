// Delete demo events from database
require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const { MongoClient } = require('mongodb');

const MONGO_URI = process.env.MONGO_URI;

async function deleteDemoEvents() {
    const client = new MongoClient(MONGO_URI);
    
    try {
        await client.connect();
        const uriParts = MONGO_URI.split('/');
        const dbPart = uriParts[uriParts.length - 1].split('?')[0];
        const dbName = dbPart || 'eventease';
        const db = client.db(dbName);
        const eventsCollection = db.collection('events');
        
        // Delete all events
        const result = await eventsCollection.deleteMany({});
        console.log(`✓ Deleted ${result.deletedCount} events from database`);
        
        await client.close();
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    }
}

deleteDemoEvents();




