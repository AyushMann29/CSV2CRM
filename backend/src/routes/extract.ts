import { Router } from 'express';
import { extractAllRows } from '../services/ai-extraction.js';

const router = Router();

router.post('', async (req, res) => {
  console.log('[Extract] Request received, rows:', req.body.rows?.length ?? 0);
  const { rows, headers } = req.body;

  if (!rows) {
    return res.status(400).json({ error: 'No rows provided' });
  }

  if (!Array.isArray(rows)) {
    return res.status(400).json({ error: 'Rows must be an array' });
  }

  try {
    const result = await extractAllRows(rows, headers ?? []);
    return res.json({
      records: result.records,
      metadata: {
        total: result.total,
        imported: result.imported,
        skipped: result.skipped,
      },
    });
  } catch {
    return res.status(500).json({ error: 'AI extraction failed' });
  }
});

export default router;
