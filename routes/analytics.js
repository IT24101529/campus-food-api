// routes/analytics.js
const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem'); // Included just in case, though $lookup handles this in aggregation
const router = express.Router();

/**
 * 8.1 Total Amount Spent by a Student
 * GET /analytics/total-spent/:studentId
 */
router.get('/total-spent/:studentId', async (req, res) => {
    try {
        // Extract studentId from request parameters
        const { studentId } = req.params;

        // Validate whether studentId is a valid MongoDB ObjectId
        if (!mongoose.Types.ObjectId.isValid(studentId)) {
            return res.status(400).json({ error: 'Invalid student ID format' });
        }

        // Use MongoDB aggregation on Order collection
        const result = await Order.aggregate([
            // Match orders by studentId
            { $match: { student: new mongoose.Types.ObjectId(studentId) } },
            // Group by student and calculate sum of totalPrice
            { $group: { _id: '$student', totalSpent: { $sum: '$totalPrice' } } }
        ]);

        // If no orders found, return totalSpent as 0
        const totalSpent = result.length > 0 ? result[0].totalSpent : 0;

        // Return studentId and totalSpent as JSON response
        res.json({ studentId, totalSpent });
    } catch (err) {
        console.error('Error calculating total spent:', err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * 8.2 Top Selling Menu Items
 * GET /analytics/top-menu-items?limit=5
 */
router.get('/top-menu-items', async (req, res) => {
    try {
        // Read limit value from query parameters, set default to 5
        const limit = parseInt(req.query.limit) || 5;

        // Perform aggregation on Order collection
        const result = await Order.aggregate([
            // Unwind items array so each food item is its own document
            { $unwind: '$items' },
            // Group by menuItem and sum quantities
            { $group: { _id: '$items.menuItem', totalQuantity: { $sum: '$items.quantity' } } },
            // Sort by total quantity descending
            { $sort: { totalQuantity: -1 } },
            // Limit results
            { $limit: limit },
            // Populate menuItem details using $lookup (joins the menuitems collection)
            {
                $lookup: {
                    from: 'menuitems', // Note: MongoDB automatically lowercases and pluralizes model names
                    localField: '_id',
                    foreignField: '_id',
                    as: 'menuItemDetails'
                }
            },
            // Unwind the populated array to get an object
            { $unwind: '$menuItemDetails' },
            // Format response to include menuItem and totalQuantity
            {
                $project: {
                    _id: 0,
                    menuItem: '$menuItemDetails',
                    totalQuantity: 1
                }
            }
        ]);

        // Return formatted result as JSON
        res.json(result);
    } catch (err) {
        console.error('Error fetching top menu items:', err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * 8.3 Daily Order Counts
 * GET /analytics/daily-orders
 */
router.get('/daily-orders', async (req, res) => {
    try {
        const result = await Order.aggregate([
            // Use aggregation to group orders by date (YYYY-MM-DD)
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    // Count number of orders per day
                    orderCount: { $sum: 1 }
                }
            },
            // Sort results by date ascending
            { $sort: { _id: 1 } },
            // Format response to include date and orderCount
            {
                $project: {
                    _id: 0,
                    date: '$_id',
                    orderCount: 1
                }
            }
        ]);

        // Return formatted result as JSON
        res.json(result);
    } catch (err) {
        console.error('Error fetching daily orders:', err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

// Export the router
module.exports = router;