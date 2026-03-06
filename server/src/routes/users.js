const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/users/me — Get current user profile
router.get('/me', async (req, res) => {
  try {
    res.json(req.user);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// PUT /api/users/me — Update user profile
router.put('/me', async (req, res) => {
  try {
    const { first_name, last_name, resume_text } = req.body;
    const result = await db.query(
      `UPDATE users 
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           resume_text = COALESCE($3, resume_text),
           updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [first_name, last_name, resume_text, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// PUT /api/users/me/resume — Save base resume
router.put('/me/resume', async (req, res) => {
  try {
    const { resume_text } = req.body;
    if (!resume_text || typeof resume_text !== 'string') {
      return res.status(400).json({ error: 'resume_text is required' });
    }
    const result = await db.query(
      'UPDATE users SET resume_text = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [resume_text.substring(0, 50000), req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to save resume' });
  }
});

module.exports = router;
