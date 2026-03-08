// Server with MongoDB integration
const http = require('http');
const fs = require('fs');
const path = require('path');
const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config({ path: path.join(__dirname, '.env') }); // Load .env file

const PORT = process.env.PORT || 3000;
// MongoDB connection string - update .env file with your connection details
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventease';

let db = null;
let mongoClient = null; // Store the MongoDB client to prevent connection issues
let usersCollection = null;
let eventsCollection = null;
let vendorsCollection = null;
let bookingsCollection = null;
let invitationsCollection = null;
let feedbackCollection = null;
let todosCollection = null;
let useMongoDb = false; // Flag to track if MongoDB is available
let users = []; // Fallback in-memory storage
let vendors = []; // Fallback in-memory storage for vendors
let events = [
    {
        _id: '1',
        name: 'Summer Wedding',
        date: '2025-12-15',
        location: 'Crystal Garden',
        description: 'Beautiful summer wedding with outdoor reception',
        userId: 'demo',
        rsvps: []
    },
    {
        _id: '2',
        name: 'Tech Conference',
        date: '2025-11-20',
        location: 'Digital Hub',
        description: 'Annual technology conference with keynote speakers',
        userId: 'demo',
        rsvps: []
    },
    {
        _id: '3',
        name: 'Birthday Party',
        date: '2025-11-01',
        location: 'Fun Zone',
        description: 'Kids birthday party with games and entertainment',
        userId: 'demo',
        rsvps: []
    }
];

// Connect to MongoDB
async function connectDB() {
    try {
        console.log('Attempting to connect to MongoDB...');
        console.log('MongoDB URI:', MONGO_URI.replace(/:[^:@]+@/, ':****@')); // Hide password in logs
        mongoClient = new MongoClient(MONGO_URI, {
            serverSelectionTimeoutMS: 5000, // Timeout after 5 seconds
        });
        await mongoClient.connect();
        // Extract database name from URI (after the last / and before ?)
        const uriParts = MONGO_URI.split('/');
        const dbPart = uriParts[uriParts.length - 1].split('?')[0];
        const dbName = dbPart || 'eventease';
        db = mongoClient.db(dbName);
        usersCollection = db.collection('users');
        eventsCollection = db.collection('events');
        vendorsCollection = db.collection('vendors');
        bookingsCollection = db.collection('bookings');
        invitationsCollection = db.collection('invitations');
        feedbackCollection = db.collection('feedback');
        todosCollection = db.collection('todos');
        
        // Create indexes
        await usersCollection.createIndex({ email: 1 }, { unique: true });
        await vendorsCollection.createIndex({ category: 1 });
        
        // Seed demo data if no events exist
        const eventCount = await eventsCollection.countDocuments();
        if (eventCount === 0) {
            const demoEvents = [
                {
                    name: 'Summer Wedding',
                    date: '2025-12-15',
                    location: 'Crystal Garden',
                    description: 'Beautiful summer wedding with outdoor reception',
                    userId: 'demo',
                    rsvps: []
                },
                {
                    name: 'Tech Conference',
                    date: '2025-11-20',
                    location: 'Digital Hub',
                    description: 'Annual technology conference with keynote speakers',
                    userId: 'demo',
                    rsvps: []
                },
                {
                    name: 'Birthday Party',
                    date: '2025-11-01',
                    location: 'Fun Zone',
                    description: 'Kids birthday party with games and entertainment',
                    userId: 'demo',
                    rsvps: []
                }
            ];
            await eventsCollection.insertMany(demoEvents);
            console.log('✓ Demo events created');
        }

        // Seed vendors if none exist
        const vendorCount = await vendorsCollection.countDocuments();
        if (vendorCount === 0) {
            const demoVendors = [
                {
                    id: 1,
                    name: 'Elegant Decor',
                    category: 'Decorations',
                    rating: 4.5,
                    reviews: 120,
                    image: 'https://images.unsplash.com/photo-1560493676-04071c5f467b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
                    about: 'We specialize in creating stunning event decorations that leave lasting impressions. With over 10 years of experience, our team brings creativity and professionalism to every event.',
                    services: ['Complete venue decoration', 'Floral arrangements', 'Lighting setup', 'Theme-based decorations', 'Table settings', 'Backdrop design'],
                    packages: [
                        { name: 'Basic Package', price: 1200, description: 'Perfect for small gatherings', features: ['Basic venue decoration', 'Simple floral arrangements', 'Standard lighting'] },
                        { name: 'Premium Package', price: 2500, description: 'Ideal for weddings and large events', features: ['Complete venue decoration', 'Premium floral arrangements', 'Advanced lighting setup', 'Custom backdrop'] }
                    ],
                    startingPrice: 1200
                },
                {
                    id: 2,
                    name: 'Tasty Catering',
                    category: 'Catering',
                    rating: 4.9,
                    reviews: 95,
                    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
                    about: 'Multi-cuisine catering services for all types of events. Our experienced chefs prepare delicious meals tailored to your preferences.',
                    services: ['Indian cuisine', 'Italian cuisine', 'Chinese cuisine', 'Mexican cuisine', 'Desserts', 'Beverages'],
                    packages: [
                        { name: 'Standard Menu', price: 25, description: 'Per plate pricing', features: ['Main course', 'Side dishes', 'Beverage'] },
                        { name: 'Premium Menu', price: 40, description: 'Per plate pricing', features: ['Appetizers', 'Main course', 'Desserts', 'Beverages'] }
                    ],
                    startingPrice: 25
                },
                {
                    id: 3,
                    name: 'Melody Band',
                    category: 'Entertainment',
                    rating: 4.2,
                    reviews: 78,
                    image: 'https://images.unsplash.com/photo-1519677100203-a0e668c92439?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
                    about: 'Live music for all occasions. Our talented musicians perform a wide range of genres to match your event theme.',
                    services: ['Live band performance', 'DJ services', 'Acoustic performances', 'Classical music', 'Bollywood music', 'International hits'],
                    packages: [
                        { name: 'Basic Package', price: 800, description: '2 hours performance', features: ['2 musicians', '20 songs'] },
                        { name: 'Premium Package', price: 1500, description: '4 hours performance', features: ['Full band', '50+ songs', 'Sound setup'] }
                    ],
                    startingPrice: 800
                }
            ];
            await vendorsCollection.insertMany(demoVendors);
            console.log('✓ Demo vendors created');
        }
        
        console.log('✓ Connected to MongoDB successfully!');
        console.log('✓ Database: eventease');
        console.log('✓ Collections: users, events, vendors');
        useMongoDb = true;
    } catch (err) {
        console.warn('⚠ MongoDB connection failed:', err.message);
        console.log('→ Error details:', err.name);
        console.log('→ Error code:', err.code || 'N/A');
        if (err.stack) {
            console.log('→ Stack trace:', err.stack.split('\n')[0]);
        }
        console.log('→ Falling back to file-based storage...');
        console.log('→ Note: Data will be stored in memory and lost on server restart');
        useMongoDb = false;
        
        // Clean up client if it was partially created
        if (mongoClient) {
            try {
                await mongoClient.close();
            } catch (closeErr) {
                // Ignore close errors
            }
            mongoClient = null;
        }
        
        // Load from JSON files if they exist
        if (fs.existsSync(path.join(__dirname, 'data', 'users.json'))) {
            users = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'users.json')));
        }
        if (fs.existsSync(path.join(__dirname, 'data', 'events.json'))) {
            events = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'events.json')));
        }
        // Initialize fallback vendors
        vendors = [
            {
                _id: '1',
                id: 1,
                name: 'Elegant Decor',
                category: 'Decorations',
                rating: 4.5,
                reviews: 120,
                image: 'https://images.unsplash.com/photo-1560493676-04071c5f467b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
                about: 'We specialize in creating stunning event decorations that leave lasting impressions. With over 10 years of experience, our team brings creativity and professionalism to every event.',
                services: ['Complete venue decoration', 'Floral arrangements', 'Lighting setup', 'Theme-based decorations', 'Table settings', 'Backdrop design'],
                packages: [
                    { name: 'Basic Package', price: 1200, description: 'Perfect for small gatherings', features: ['Basic venue decoration', 'Simple floral arrangements', 'Standard lighting'] },
                    { name: 'Premium Package', price: 2500, description: 'Ideal for weddings and large events', features: ['Complete venue decoration', 'Premium floral arrangements', 'Advanced lighting setup', 'Custom backdrop'] }
                ],
                startingPrice: 1200
            },
            {
                _id: '2',
                id: 2,
                name: 'Tasty Catering',
                category: 'Catering',
                rating: 4.9,
                reviews: 95,
                image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
                about: 'Multi-cuisine catering services for all types of events. Our experienced chefs prepare delicious meals tailored to your preferences.',
                services: ['Indian cuisine', 'Italian cuisine', 'Chinese cuisine', 'Mexican cuisine', 'Desserts', 'Beverages'],
                packages: [
                    { name: 'Standard Menu', price: 25, description: 'Per plate pricing', features: ['Main course', 'Side dishes', 'Beverage'] },
                    { name: 'Premium Menu', price: 40, description: 'Per plate pricing', features: ['Appetizers', 'Main course', 'Desserts', 'Beverages'] }
                ],
                startingPrice: 25
            },
            {
                _id: '3',
                id: 3,
                name: 'Melody Band',
                category: 'Entertainment',
                rating: 4.2,
                reviews: 78,
                image: 'https://images.unsplash.com/photo-1519677100203-a0e668c92439?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
                about: 'Live music for all occasions. Our talented musicians perform a wide range of genres to match your event theme.',
                services: ['Live band performance', 'DJ services', 'Acoustic performances', 'Classical music', 'Bollywood music', 'International hits'],
                packages: [
                    { name: 'Basic Package', price: 800, description: '2 hours performance', features: ['2 musicians', '20 songs'] },
                    { name: 'Premium Package', price: 1500, description: '4 hours performance', features: ['Full band', '50+ songs', 'Sound setup'] }
                ],
                startingPrice: 800
            }
        ];
        console.log('✓ Using file-based storage (data/users.json, data/events.json)');
    }
}

// Save data to JSON files for fallback storage
function saveData() {
    if (!useMongoDb) {
        try {
            const dataDir = path.join(__dirname, 'data');
            if (!fs.existsSync(dataDir)) {
                fs.mkdirSync(dataDir, { recursive: true });
            }
            fs.writeFileSync(path.join(dataDir, 'users.json'), JSON.stringify(users, null, 2));
            fs.writeFileSync(path.join(dataDir, 'events.json'), JSON.stringify(events, null, 2));
        } catch (err) {
            console.warn('⚠ Could not save data to file:', err.message);
        }
    }
}

function sendJSON(res, status, payload) {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify(payload));
}

function serveStatic(req, res) {
    const rootDir = __dirname;
    let filePath = req.url === '/' ? path.join(rootDir, 'index.html') : path.join(rootDir, decodeURIComponent(req.url.split('?')[0]));

    // Prevent directory traversal
    if (!filePath.startsWith(rootDir)) {
        sendJSON(res, 403, { message: 'Forbidden' });
        return;
    }

        fs.readFile(filePath, (err, data) => {
        if (err) {
            // try to serve index.html for SPA routes
            fs.readFile(path.join(rootDir, 'index.html'), (err2, data2) => {
                if (err2) {
                    sendJSON(res, 404, { message: 'Not found' });
                } else {
                    res.writeHead(200, { 'Content-Type': 'text/html' });
                    res.end(data2);
                }
            });
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const map = {
            '.html': 'text/html',
            '.js': 'application/javascript',
            '.css': 'text/css',
            '.json': 'application/json',
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.svg': 'image/svg+xml'
        };
        res.writeHead(200, { 'Content-Type': map[ext] || 'application/octet-stream' });
        res.end(data);
    });
}

const server = http.createServer(async (req, res) => {
    // CORS preflight
    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        });
        res.end();
        return;
    }

    // Auth routes
    if (req.url === '/api/register' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { email, password, name } = JSON.parse(body);
                if (!email || !password) return sendJSON(res, 400, { message: 'Email and password required' });
                
                if (useMongoDb) {
                    const existing = await usersCollection.findOne({ email });
                    if (existing) return sendJSON(res, 400, { message: 'User already exists' });
                    
                    const user = { 
                        email, 
                        password, 
                        name: name || email.split('@')[0],
                        createdAt: new Date()
                    };
                    const result = await usersCollection.insertOne(user);
                    return sendJSON(res, 201, { 
                        message: 'User registered', 
                        userId: result.insertedId.toString(), 
                        name: user.name 
                    });
                } else {
                    // Fallback mode
                    const existing = users.find(u => u.email === email);
                    if (existing) return sendJSON(res, 400, { message: 'User already exists' });
                    
                    const user = {
                        _id: Date.now().toString(),
                        email,
                        password,
                        name: name || email.split('@')[0],
                        createdAt: new Date()
                    };
                    users.push(user);
                    saveData();
                    return sendJSON(res, 201, {
                        message: 'User registered',
                        userId: user._id,
                        name: user.name
                    });
                }
            } catch (err) {
                console.error('Register error:', err);
                return sendJSON(res, 400, { message: err.message || 'Invalid JSON' });
            }
        });
        return;
    }

    if (req.url === '/api/login' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { email, password } = JSON.parse(body);
                
                if (useMongoDb) {
                    const user = await usersCollection.findOne({ email, password });
                    if (!user) return sendJSON(res, 401, { message: 'Invalid credentials' });
                    return sendJSON(res, 200, { 
                        message: 'Login successful', 
                        userId: user._id.toString(), 
                        name: user.name, 
                        email: user.email 
                    });
                } else {
                    // Fallback mode
                    const user = users.find(u => u.email === email && u.password === password);
                    if (!user) return sendJSON(res, 401, { message: 'Invalid credentials' });
                    return sendJSON(res, 200, {
                        message: 'Login successful',
                        userId: user._id,
                        name: user.name,
                        email: user.email
                    });
                }
            } catch (err) {
                console.error('Login error:', err);
                return sendJSON(res, 400, { message: err.message || 'Invalid JSON' });
            }
        });
        return;
    }

    // Vendors API
    if (req.url.startsWith('/api/vendors')) {
        // GET /api/vendors - get all vendors
        if (req.method === 'GET' && req.url === '/api/vendors') {
            try {
                if (useMongoDb) {
                    const vendorsList = await vendorsCollection.find({}).toArray();
                    return sendJSON(res, 200, vendorsList);
                } else {
                    return sendJSON(res, 200, vendors);
                }
            } catch (err) {
                return sendJSON(res, 500, { message: 'Database error' });
            }
        }

        // GET /api/vendors/search - search vendors with filters
        if (req.method === 'GET' && req.url.startsWith('/api/vendors/search')) {
            try {
                const url = new URL(req.url, `http://${req.headers.host}`);
                const category = url.searchParams.get('category');
                const minRating = url.searchParams.get('minRating');
                
                if (useMongoDb) {
                    let query = {};
                    if (category) query.category = category;
                    if (minRating) query.rating = { $gte: parseFloat(minRating) };
                    const vendorsList = await vendorsCollection.find(query).toArray();
                    return sendJSON(res, 200, vendorsList);
                } else {
                    let filtered = vendors;
                    if (category) filtered = filtered.filter(v => v.category === category);
                    if (minRating) filtered = filtered.filter(v => v.rating >= parseFloat(minRating));
                    return sendJSON(res, 200, filtered);
                }
            } catch (err) {
                return sendJSON(res, 500, { message: 'Database error' });
            }
        }

        // GET /api/vendors/:id - get single vendor
        const vendorGetMatch = req.url.match(/^\/api\/vendors\/(\w+)$/);
        if (req.method === 'GET' && vendorGetMatch) {
            const id = vendorGetMatch[1];
            try {
                if (useMongoDb) {
                    // Try ObjectId first, then numeric id
                    let vendor;
                    try {
                        vendor = await vendorsCollection.findOne({ _id: new ObjectId(id) });
                    } catch (e) {
                        vendor = await vendorsCollection.findOne({ id: parseInt(id) });
                    }
                    if (!vendor) return sendJSON(res, 404, { message: 'Vendor not found' });
                    return sendJSON(res, 200, vendor);
                } else {
                    const vendor = vendors.find(v => v.id === parseInt(id) || v._id === id);
                    if (!vendor) return sendJSON(res, 404, { message: 'Vendor not found' });
                    return sendJSON(res, 200, vendor);
                }
            } catch (err) {
                return sendJSON(res, 400, { message: 'Invalid ID' });
            }
        }
    }

    // Events API - update to use /api/ prefix
    if (req.url.startsWith('/api/events')) {
        if (req.method === 'GET' && req.url === '/api/events') {
            try {
                if (useMongoDb) {
                    if (!eventsCollection) {
                        console.error('Events collection not initialized');
                        return sendJSON(res, 500, { message: 'Database not initialized' });
                    }
                    const eventsList = await eventsCollection.find({}).toArray();
                    return sendJSON(res, 200, eventsList);
                } else {
                    return sendJSON(res, 200, events);
                }
            } catch (err) {
                console.error('Error fetching events:', err);
                return sendJSON(res, 500, { message: 'Database error: ' + err.message });
            }
        }

        if (req.method === 'POST' && req.url === '/api/events') {
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', async () => {
                try {
                    // Check if body is empty
                    if (!body || body.trim() === '') {
                        console.error('Empty request body');
                        return sendJSON(res, 400, { message: 'Request body is empty' });
                    }
                    
                    let ev;
                    try {
                        ev = JSON.parse(body);
                    } catch (parseErr) {
                        console.error('JSON parse error:', parseErr);
                        console.error('Body received:', body);
                        return sendJSON(res, 400, { message: 'Invalid JSON: ' + parseErr.message });
                    }
                    
                    // Validate required fields
                    if (!ev.name || !ev.date || !ev.location) {
                        return sendJSON(res, 400, { message: 'Missing required fields: name, date, location' });
                    }
                    
                    ev.rsvps = ev.rsvps || [];
                    ev.createdAt = new Date();
                    
                    if (useMongoDb) {
                        if (!eventsCollection) {
                            console.error('Events collection not initialized');
                            return sendJSON(res, 500, { message: 'Database not initialized' });
                        }
                        const result = await eventsCollection.insertOne(ev);
                        const insertedEvent = { ...ev, _id: result.insertedId.toString() };
                        return sendJSON(res, 201, insertedEvent);
                    } else {
                        ev._id = Date.now().toString();
                        events.push(ev);
                        saveData();
                        return sendJSON(res, 201, ev);
                    }
                } catch (err) {
                    console.error('Error creating event:', err);
                    return sendJSON(res, 500, { message: 'Error creating event: ' + err.message });
                }
            });
            return;
        }

        // POST /api/events/:id/rsvps  -> add RSVP
        const rsvpPostMatch = req.url.match(/^\/api\/events\/([^\/]+)\/rsvps$/);
        if (req.method === 'POST' && rsvpPostMatch) {
            const id = decodeURIComponent(rsvpPostMatch[1]);
            console.log('RSVP POST request for event ID:', id);
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', async () => {
                try {
                    if (!body || body.trim() === '') {
                        return sendJSON(res, 400, { message: 'Request body is empty' });
                    }
                    
                    let rsvpData;
                    try {
                        rsvpData = JSON.parse(body);
                    } catch (parseErr) {
                        console.error('JSON parse error:', parseErr, 'Body:', body);
                        return sendJSON(res, 400, { message: 'Invalid JSON: ' + parseErr.message });
                    }
                    
                    const { name, email, status } = rsvpData;
                    
                    if (!name || !status) {
                        return sendJSON(res, 400, { message: 'Name and status are required' });
                    }
                    const rsvp = { 
                        id: (Date.now()+Math.floor(Math.random()*1000)).toString(), 
                        name: name || 'Guest', 
                        email: email || '', 
                        status: status || 'yes', 
                        time: new Date().toISOString() 
                    };
                    
                    if (useMongoDb) {
                        if (!eventsCollection) {
                            return sendJSON(res, 500, { message: 'Database not initialized' });
                        }
                        // Try ObjectId first, then string ID
                        let result;
                        try {
                            result = await eventsCollection.updateOne(
                                { _id: new ObjectId(id) },
                                { $push: { rsvps: rsvp } }
                            );
                            console.log('RSVP update result (ObjectId):', result);
                        } catch (e) {
                            // If ObjectId fails, try as string
                            result = await eventsCollection.updateOne(
                                { _id: id },
                                { $push: { rsvps: rsvp } }
                            );
                            console.log('RSVP update result (string):', result);
                        }
                        if (result.matchedCount === 0) {
                            console.error('Event not found for RSVP, ID:', id);
                            return sendJSON(res, 404, { message: 'Event not found' });
                        }
                        console.log('RSVP added successfully to event:', id);
                    } else {
                        const ev = events.find(e => e._id === id || e._id.toString() === id);
                        if (!ev) {
                            console.error('Event not found for RSVP, ID:', id);
                            return sendJSON(res, 404, { message: 'Event not found' });
                        }
                        if (!ev.rsvps) ev.rsvps = [];
                        ev.rsvps.push(rsvp);
                        saveData();
                    }
                    return sendJSON(res, 201, rsvp);
                } catch (err) {
                    console.error('RSVP error:', err);
                    return sendJSON(res, 500, { message: 'Error processing RSVP: ' + err.message });
                }
            });
            return;
        }

        // GET /api/events/:id/rsvps -> list RSVPs
        const rsvpGetMatch = req.url.match(/^\/api\/events\/([^\/]+)\/rsvps$/);
        if (req.method === 'GET' && rsvpGetMatch) {
            const id = rsvpGetMatch[1];
            try {
                if (useMongoDb) {
                    // Try ObjectId first, then string ID
                    let ev;
                    try {
                        ev = await eventsCollection.findOne({ _id: new ObjectId(id) });
                    } catch (e) {
                        ev = await eventsCollection.findOne({ _id: id });
                    }
                    if (!ev) return sendJSON(res, 404, { message: 'Event not found' });
                    return sendJSON(res, 200, ev.rsvps || []);
                } else {
                    const ev = events.find(e => e._id === id || e._id.toString() === id);
                    if (!ev) return sendJSON(res, 404, { message: 'Event not found' });
                    return sendJSON(res, 200, ev.rsvps || []);
                }
            } catch (err) {
                console.error('Get RSVPs error:', err);
                return sendJSON(res, 400, { message: 'Invalid ID: ' + err.message });
            }
        }

        // DELETE /api/events/:id
        const delMatch = req.url.match(/^\/api\/events\/([^\/]+)$/);
        if (req.method === 'DELETE' && delMatch) {
            const id = decodeURIComponent(delMatch[1]); // Decode URL-encoded ID
            console.log('DELETE request for event ID:', id);
            try {
                if (useMongoDb) {
                    if (!eventsCollection) {
                        console.error('Events collection not initialized');
                        return sendJSON(res, 500, { message: 'Database not initialized' });
                    }
                    // Try ObjectId first, then string ID
                    let result;
                    try {
                        result = await eventsCollection.deleteOne({ _id: new ObjectId(id) });
                        console.log('Delete result (ObjectId):', result);
                    } catch (e) {
                        // If ObjectId fails, try as string
                        result = await eventsCollection.deleteOne({ _id: id });
                        console.log('Delete result (string):', result);
                    }
                    if (result.deletedCount === 0) {
                        console.log('Event not found with ID:', id);
                        return sendJSON(res, 404, { message: 'Event not found' });
                    }
                    console.log('Event deleted successfully:', id);
                } else {
                    const index = events.findIndex(e => e._id === id || e._id.toString() === id);
                    if (index === -1) return sendJSON(res, 404, { message: 'Event not found' });
                    events.splice(index, 1);
                    saveData();
                }
                return sendJSON(res, 200, { message: 'Event deleted successfully' });
            } catch (err) {
                console.error('Delete event error:', err);
                return sendJSON(res, 500, { message: 'Error deleting event: ' + err.message });
            }
        }

        // GET /api/events/:id
        const getMatch = req.url.match(/^\/api\/events\/([^\/]+)$/);
        if (req.method === 'GET' && getMatch) {
            const id = decodeURIComponent(getMatch[1]);
            try {
                if (useMongoDb) {
                    // Try ObjectId first, then string ID
                    let ev;
                    try {
                        ev = await eventsCollection.findOne({ _id: new ObjectId(id) });
                    } catch (e) {
                        ev = await eventsCollection.findOne({ _id: id });
                    }
                    if (!ev) return sendJSON(res, 404, { message: 'Event not found' });
                    return sendJSON(res, 200, ev);
                } else {
                    const ev = events.find(e => e._id === id || e._id.toString() === id);
                    if (!ev) return sendJSON(res, 404, { message: 'Event not found' });
                    return sendJSON(res, 200, ev);
                }
            } catch (err) {
                console.error('Get event error:', err);
                return sendJSON(res, 400, { message: 'Invalid ID: ' + err.message });
            }
        }
    }

    // Bookings API
    if (req.url.startsWith('/api/bookings')) {
        // POST /api/bookings -> create booking
        if (req.method === 'POST' && req.url === '/api/bookings') {
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', async () => {
                try {
                    const booking = JSON.parse(body);
                    booking.createdAt = new Date();
                    booking.status = booking.status || 'pending';
                    
                    if (useMongoDb) {
                        const result = await bookingsCollection.insertOne(booking);
                        return sendJSON(res, 201, { ...booking, _id: result.insertedId });
                    } else {
                        booking._id = Date.now().toString();
                        // Store in memory (you could also save to file)
                        return sendJSON(res, 201, booking);
                    }
                } catch (err) {
                    console.error('Create booking error:', err);
                    return sendJSON(res, 400, { message: 'Invalid booking data: ' + err.message });
                }
            });
            return;
        }

        // GET /api/bookings/:eventId -> get bookings for an event
        const bookingGetMatch = req.url.match(/^\/api\/bookings\/([^\/]+)$/);
        if (req.method === 'GET' && bookingGetMatch) {
            const eventId = decodeURIComponent(bookingGetMatch[1]);
            try {
                if (useMongoDb) {
                    const bookings = await bookingsCollection.find({ eventId: eventId }).toArray();
                    return sendJSON(res, 200, bookings);
                } else {
                    return sendJSON(res, 200, []);
                }
            } catch (err) {
                console.error('Get bookings error:', err);
                return sendJSON(res, 500, { message: 'Error fetching bookings' });
            }
        }
    }

    // Invitations API
    if (req.url.startsWith('/api/invitations')) {
        // POST /api/invitations/send -> send invitations
        if (req.method === 'POST' && req.url === '/api/invitations/send') {
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', async () => {
                try {
                    if (!body || body.trim() === '') {
                        return sendJSON(res, 400, { message: 'Request body is empty' });
                    }
                    
                    const { eventId, emails, message } = JSON.parse(body);
                    
                    if (!eventId || !emails || !Array.isArray(emails) || emails.length === 0) {
                        return sendJSON(res, 400, { message: 'Invalid request: eventId and emails array required' });
                    }
                    
                    // Create invitation records
                    const invitations = emails.map(email => ({
                        eventId: eventId,
                        email: email.trim(),
                        message: message || 'You are invited to this event!',
                        sentAt: new Date(),
                        status: 'sent'
                    }));
                    
                    if (useMongoDb) {
                        if (!invitationsCollection) {
                            return sendJSON(res, 500, { message: 'Database not initialized' });
                        }
                        await invitationsCollection.insertMany(invitations);
                    }
                    
                    return sendJSON(res, 201, { 
                        message: 'Invitations sent successfully',
                        count: invitations.length,
                        invitations: invitations
                    });
                } catch (err) {
                    console.error('Error sending invitations:', err);
                    return sendJSON(res, 500, { message: 'Error sending invitations: ' + err.message });
                }
            });
            return;
        }
        
        // GET /api/invitations/:eventId -> get invitations for an event
        const inviteGetMatch = req.url.match(/^\/api\/invitations\/([^\/]+)$/);
        if (req.method === 'GET' && inviteGetMatch) {
            const eventId = decodeURIComponent(inviteGetMatch[1]);
            try {
                if (useMongoDb) {
                    if (!invitationsCollection) {
                        return sendJSON(res, 500, { message: 'Database not initialized' });
                    }
                    const invitations = await invitationsCollection.find({ eventId: eventId }).toArray();
                    return sendJSON(res, 200, invitations);
                } else {
                    return sendJSON(res, 200, []);
                }
            } catch (err) {
                console.error('Error fetching invitations:', err);
                return sendJSON(res, 500, { message: 'Error fetching invitations: ' + err.message });
            }
        }
    }

    // Feedback API
    if (req.url.startsWith('/api/feedback')) {
        // POST /api/feedback -> submit feedback
        if (req.method === 'POST' && req.url === '/api/feedback') {
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', async () => {
                try {
                    const feedback = JSON.parse(body);
                    if (!feedback.message || !feedback.message.trim()) {
                        return sendJSON(res, 400, { message: 'Feedback message is required' });
                    }
                    
                    feedback.createdAt = new Date();
                    feedback.rating = feedback.rating || 0;
                    
                    if (useMongoDb) {
                        const result = await feedbackCollection.insertOne(feedback);
                        return sendJSON(res, 201, { ...feedback, _id: result.insertedId });
                    } else {
                        feedback._id = Date.now().toString();
                        return sendJSON(res, 201, feedback);
                    }
                } catch (err) {
                    console.error('Create feedback error:', err);
                    return sendJSON(res, 400, { message: 'Invalid feedback data: ' + err.message });
                }
            });
            return;
        }
        
        // GET /api/feedback -> get all feedback
        if (req.method === 'GET' && req.url === '/api/feedback') {
            try {
                if (useMongoDb) {
                    const feedbacks = await feedbackCollection.find({}).sort({ createdAt: -1 }).toArray();
                    return sendJSON(res, 200, feedbacks);
                } else {
                    return sendJSON(res, 200, []);
                }
            } catch (err) {
                console.error('Get feedback error:', err);
                return sendJSON(res, 500, { message: 'Error fetching feedback' });
            }
        }
    }

    // Todos API
    if (req.url.startsWith('/api/events/') && req.url.includes('/todos')) {
        // POST /api/events/:eventId/todos -> add todo
        const todoPostMatch = req.url.match(/^\/api\/events\/([^\/]+)\/todos$/);
        if (req.method === 'POST' && todoPostMatch) {
            const eventId = decodeURIComponent(todoPostMatch[1]);
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', async () => {
                try {
                    const todoData = JSON.parse(body);
                    if (!todoData.text || !todoData.text.trim()) {
                        return sendJSON(res, 400, { message: 'Todo text is required' });
                    }
                    
                    const todo = {
                        eventId: eventId,
                        text: todoData.text.trim(),
                        done: false,
                        createdAt: new Date()
                    };
                    
                    if (useMongoDb) {
                        const result = await todosCollection.insertOne(todo);
                        todo._id = result.insertedId.toString();
                    } else {
                        todo._id = Date.now().toString();
                    }
                    
                    return sendJSON(res, 201, todo);
                } catch (err) {
                    console.error('Create todo error:', err);
                    return sendJSON(res, 400, { message: 'Invalid todo data: ' + err.message });
                }
            });
            return;
        }
        
        // GET /api/events/:eventId/todos -> get todos for event
        const todoGetMatch = req.url.match(/^\/api\/events\/([^\/]+)\/todos$/);
        if (req.method === 'GET' && todoGetMatch) {
            const eventId = decodeURIComponent(todoGetMatch[1]);
            try {
                if (useMongoDb) {
                    const todos = await todosCollection.find({ eventId: eventId }).sort({ createdAt: 1 }).toArray();
                    return sendJSON(res, 200, todos);
                } else {
                    return sendJSON(res, 200, []);
                }
            } catch (err) {
                console.error('Get todos error:', err);
                return sendJSON(res, 500, { message: 'Error fetching todos' });
            }
        }
        
        // PUT /api/events/:eventId/todos/:todoId -> toggle todo
        const todoToggleMatch = req.url.match(/^\/api\/events\/([^\/]+)\/todos\/([^\/]+)$/);
        if (req.method === 'PUT' && todoToggleMatch) {
            const eventId = decodeURIComponent(todoToggleMatch[1]);
            const todoId = decodeURIComponent(todoToggleMatch[2]);
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', async () => {
                try {
                    const updateData = JSON.parse(body);
                    if (useMongoDb) {
                        let result;
                        try {
                            result = await todosCollection.updateOne(
                                { _id: new ObjectId(todoId), eventId: eventId },
                                { $set: { done: updateData.done !== undefined ? updateData.done : true } }
                            );
                        } catch (e) {
                            result = await todosCollection.updateOne(
                                { _id: todoId, eventId: eventId },
                                { $set: { done: updateData.done !== undefined ? updateData.done : true } }
                            );
                        }
                        if (result.matchedCount === 0) {
                            return sendJSON(res, 404, { message: 'Todo not found' });
                        }
                        let updated;
                        try {
                            updated = await todosCollection.findOne({ _id: new ObjectId(todoId) });
                        } catch (e) {
                            updated = await todosCollection.findOne({ _id: todoId });
                        }
                        return sendJSON(res, 200, updated);
                    } else {
                        return sendJSON(res, 200, { message: 'Todo updated' });
                    }
                } catch (err) {
                    console.error('Toggle todo error:', err);
                    return sendJSON(res, 400, { message: 'Error updating todo: ' + err.message });
                }
            });
            return;
        }
        
        // DELETE /api/events/:eventId/todos/:todoId -> delete todo
        if (req.method === 'DELETE' && todoToggleMatch) {
            const eventId = decodeURIComponent(todoToggleMatch[1]);
            const todoId = decodeURIComponent(todoToggleMatch[2]);
            try {
                if (useMongoDb) {
                    let result;
                    try {
                        result = await todosCollection.deleteOne({ _id: new ObjectId(todoId), eventId: eventId });
                    } catch (e) {
                        result = await todosCollection.deleteOne({ _id: todoId, eventId: eventId });
                    }
                    if (result.deletedCount === 0) {
                        return sendJSON(res, 404, { message: 'Todo not found' });
                    }
                    return sendJSON(res, 200, { message: 'Todo deleted successfully' });
                } else {
                    return sendJSON(res, 200, { message: 'Todo deleted' });
                }
            } catch (err) {
                console.error('Delete todo error:', err);
                return sendJSON(res, 500, { message: 'Error deleting todo: ' + err.message });
            }
        }
    }

    // Fallback: serve static front-end
    serveStatic(req, res);
});

// Start server
(async () => {
    await connectDB();
    server.listen(PORT, () => console.log(`✓ Server listening on http://localhost:${PORT}`));
})();
