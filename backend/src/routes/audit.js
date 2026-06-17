import { Router } from 'express';
import { analyzeContract } from '../services/aiService.js';

const router = Router();

router.post('/analyze', async (req, res) => {
  try {
    const { sourceCode } = req.body;

    if (!sourceCode?.trim()) {
      return res.status(400).json({ error: 'Source code is required' });
    }

    if (sourceCode.length > 50000) {
      return res.status(400).json({ error: 'Source code exceeds 50KB limit' });
    }

    const analysis = await analyzeContract(sourceCode);

    const audit = {
      contractName: analysis.contractName,
      securityScore: analysis.securityScore,
      summary: analysis.summary,
      vulnerabilities: analysis.vulnerabilities,
      gasOptimizations: analysis.gasOptimizations,
      bestPractices: analysis.bestPractices,
      aiModel: analysis.aiModel,
      analysisMode: analysis.analysisMode,
      createdAt: new Date().toISOString(),
    };

    res.json({ success: true, audit });
  } catch (err) {
    console.error('Audit error:', err.message);
    res.status(500).json({ error: 'Failed to analyze contract', details: err.message });
  }
});

export default router;
