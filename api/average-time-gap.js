// pages/api/average-time-gap.js

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST method' });
  }

  const { timestamps } = req.body;

  if (!Array.isArray(timestamps)) {
    return res.status(400).json({ error: 'Body must have timestamps: []' });
  }

  try {
    if (timestamps.length < 2) {
      return res.status(200).json({
        averageGap: {
          milliseconds: 0,
          seconds: 0,
          minutes: 0,
          hours: 0,
          humanReadable: '0 sec'
        },
        totalGaps: 0,
        gaps: []
      });
    }

    // ✅ 1. Sort ascending
    const sorted = timestamps
      .map(ts => {
        const num = Number(ts);
        if (isNaN(num)) throw new Error(`Invalid timestamp: ${ts}`);
        return num;
      })
      .sort((a, b) => a - b);

    // ✅ 2. Calculate gaps
    const gaps = [];
    for (let i = 1; i < sorted.length; i++) {
      gaps.push(sorted[i] - sorted[i - 1]);
    }

    // ✅ 3. Average
    const totalGap = gaps.reduce((sum, gap) => sum + gap, 0);
    const avgGapMs = totalGap / gaps.length;

    const avgGapSec = avgGapMs / 1000;
    const avgGapMin = avgGapSec / 60;
    const avgGapHours = avgGapMin / 60;

    // ✅ 4. Human readable string (max 2 parts)
    const h = Math.floor(avgGapHours);
    const m = Math.floor((avgGapHours - h) * 60);
    const s = Math.round((((avgGapHours - h) * 60) - m) * 60);

    const parts = [];
    if (h > 0) parts.push(`${h} hr${h > 1 ? 's' : ''}`);
    if (m > 0) parts.push(`${m} min${m > 1 ? 's' : ''}`);
    if (s > 0) parts.push(`${s} sec${s > 1 ? 's' : ''}`);

    let humanReadable = parts.slice(0, 2).join(' ');
    if (parts.length > 2) humanReadable += ' +';

    humanReadable = humanReadable.trim() || '0 sec';

    return res.status(200).json({
      averageGap: {
        milliseconds: avgGapMs,
        seconds: avgGapSec,
        minutes: avgGapMin,
        hours: avgGapHours,
        humanReadable: humanReadable
      },
      totalGaps: gaps.length,
      gaps
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
