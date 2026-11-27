const path = require('node:path');
const express = require('express');
const jwt = require('jsonwebtoken');
const { connectDatabase } = require('./database.js');

const app = express();
const port = 7777;

app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/health', (req, res) => {
  res.send(`server is running on port ${port}`);
});

app.post('/login', (req, res) => {
  const { JWT_SECRET, DEMO_USERNAME, DEMO_PASSWORD } = process.env;
  const { username, password } = req.body ?? {};

  if (!JWT_SECRET || !DEMO_USERNAME || !DEMO_PASSWORD) {
    return res.status(503).json({ error: 'Token practice is not configured' });
  }

  if (username !== DEMO_USERNAME || password !== DEMO_PASSWORD) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({}, JWT_SECRET, {
    algorithm: 'HS256',
    subject: username,
    expiresIn: '15m',
  });
  res.json({ token });
});

app.get('/profile', (req, res) => {
  const { JWT_SECRET } = process.env;
  const match = /^Bearer\s+(\S+)$/i.exec(req.get('Authorization') ?? '');

  if (!JWT_SECRET) {
    return res.status(503).json({ error: 'Token practice is not configured' });
  }

  if (!match) {
    return res.status(401).json({ error: 'Bearer token required' });
  }

  try {
    const payload = jwt.verify(match[1], JWT_SECRET, { algorithms: ['HS256'] });
    res.json({ username: payload.sub });
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
});

async function setup() {
  await connectDatabase();
  app.listen(port, () => {
    console.log(`server is running on port ${port}`);
  });
}

setup().catch((error) => {
  console.error('Server startup failed:', error.message);
  process.exitCode = 1;
});
