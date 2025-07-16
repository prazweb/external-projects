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
    const result = [];
    let runningTotal = 0;

    numbers.forEach(num => {
      if (typeof num !== 'number') {
        throw new Error(`Invalid number: ${num}`);
      }
      runningTotal += num;
      result.push(runningTotal);
    });

    let finalResult = result;

    // If takeLast is specified and valid, slice it
    if (typeof takeLast === 'number' && takeLast > 0) {
      finalResult = result.slice(-takeLast);
    }

    return res.status(200).json({ result: finalResult });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
