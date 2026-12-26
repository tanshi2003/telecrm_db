const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Backward-compatible endpoints used by the legacy caller leaderboard page.
router.get('/:caller_id', (req, res) => {
  const callerId = Number(req.params.caller_id);
  if (!Number.isInteger(callerId) || callerId <= 0) {
    return res.status(400).json({ success: false, message: 'Invalid caller ID' });
  }

  // Counted from the calls table, so it does not depend on a separate stats table.
  db.query(
    `SELECT
        COUNT(*) AS total_calls,
        COALESCE(SUM(status = 'completed'), 0) AS completed_calls,
        COALESCE(SUM(status IN ('missed', 'no-answer')), 0) AS missed_calls,
        COUNT(DISTINCT CASE WHEN disposition = 'interested' THEN lead_id END) AS interested_leads,
        COALESCE(SUM(duration), 0) AS total_seconds,
        COALESCE(AVG(duration), 0) AS average_seconds,
        (SELECT name FROM users WHERE id = ?) AS caller_name
     FROM calls
     WHERE caller_id = ? AND created_at >= DATE_FORMAT(CURRENT_DATE(), '%Y-%m-01')`,
    [callerId, callerId],
    (err, rows) => {
      if (err) {
        console.error('monthly caller stats query failed:', err.code, err.message);
        return res.status(500).json({ success: false, message: 'Unable to fetch caller stats' });
      }
      const row = rows[0];
      const total = Number(row.total_calls);
      const completed = Number(row.completed_calls);
      return res.json({
        success: true,
        data: {
          caller_id: callerId,
          caller_name: row.caller_name,
          total_calls: total,
          completed_calls: completed,
          missed_calls: Number(row.missed_calls),
          interested_leads: Number(row.interested_leads),
          completion_rate: `${total ? Math.round((completed / total) * 100) : 0}%`,
          total_hours: `${(Number(row.total_seconds) / 3600).toFixed(1)}h`,
          avg_call_duration_minutes: `${(Number(row.average_seconds) / 60).toFixed(1)} mins`
        }
      });
    }
  );
});

router.get('/:caller_id/leads', (req, res) => {
  const callerId = Number(req.params.caller_id);
  if (!Number.isInteger(callerId) || callerId <= 0) {
    return res.status(400).json({ success: false, message: 'Invalid caller ID' });
  }

  db.query(
    `SELECT id, name, status,
      CASE
        WHEN status IN ('New', 'Contacted', 'Follow-Up Scheduled', 'Under Review', 'Not Reachable', 'On Hold') THEN 'Fresh'
        WHEN status = 'Call Back Later' THEN 'Call Later'
        WHEN status = 'Interested' THEN 'Interested'
        WHEN status = 'Converted' THEN 'Won'
        WHEN status = 'Lost' THEN 'Lost'
        WHEN status = 'Not Interested' THEN 'Not Interested'
        ELSE status
      END AS lead_stage
     FROM leads
     WHERE assigned_to = ?
     ORDER BY created_at DESC`,
    [callerId],
    (err, rows) => {
      if (err) {
        console.error('monthly caller leads query failed:', err.code, err.message);
        return res.status(500).json({ success: false, message: 'Unable to fetch caller leads' });
      }
      return res.json({ success: true, data: rows || [] });
    }
  );
});

module.exports = router;
