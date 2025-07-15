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
    // 🌍 1. Try to guess timezone from Accept-Language
    const locale = req.headers['accept-language']?.split(',')[0] || 'en-US';
    let timezone;

    // This will use the server's timezone if not given:
    try {
      timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      timezone = 'UTC';
    }

    console.log(`Guessed timezone: ${timezone}`);

    // 🕒 2. Init hour buckets
    const hourCounts = {};
    for (let i = 0; i < 24; i++) {
      hourCounts[i.toString().padStart(2, '0')] = 0;
    }

    // ⏱️ 3. Count timestamps by hour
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

      if (hour !== undefined) {
        hourCounts[hour]++;
      }
    });

    // 🗂️ 4. Return result as list of { time, count }
    const result = Object.entries(hourCounts).map(([time, count]) => ({
      time,
      count
    }));

    return res.status(200).json(result);

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
