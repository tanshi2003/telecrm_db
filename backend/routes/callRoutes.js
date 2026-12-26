const express = require("express");
const router = express.Router();
const callController = require("../controllers/callController");
const db = require('../config/db');
const { authenticateToken } = require("../middleware/auth");
const checkRole = require('../middleware/checkRole');
const jwt = require('jsonwebtoken');
const Activity = require('../models/Activity');
const { getRange } = require('../utils/periods');

// Protected routes - require authentication
router.use(authenticateToken);

// Totals for the signed-in user's own dashboard. Admin ids are separate from user ids, so admins are left out.
router.get('/my-summary', checkRole(['manager', 'caller', 'field_employee']), async (req, res) => {
    const { start, end } = getRange('day');
    try {
        const [rows] = await db.promise().query(
            `SELECT
                COUNT(*) AS total_calls,
                COUNT(DISTINCT CASE
                    WHEN status = 'completed' AND UNIX_TIMESTAMP(created_at) >= ? AND UNIX_TIMESTAMP(created_at) < ?
                    THEN lead_id END) AS contacted_today
             FROM calls
             WHERE caller_id = ?`,
            [start, end, req.user.id]
        );
        res.json({
            success: true,
            data: {
                total_calls: Number(rows[0].total_calls),
                contacted_today: Number(rows[0].contacted_today)
            }
        });
    } catch (error) {
        console.error('Error fetching call summary:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch call summary' });
    }
});

// Get call statistics
router.get('/stats/:timeRange', checkRole(['admin', 'manager']), async (req, res) => {
    try {
        const { timeRange } = req.params;
        let startDate = new Date();
        
        // Set the start date based on timeRange
        switch (timeRange) {
            case 'today':
                startDate.setHours(0,0,0,0);
                break;
            case 'week':
                startDate.setDate(startDate.getDate() - 7);
                break;
            case 'month':
                startDate.setMonth(startDate.getMonth() - 1);
                break;
            case 'year':
                startDate.setFullYear(startDate.getFullYear() - 1);
                break;
            default:
                startDate.setDate(startDate.getDate() - 7); // Default to last 7 days
        }        const [results] = await db.promise().query(
            `SELECT 
                status,
                disposition,
                COUNT(*) as count
            FROM calls 
            WHERE created_at >= ?
            GROUP BY status, disposition`,
            [startDate]
        );        res.json({
            success: true,
            data: results || []
        });
    } catch (error) {
        console.error('Error fetching call statistics:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch call statistics',
            error: error.message
        });
    }
});

// Get call statistics for a specific user
router.get('/stats/:timeRange/:userId', checkRole(['admin', 'manager', 'caller', 'field_employee']), async (req, res) => {
    try {
        const { timeRange, userId } = req.params;
        let startDate = new Date();

        // Set the start date based on timeRange
        switch (timeRange) {
            case 'today':
                startDate.setHours(0,0,0,0);
                break;
            case 'week':
                startDate.setDate(startDate.getDate() - 7);
                break;
            case 'month':
                startDate.setMonth(startDate.getMonth() - 1);
                break;
            case 'year':
                startDate.setFullYear(startDate.getFullYear() - 1);
                break;
            default:
                startDate.setDate(startDate.getDate() - 7);
        }

        const [results] = await db.promise().query(
            `SELECT 
                status,
                disposition,
                COUNT(*) as count
            FROM calls 
            WHERE created_at >= ? AND caller_id = ?
            GROUP BY status, disposition`,
            [startDate, userId]
        );

        res.json({
            success: true,
            data: results || []
        });
    } catch (error) {
        console.error('Error fetching call statistics:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch call statistics',
            error: error.message
        });
    }
});

// Opens the dialer in the TeleCRM app on the signed-in user's own phone.
router.post('/dial', async (req, res) => {
    const { number } = req.body;
    if (typeof number !== 'string' || !/^\+?\d{3,15}$/.test(number)) {
        return res.status(400).json({ success: false, message: 'Enter a valid phone number' });
    }
    try {
        const room = `phone:${req.user.role}:${req.user.id}`;
        const io = req.app.get('io');
        const phones = await io.in(room).fetchSockets();
        // One phone only, so two phones never call the same lead together.
        const phone = phones[phones.length - 1];
        if (phone) phone.emit('dial', { number });
        res.json({ success: true, sent: Boolean(phone) });
    } catch (error) {
        console.error('Error sending number to phone:', error);
        res.status(500).json({ success: false, message: 'Could not reach your phone' });
    }
});

// Create a new call
router.post("/", callController.createCall);

// Get a specific call record
router.get("/:id", callController.getCallById);

// Route to initiate a call
router.post('/initiate', async (req, res) => {
    console.log('\n=== Starting New Call ===');
    const { to, from, leadId } = req.body;
    const callerId = req.user.id;

    if (!leadId) {
        return res.status(400).json({ success: false, message: 'Choose a lead before saving a call' });
    }
    
    try {        // Insert initial call record
        const [result] = await db.promise().query(
            `INSERT INTO calls (caller_id, lead_id, start_time, status, call_type, disposition)
             VALUES (?, ?, NOW(), 'initiated', 'outbound', 'pending')`,
            [callerId, leadId]
        );
        
        // Log the call activity
        // The call is already saved, so a failed activity entry must not fail the request.
        await Activity.logActivity(
            callerId,
            req.user.role,
            'call_made',
            `Initiated call to ${to}`,
            'call',
            result.insertId,
            null
        ).catch(() => {});

        // Additional call handling logic here...
        
        res.json({
            success: true,
            message: 'Call initiated successfully',
            callId: result.insertId
        });
    } catch (error) {
        console.error('Error initiating call:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to initiate call',
            error: error.message
        });
    }
});

// Route to update call status
router.put('/:callId/status', async (req, res) => {
    try {
        const { callId } = req.params;
        const { status, disposition } = req.body;        await db.promise().query(
            `UPDATE calls 
             SET status = ?, 
                 disposition = ?,
                 updated_at = NOW()
             WHERE id = ?`,
            [status, disposition, callId]
        );

        // Log the status update activity
        await Activity.logActivity(
            req.user.id,
            req.user.role,
            'call_update',
            `Updated call ${callId} status to ${status} with disposition ${disposition}`,
            'call',
            callId,
            null
        ).catch(() => {});

        res.json({
            success: true,
            message: 'Call status updated successfully'
        });
    } catch (error) {
        console.error('Error updating call status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update call status',
            error: error.message
        });
    }
});

module.exports = router;