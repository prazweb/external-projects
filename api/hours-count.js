// pages/api/hours-count.js

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST method' });
  }

  const { timestamps } = req.body;

  if (!Array.isArray(timestamps)) {
    return res.status(400).json({ error: 'Body must have timestamps: []' });
  }

  try {
    // Get user's locale (not really needed here, but kept if useful later)
    const locale = req.headers['accept-language']?.split(',')[0] || 'en-US';

    // Guess the server timezone or fallback
    let timezone;
    try {
      timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      timezone = 'UTC';
    }

    // Initialize hour buckets from 00 to 23
    const hourCounts = {};
    for (let i = 0; i < 24; i++) {
      hourCounts[i.toString().padStart(2, '0')] = 0;
    }

    // Only process if timestamps are non-empty
    if (timestamps.length > 0) {
      timestamps.forEach(ms => {
        const date = new Date(ms);
        if (isNaN(date.getTime())) {
          throw new Error(`Invalid timestamp: ${ms}`);
        }

        const formatter = new Intl.DateTimeFormat(locale, {
          hour: '2-digit',
          hour12: false,
          timeZone: timezone
        });

        const parts = formatter.formatToParts(date);
        const hourPart = parts.find(p => p.type === 'hour');
        const hour = hourPart?.value;

        if (hour !== undefined && hourCounts.hasOwnProperty(hour)) {
          hourCounts[hour]++;
        }
      });
    }

    // Return in sorted hour order
    const result = Object.entries(hourCounts)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([time, count]) => ({ time, count }));

    return res.status(200).json(result);

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
