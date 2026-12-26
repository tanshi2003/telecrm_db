const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const { PERIODS, getRange } = require('../utils/periods');

// Lead names and call numbers are private, so every address here needs a login.
router.use(authenticateToken);

const readPeriod = (req, res, next) => {
  const period = req.query.period || 'month';
  const offset = Number(req.query.offset || 0);
  if (!PERIODS.includes(period) || ![0, 1].includes(offset)) {
    return res.status(400).json({ success: false, message: 'Invalid time period' });
  }
  req.range = getRange(period, offset);
  next();
};

// Admins can open anyone, managers their own team, everyone else only themselves.
const canViewCaller = async (req, res, next) => {
  const callerId = Number(req.params.caller_id);
  if (!Number.isInteger(callerId) || callerId <= 0) {
    return res.status(400).json({ success: false, message: 'Invalid caller ID' });
  }
  req.callerId = callerId;
  if (req.user.role === 'admin' || Number(req.user.id) === callerId) return next();

  try {
    if (req.user.role === 'manager') {
      const [rows] = await db.promise().query(
        'SELECT id FROM users WHERE id = ? AND manager_id = ? LIMIT 1',
        [callerId, req.user.id]
      );
      if (rows.length) return next();
    }
    return res.status(403).json({ success: false, message: 'You can only view your own team' });
  } catch (error) {
    console.error('Caller access check failed:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to check access' });
  }
};

// Everyone the signed-in user may see, with their numbers for the chosen period.
router.get('/ranking', readPeriod, async (req, res) => {
  const { start, end } = req.range;
  let who = 'u.id = ?';
  let whoParams = [req.user.id];
  if (req.user.role === 'admin') {
    who = "u.role IN ('caller', 'field_employee')";
    whoParams = [];
  } else if (req.user.role === 'manager') {
    who = "u.manager_id = ? AND u.role IN ('caller', 'field_employee')";
  }

  try {
    const [rows] = await db.promise().query(
      `SELECT u.id, u.name,
          COALESCE(c.calls, 0) AS calls,
          COALESCE(c.seconds, 0) AS seconds,
          COALESCE(l.sales, 0) AS sales
       FROM users u
       LEFT JOIN (
         SELECT caller_id, COUNT(*) AS calls, SUM(duration) AS seconds
         FROM calls
         WHERE UNIX_TIMESTAMP(created_at) >= ? AND UNIX_TIMESTAMP(created_at) < ?
         GROUP BY caller_id
       ) c ON c.caller_id = u.id
       LEFT JOIN (
         SELECT assigned_to, COUNT(*) AS sales
         FROM leads
         WHERE status = 'Converted' AND UNIX_TIMESTAMP(updated_at) >= ? AND UNIX_TIMESTAMP(updated_at) < ?
         GROUP BY assigned_to
       ) l ON l.assigned_to = u.id
       WHERE ${who}
       ORDER BY u.name`,
      [start, end, start, end, ...whoParams]
    );
    return res.json({
      success: true,
      data: rows.map((row) => ({
        id: row.id,
        name: row.name,
        calls: Number(row.calls),
        sales: Number(row.sales),
        seconds: Number(row.seconds)
      }))
    });
  } catch (error) {
    console.error('Ranking query failed:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to fetch the ranking' });
  }
});

router.get('/:caller_id', canViewCaller, readPeriod, async (req, res) => {
  try {
    const [rows] = await db.promise().query(
      `SELECT
          COUNT(*) AS total_calls,
          COALESCE(SUM(status = 'completed'), 0) AS completed_calls,
          COALESCE(SUM(status IN ('missed', 'no-answer')), 0) AS missed_calls,
          COUNT(DISTINCT CASE WHEN disposition = 'interested' THEN lead_id END) AS interested_leads,
          COALESCE(SUM(duration), 0) AS total_seconds,
          COALESCE(AVG(duration), 0) AS average_seconds,
          (SELECT name FROM users WHERE id = ?) AS caller_name
       FROM calls
       WHERE caller_id = ? AND UNIX_TIMESTAMP(created_at) >= ? AND UNIX_TIMESTAMP(created_at) < ?`,
      [req.callerId, req.callerId, req.range.start, req.range.end]
    );
    const row = rows[0];
    const total = Number(row.total_calls);
    const completed = Number(row.completed_calls);
    return res.json({
      success: true,
      data: {
        caller_id: req.callerId,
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
  } catch (error) {
    console.error('Caller stats query failed:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to fetch caller stats' });
  }
});

router.get('/:caller_id/leads', canViewCaller, async (req, res) => {
  try {
    const [rows] = await db.promise().query(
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
      [req.callerId]
    );
    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Caller leads query failed:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to fetch caller leads' });
  }
});

module.exports = router;
