// routes/menuItems.js
const express = require('express');
const MenuItem = require('../models/MenuItem');
const router = express.Router();

// POST /menu-items - create menu item
router.post('/', async (req, res) => {
    try {
        // Create a new MenuItem using request body
        const menuItem = new MenuItem(req.body);
        // Save the menu item to the database
        const savedItem = await menuItem.save();
        // Return the saved item with status code 201
        res.status(201).json(savedItem);
    } catch (err) {
        // Log the error message
        console.error('Error creating menu item:', err.message);
        // Return a 400 response with error message
        res.status(400).json({ error: err.message });
    }
});

// GET /menu-items - list all menu items
router.get('/', async (req, res) => {
    try {
        // Retrieve all menu items, sort by createdAt in descending order (-1)
        const items = await MenuItem.find().sort({ createdAt: -1 });
        // Return items as JSON
        res.json(items);
    } catch (err) {
        // Log the error message
        console.error('Error fetching menu items:', err.message);
        // Return 500 server error response
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /menu-items/search - search menu items
// e.g., /menu-items/search?name=egg&category=Rice
router.get('/search', async (req, res) => {
    try {
        // Extract name and category from request query
        const { name, category } = req.query;
        // Create an empty filter object
        const filter = {};

        // If name exists, add partial case-insensitive match to filter
        if (name) {
            filter.name = { $regex: name, $options: 'i' };
        }
        
        // If category exists, add category to filter
        if (category) {
            filter.category = category;
        }

        // Fetch filtered menu items and sort by name (ascending: 1)
        const filteredItems = await MenuItem.find(filter).sort({ name: 1 });
        
        // Return filtered items as JSON
        res.json(filteredItems);
    } catch (err) {
        // Log the error message
        console.error('Error searching menu items:', err.message);
        // Return 500 server error response
        res.status(500).json({ error: 'Server error' });
    }
});

// Export the router
module.exports = router;