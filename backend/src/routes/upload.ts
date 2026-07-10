import { Router } from 'express';
import Papa from 'papaparse';

const router = Router();

router.post('/', (req, res) => {
  const { file, filename } = req.body;

  if (!file) {
    return res.status(400).json({ error: 'No file provided' });
  }

  if (filename && !filename.toLowerCase().endsWith('.csv')) {
    return res.status(400).json({ error: 'File must be a CSV' });
  }

  const csvContent = Buffer.from(file, 'base64').toString('utf-8');
  const parsed = Papa.parse(csvContent, { header: true, skipEmptyLines: true });

  const allRows = parsed.data as Record<string, string>[];
  const preview = allRows.slice(0, 10);

  return res.json({
    preview,
    totalRows: allRows.length,
    headers: parsed.meta.fields ?? [],
  });
});

export default router;
