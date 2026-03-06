const express = require('express');
const router = express.Router();
const Anthropic = require('@anthropic-ai/sdk');
const db = require('../db');
const { checkAICredits } = require('../middleware/auth');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Increment AI credit usage
async function incrementCredits(userId) {
  await db.query(
    'UPDATE users SET ai_credits_used = ai_credits_used + 1 WHERE id = $1',
    [userId]
  );
}

// POST /api/ai/rewrite-resume — Tailor resume to job description
router.post('/rewrite-resume', checkAICredits, async (req, res) => {
  try {
    const { resume, job_description, application_id } = req.body;

    if (!resume || !job_description) {
      return res.status(400).json({ error: 'Resume and job description are required' });
    }

    if (resume.length > 50000 || job_description.length > 50000) {
      return res.status(400).json({ error: 'Input too long. Max 50,000 characters each.' });
    }

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: `You are an expert resume writer and career coach. Your task is to rewrite the following resume to better match the given job description. 

RULES:
- Keep all information truthful — do not fabricate experience or skills
- Emphasize relevant skills and experience that match the job description
- Use keywords from the job description naturally
- Improve bullet points with quantified achievements where possible
- Use a clean, professional format
- Return ONLY the rewritten resume text, no explanations

ORIGINAL RESUME:
${resume}

JOB DESCRIPTION:
${job_description}

Rewrite the resume to maximize relevance to this job. Also provide a match score (0-100) at the very end in the format: [MATCH_SCORE: XX]`,
        },
      ],
    });

    const responseText = message.content[0].text;

    // Extract match score
    const scoreMatch = responseText.match(/\[MATCH_SCORE:\s*(\d+)\]/);
    const matchScore = scoreMatch ? parseInt(scoreMatch[1]) : null;
    const tailoredResume = responseText.replace(/\[MATCH_SCORE:\s*\d+\]/, '').trim();

    // Save to database
    const result = await db.query(
      `INSERT INTO generated_resumes (user_id, application_id, original_resume, job_description, tailored_resume, match_score)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [req.user.id, application_id || null, resume, job_description, tailoredResume, matchScore]
    );

    await incrementCredits(req.user.id);

    res.json({
      tailored_resume: tailoredResume,
      match_score: matchScore,
      id: result.rows[0].id,
    });
  } catch (err) {
    console.error('Resume rewrite error:', err);
    if (err.status === 429) {
      return res.status(429).json({ error: 'AI rate limit reached. Please try again in a moment.' });
    }
    res.status(500).json({ error: 'Failed to rewrite resume' });
  }
});

// POST /api/ai/cover-letter-feedback — Get AI feedback on a cover letter
router.post('/cover-letter-feedback', checkAICredits, async (req, res) => {
  try {
    const { cover_letter, job_description, application_id } = req.body;

    if (!cover_letter) {
      return res.status(400).json({ error: 'Cover letter is required' });
    }

    if (cover_letter.length > 30000) {
      return res.status(400).json({ error: 'Cover letter too long. Max 30,000 characters.' });
    }

    const prompt = job_description
      ? `Review this cover letter for the following job and provide detailed feedback.

COVER LETTER:
${cover_letter}

JOB DESCRIPTION:
${job_description}`
      : `Review this cover letter and provide detailed feedback.

COVER LETTER:
${cover_letter}`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: `You are an expert career coach and hiring manager. ${prompt}

Provide feedback in the following JSON format (return ONLY valid JSON):
{
  "score": <number 1-100>,
  "summary": "<2-3 sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", ...],
  "improvements": ["<improvement 1>", "<improvement 2>", ...],
  "rewritten_paragraphs": {
    "<paragraph_number>": "<suggested rewrite>"
  },
  "keywords_missing": ["<keyword 1>", "<keyword 2>", ...]
}`,
        },
      ],
    });

    let feedback;
    const responseText = message.content[0].text;
    try {
      // Extract JSON from response (handle markdown code blocks)
      const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, responseText];
      feedback = JSON.parse(jsonMatch[1].trim());
    } catch {
      // If JSON parsing fails, return raw text
      feedback = { raw_feedback: responseText, score: null };
    }

    // Save to database
    const result = await db.query(
      `INSERT INTO cover_letter_reviews (user_id, application_id, cover_letter, job_description, feedback, score)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        req.user.id,
        application_id || null,
        cover_letter,
        job_description || null,
        JSON.stringify(feedback),
        feedback.score || null,
      ]
    );

    await incrementCredits(req.user.id);

    res.json({
      feedback,
      id: result.rows[0].id,
    });
  } catch (err) {
    console.error('Cover letter feedback error:', err);
    if (err.status === 429) {
      return res.status(429).json({ error: 'AI rate limit reached. Please try again in a moment.' });
    }
    res.status(500).json({ error: 'Failed to analyze cover letter' });
  }
});

// GET /api/ai/resumes — List generated resumes
router.get('/resumes', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, application_id, match_score, created_at FROM generated_resumes WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch resumes' });
  }
});

// GET /api/ai/resumes/:id — Get a specific generated resume
router.get('/resumes/:id', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM generated_resumes WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch resume' });
  }
});

// GET /api/ai/cover-letters — List cover letter reviews
router.get('/cover-letters', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, application_id, score, created_at FROM cover_letter_reviews WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch cover letter reviews' });
  }
});

module.exports = router;
