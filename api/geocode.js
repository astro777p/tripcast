export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }

  const nameParam = req.query.name;
  const name = Array.isArray(nameParam) ? nameParam[0] : nameParam;
  const trimmed = typeof name === 'string' ? name.trim() : '';

  if (!trimmed) {
    res.status(200).json({ results: [] });
    return;
  }

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=5`;
    const response = await fetch(url);

    if (!response.ok) {
      res.status(502).json({ error: 'geocoding_failed' });
      return;
    }

    const data = await response.json();
    res.status(200).json({
      ...data,
      results: data.results ?? [],
    });
  } catch {
    res.status(502).json({ error: 'geocoding_failed' });
  }
}
