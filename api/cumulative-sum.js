export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST method' });
  }

  const { numbers } = req.body;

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

    return res.status(200).json({ result });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
