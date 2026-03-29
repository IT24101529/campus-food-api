// server.js

// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Import route modules (We will write the code for these later!)
const studentRoutes = require('./routes/students');
const menuItemRoutes = require('./routes/menuItems');
const orderRoutes = require('./routes/orders');
const analyticsRoutes = require('./routes/analytics');

const app = express();

// Read PORT from environment variables (use default 3000 if not provided)
const PORT = process.env.PORT || 3000;
// Read MongoDB connection URI from environment variables
const MONGO_URI = process.env.MONGO_URI;

// Middleware
// Enable CORS
app.use(cors());
// Enable JSON body parsing
app.use(express.json());

// Root route
app.get('/', (req, res) => {
    // Send a JSON response indicating API is running
    res.json({ message: 'Campus Food Ordering API is running!' });
});

// Attach routes
// Mount routes at their respective base paths
app.use('/students', studentRoutes);
app.use('/menu-items', menuItemRoutes);
app.use('/orders', orderRoutes);
app.use('/analytics', analyticsRoutes);

// Database connection
// Connect to MongoDB using mongoose
mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('Connected to MongoDB');
        // On successful connection, start the server
        app.listen(PORT, () => {
            // Log server running message with PORT
            console.log(`Server running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        // Handle MongoDB connection errors
        console.error('Error connecting to MongoDB:', err.message);
    });