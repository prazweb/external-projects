// pages/api/hours-count.js

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST method' });
  }

  const { timestamps } = req.body;

  if (!Array.isArray(timestamps)) {
    return res.status(400).json({ error: 'Body must have timestamps: []' });
  }

  console.log('Received timestamps:', timestamps);

  try {
    // Detect user locale (optional but kept)
    const locale = req.headers['accept-language']?.split(',')[0] || 'en-US';

    // Try to get timezone, fallback to UTC
    let timezone;
    try {
      timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      timezone = 'UTC';
    }

    // Init hour buckets: "00" through "23"
    const hourCounts = {};
    for (let i = 0; i < 24; i++) {
      hourCounts[i.toString().padStart(2, '0')] = 0;
    }

    // Process timestamps safely
    timestamps.forEach(ms => {
      // Filter out undefined, null, non-number, and 0 (Unix epoch)
      if (typeof ms !== 'number' || isNaN(ms) || ms === 0) return;

      const date = new Date(ms);
      if (isNaN(date.getTime())) return;

      const formatter = new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        hour12: false,
        timeZone: timezone
      });

      const parts = formatter.formatToParts(date);
      const hourPart = parts.find(p => p.type === 'hour');
      const hour = hourPart?.value?.padStart(2, '0');

      if (hour !== undefined && hourCounts.hasOwnProperty(hour)) {
        hourCounts[hour]++;
      }
    });

    // Convert to sorted array format
    const result = Object.entries(hourCounts)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([time, count]) => ({ time, count }));

    return res.status(200).json(result);

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
