const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/analytics/overview — Dashboard stats
router.get('/overview', async (req, res) => {
  try {
    const userId = req.user.id;

    const [
      totalApps,
      statusBreakdown,
      recentActivity,
      responseRate,
      weeklyApps,
      topCompanies,
    ] = await Promise.all([
      // Total applications
      db.query('SELECT COUNT(*) as total FROM applications WHERE user_id = $1', [userId]),

      // Status breakdown
      db.query(
        'SELECT status, COUNT(*) as count FROM applications WHERE user_id = $1 GROUP BY status ORDER BY count DESC',
        [userId]
      ),

      // Recent activity (last 30 days)
      db.query(
        `SELECT COUNT(*) as count FROM applications 
         WHERE user_id = $1 AND applied_date >= CURRENT_DATE - INTERVAL '30 days'`,
        [userId]
      ),

      // Response rate (got response vs total)
      db.query(
        `SELECT 
          COUNT(*) FILTER (WHERE status IN ('phone_screen', 'interview', 'offer')) as responses,
          COUNT(*) as total
         FROM applications WHERE user_id = $1`,
        [userId]
      ),

      // Weekly application count (last 12 weeks)
      db.query(
        `SELECT 
          DATE_TRUNC('week', applied_date) as week,
          COUNT(*) as count
         FROM applications 
         WHERE user_id = $1 AND applied_date >= CURRENT_DATE - INTERVAL '12 weeks'
         GROUP BY week
         ORDER BY week ASC`,
        [userId]
      ),

      // Top companies applied to
      db.query(
        'SELECT company, COUNT(*) as count FROM applications WHERE user_id = $1 GROUP BY company ORDER BY count DESC LIMIT 10',
        [userId]
      ),
    ]);

    const total = parseInt(totalApps.rows[0].total);
    const responses = parseInt(responseRate.rows[0].responses);

    res.json({
      total_applications: total,
      applications_last_30_days: parseInt(recentActivity.rows[0].count),
      response_rate: total > 0 ? Math.round((responses / total) * 100) : 0,
      status_breakdown: statusBreakdown.rows,
      weekly_applications: weeklyApps.rows,
      top_companies: topCompanies.rows,
      ai_credits_used: req.user.ai_credits_used,
      plan: req.user.plan,
    });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// GET /api/analytics/timeline — Application timeline data
router.get('/timeline', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT 
        DATE(applied_date) as date,
        COUNT(*) as applications,
        COUNT(*) FILTER (WHERE status IN ('phone_screen', 'interview', 'offer')) as responses,
        COUNT(*) FILTER (WHERE status = 'rejected') as rejections
       FROM applications
       WHERE user_id = $1 AND applied_date >= CURRENT_DATE - INTERVAL '90 days'
       GROUP BY DATE(applied_date)
       ORDER BY date ASC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch timeline' });
  }
});

// GET /api/analytics/salary — Salary range analysis
router.get('/salary', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT 
        AVG(salary_min) as avg_min,
        AVG(salary_max) as avg_max,
        MIN(salary_min) as lowest_min,
        MAX(salary_max) as highest_max,
        COUNT(*) as count
       FROM applications
       WHERE user_id = $1 AND salary_min IS NOT NULL`,
      [req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch salary data' });
  }
});

module.exports = router;
