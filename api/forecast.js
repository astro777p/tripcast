export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }

  const latitude = firstQuery(req.query.latitude);
  const longitude = firstQuery(req.query.longitude);
  const startDate = firstQuery(req.query.start_date);
  const endDate = firstQuery(req.query.end_date);

  try {
    const params = new URLSearchParams({
      latitude,
      longitude,
      daily:
        'temperature_2m_max,temperature_2m_min,apparent_temperature_max,precipitation_probability_max,precipitation_sum,uv_index_max,wind_speed_10m_max,sunrise,sunset',
      timezone: 'auto',
      start_date: startDate,
      end_date: endDate,
    });

    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);

    if (!response.ok) {
      res.status(502).json({ error: 'forecast_failed' });
      return;
    }

    const data = await response.json();
    res.status(200).json(data.daily);
  } catch {
    res.status(502).json({ error: 'forecast_failed' });
  }
}

function firstQuery(value) {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}
