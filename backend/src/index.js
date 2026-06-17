import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import auditRoutes from './routes/audit.js';
import { getAiStatus } from './services/aiService.js';

const app = express();
const PORT = process.env.PORT || 5001;

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((o) => o.trim());

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) callback(null, true);
    else callback(null, false);
  },
}));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_, res) => {
  const ai = getAiStatus();
  res.json({ status: 'ok', service: 'ChainGuard AI', ...ai });
});

app.use('/api/audit', auditRoutes);

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`ChainGuard AI API running on http://localhost:${PORT}`);
});
