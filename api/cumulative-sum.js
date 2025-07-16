// pages/api/cumulative-sum.js

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST method' });
  }

  const { numbers, takeLast } = req.body;

  if (!Array.isArray(numbers)) {
    return res.status(400).json({ error: 'Body must have numbers: []' });
  }

  try {
    const fullResult = [];
    let runningTotal = 0;

    numbers.forEach(num => {
      if (typeof num !== 'number') {
        throw new Error(`Invalid number: ${num}`);
      }
      runningTotal += num;
      fullResult.push(runningTotal);
    });

    let lastResult = fullResult;

    if (typeof takeLast === 'number' && takeLast > 0) {
      lastResult = fullResult.slice(-takeLast);
    }

    return res.status(200).json({
      fullResult,
      lastResult
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
