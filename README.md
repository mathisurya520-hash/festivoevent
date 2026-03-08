# EventEase - Complete Event Planning Solution

A full-stack event planning application with MongoDB database integration, user authentication, event management, vendor listings, and RSVP functionality.

## Features

- ✅ User Registration & Login with database persistence
- ✅ Event Management (Create, Read, Update, Delete)
- ✅ RSVP System for events
- ✅ Vendor Directory with detailed information
- ✅ Event Types (Weddings, Birthdays, Baby Showers, Corporate Events)
- ✅ Dark Mode Theme Toggle
- ✅ Responsive Design

## Setup Instructions

### Prerequisites

1. **Node.js** (v14 or higher)
2. **MongoDB** (local or MongoDB Atlas cloud database)

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure MongoDB Connection**

   Create a `.env` file in the root directory (or copy from `mongo.env`):
   ```env
   PORT=3000
   MONGO_URI=mongodb://localhost:27017/eventease
   # OR for MongoDB Atlas:
   # MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/eventease?retryWrites=true&w=majority
   ```

   If you have `mongo.env` file, you can copy it:
   ```bash
   cp mongo.env .env
   ```

3. **Start the Server**
   ```bash
   npm start
   # or
   node server.js
   ```

   The server will start on `http://localhost:3000`

### Database Setup

The server automatically:
- Connects to MongoDB on startup
- Creates necessary collections (users, events, vendors)
- Seeds demo data if collections are empty
- Falls back to file-based storage if MongoDB is unavailable

## API Endpoints

### Authentication
- `POST /api/register` - Register a new user
- `POST /api/login` - Login user

### Events
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get a specific event
- `POST /api/events` - Create a new event
- `DELETE /api/events/:id` - Delete an event
- `GET /api/events/:id/rsvps` - Get RSVPs for an event
- `POST /api/events/:id/rsvps` - Add an RSVP

### Vendors
- `GET /api/vendors` - Get all vendors
- `GET /api/vendors/:id` - Get a specific vendor
- `GET /api/vendors/search?category=...&minRating=...` - Search vendors

## Frontend Pages

- `index.html` - Home page with events management
- `signin.html` - User login
- `signup.html` - User registration
- `event-details.html` - Event type details (Learn More)
- `vendor-details.html` - Vendor details page

## Usage

1. **Start the server**: `npm start`
2. **Open browser**: Navigate to `http://localhost:3000`
3. **Sign Up**: Create a new account or use demo account
4. **Create Events**: Use the events panel to create and manage events
5. **View Vendors**: Browse vendors and view details
6. **RSVP**: Click on events to RSVP

## Demo Account

You can use the demo account:
- Email: `demo@eventease.com`
- Password: `demo123`

Or click "Try Demo Account" on the sign-in page.

## Project Structure

```
final/
├── server.js              # Backend server with MongoDB
├── package.json           # Dependencies
├── .env                  # Environment variables (create from mongo.env)
├── js/
│   ├── api.js           # API client for frontend
│   └── theme.js         # Dark mode functionality
├── index.html            # Main page
├── signin.html           # Login page
├── signup.html           # Registration page
├── event-details.html    # Event type details
└── vendor-details.html  # Vendor details
```

## Technologies Used

- **Backend**: Node.js (native http module)
- **Database**: MongoDB with Mongodb driver
- **Frontend**: Vanilla JavaScript (ES6 modules)
- **Styling**: CSS with CSS Variables for theming

## Notes

- The server works with or without MongoDB
- If MongoDB is unavailable, it falls back to file-based storage
- All data persists in MongoDB when connected
- User sessions are stored in localStorage on the frontend

## Troubleshooting

**MongoDB Connection Issues:**
- Check your `.env` file has the correct `MONGO_URI`
- Ensure MongoDB is running (if using local)
- Verify network access (if using MongoDB Atlas)
- Server will continue with fallback mode if MongoDB fails

**Port Already in Use:**
- Change `PORT` in `.env` file
- Or kill the process using port 3000

## License

MIT
