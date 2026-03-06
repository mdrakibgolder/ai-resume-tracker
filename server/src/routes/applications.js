const express = require('express');
const router = express.Router();
const db = require('../db');

const VALID_STATUSES = ['saved', 'applied', 'phone_screen', 'interview', 'offer', 'rejected', 'withdrawn'];

// GET /api/applications — List all applications for current user
router.get('/', async (req, res) => {
  try {
    const { status, sort = 'applied_date', order = 'DESC', page = 1, limit = 50 } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const offset = (pageNum - 1) * limitNum;

    const allowedSort = ['applied_date', 'company', 'position', 'status', 'created_at'];
    const sortCol = allowedSort.includes(sort) ? sort : 'applied_date';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    let queryText = 'SELECT * FROM applications WHERE user_id = $1';
    const params = [req.user.id];

    if (status && VALID_STATUSES.includes(status)) {
      params.push(status);
      queryText += ` AND status = $${params.length}`;
    }

    // Count total
    const countResult = await db.query(
      queryText.replace('SELECT *', 'SELECT COUNT(*)'),
      params
    );

    queryText += ` ORDER BY ${sortCol} ${sortOrder} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limitNum, offset);

    const result = await db.query(queryText, params);

    res.json({
      applications: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: pageNum,
      totalPages: Math.ceil(parseInt(countResult.rows[0].count) / limitNum),
    });
  } catch (err) {
    console.error('Error fetching applications:', err);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

// GET /api/applications/:id — Get single application
router.get('/:id', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM applications WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Application not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch application' });
  }
});

// POST /api/applications — Create new application
router.post('/', async (req, res) => {
  try {
    const {
      company, position, job_url, job_description,
      status = 'applied', salary_min, salary_max,
      location, remote, notes, applied_date,
    } = req.body;

    if (!company || !position) {
      return res.status(400).json({ error: 'Company and position are required' });
    }

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const result = await db.query(
      `INSERT INTO applications 
       (user_id, company, position, job_url, job_description, status, 
        salary_min, salary_max, location, remote, notes, applied_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        req.user.id, company, position, job_url, job_description,
        status, salary_min, salary_max, location, remote || false,
        notes, applied_date || new Date(),
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating application:', err);
    res.status(500).json({ error: 'Failed to create application' });
  }
});

// PUT /api/applications/:id — Update application
router.put('/:id', async (req, res) => {
  try {
    const {
      company, position, job_url, job_description,
      status, salary_min, salary_max, location,
      remote, notes, applied_date, response_date, interview_date,
    } = req.body;

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const result = await db.query(
      `UPDATE applications SET
        company = COALESCE($1, company),
        position = COALESCE($2, position),
        job_url = COALESCE($3, job_url),
        job_description = COALESCE($4, job_description),
        status = COALESCE($5, status),
        salary_min = COALESCE($6, salary_min),
        salary_max = COALESCE($7, salary_max),
        location = COALESCE($8, location),
        remote = COALESCE($9, remote),
        notes = COALESCE($10, notes),
        applied_date = COALESCE($11, applied_date),
        response_date = COALESCE($12, response_date),
        interview_date = COALESCE($13, interview_date),
        updated_at = NOW()
       WHERE id = $14 AND user_id = $15
       RETURNING *`,
      [
        company, position, job_url, job_description,
        status, salary_min, salary_max, location,
        remote, notes, applied_date, response_date,
        interview_date, req.params.id, req.user.id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Application not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update application' });
  }
});

// DELETE /api/applications/:id — Delete application
router.delete('/:id', async (req, res) => {
  try {
    const result = await db.query(
      'DELETE FROM applications WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Application not found' });
    }
    res.json({ message: 'Application deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete application' });
  }
});

module.exports = router;
