const { clerkClient } = require('@clerk/express');
const db = require('../db');

// Verify Clerk JWT and attach user to request
const clerkMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing authorization token' });
    }

    const token = authHeader.split(' ')[1];

    let sessionClaims;
    try {
      sessionClaims = await clerkClient.verifyToken(token);
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    const clerkId = sessionClaims.sub;

    // Get or create user in our database
    let result = await db.query('SELECT * FROM users WHERE clerk_id = $1', [clerkId]);

    if (result.rows.length === 0) {
      // Auto-create user on first request
      const clerkUser = await clerkClient.users.getUser(clerkId);
      result = await db.query(
        `INSERT INTO users (clerk_id, email, first_name, last_name)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [
          clerkId,
          clerkUser.emailAddresses[0]?.emailAddress || '',
          clerkUser.firstName || '',
          clerkUser.lastName || '',
        ]
      );
    }

    req.user = result.rows[0];
    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    res.status(500).json({ error: 'Authentication failed' });
  }
};

// Check if user has active subscription
const requirePro = (req, res, next) => {
  if (req.user.plan !== 'pro') {
    return res.status(403).json({
      error: 'Pro plan required',
      upgrade: true,
    });
  }
  next();
};

// Check AI credit limits for free users
const checkAICredits = (req, res, next) => {
  const FREE_LIMIT = 5;
  if (req.user.plan === 'free' && req.user.ai_credits_used >= FREE_LIMIT) {
    return res.status(403).json({
      error: 'Free AI credits exhausted. Upgrade to Pro for unlimited access.',
      upgrade: true,
    });
  }
  next();
};

module.exports = { clerkMiddleware, requirePro, checkAICredits };
