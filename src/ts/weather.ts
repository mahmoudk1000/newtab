const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

const WEATHER_CODES: Record<number, string> = {
  0: 'Clear',
  1: 'Mostly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Heavy drizzle',
  56: 'Freezing drizzle',
  57: 'Freezing drizzle',
  61: 'Light rain',
  63: 'Rain',
  65: 'Heavy rain',
  66: 'Freezing rain',
  67: 'Freezing rain',
  71: 'Light snow',
  73: 'Snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Light showers',
  81: 'Showers',
  82: 'Heavy showers',
  85: 'Snow showers',
  86: 'Snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm',
  99: 'Thunderstorm',
};

interface GeoResult {
  results?: { latitude: number; longitude: number }[];
}

interface ForecastResult {
  current?: { temperature_2m: number; weather_code: number };
}

export async function fetchWeatherForLocation(location: string): Promise<string | null> {
  const name = location.trim();
  if (!name) return null;

  try {
    const geoRes = await fetch(
      `${GEOCODE_URL}?name=${encodeURIComponent(name)}&count=1&language=en&format=json`,
    );
    if (!geoRes.ok) return null;
    const geo = (await geoRes.json()) as GeoResult;
    const place = geo.results?.[0];
    if (!place) return null;

    const forecastRes = await fetch(
      `${FORECAST_URL}?latitude=${place.latitude}&longitude=${place.longitude}` +
        '&current=temperature_2m,weather_code&timezone=auto',
    );
    if (!forecastRes.ok) return null;
    const forecast = (await forecastRes.json()) as ForecastResult;
    const current = forecast.current;
    if (!current) return null;

    const temperature = Math.round(current.temperature_2m);
    const description = WEATHER_CODES[current.weather_code] ?? 'Unknown';
    return `${temperature}°C • ${description}`;
  } catch {
    return null;
  }
}
