const GEO_API = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";
const DEFAULT_CITY = "Brazzaville";

const weatherDescriptions = {
  0: "Ciel dégagé",
  1: "Principalement dégagé",
  2: "Partiellement nuageux",
  3: "Couvert",
  45: "Brouillard",
  48: "Brouillard givrant",
  51: "Bruine légère",
  53: "Bruine modérée",
  55: "Bruine dense",
  61: "Pluie légère",
  63: "Pluie modérée",
  65: "Pluie forte",
  71: "Neige légère",
  73: "Neige modérée",
  75: "Neige forte",
  80: "Averses légères",
  81: "Averses modérées",
  82: "Averses violentes",
  95: "Orage",
  96: "Orage avec grêle légère",
  99: "Orage avec grêle forte",
};

const weatherIcons = {
  0: "☀️",
  1: "🌤️",
  2: "⛅",
  3: "☁️",
  45: "🌫️",
  48: "🌫️",
  51: "🌦️",
  53: "🌦️",
  55: "🌧️",
  61: "🌧️",
  63: "🌧️",
  65: "🌧️",
  71: "❄️",
  73: "❄️",
  75: "❄️",
  80: "🌦️",
  81: "🌧️",
  82: "⛈️",
  95: "⛈️",
  96: "⛈️",
  99: "⛈️",
};

async function fetchGeocode(city) {
  try {
    const response = await fetch(
      `${GEO_API}?name=${encodeURIComponent(city)}&count=1&language=fr`
    );
    const data = await response.json();
    if (!data.results || data.results.length === 0) {
      return null;
    }
    return data.results[0];
  } catch (error) {
    console.error("Erreur geocoding :", error);
    return null;
  }
}

async function fetchWeather(latitude, longitude) {
  try {
    const params = new URLSearchParams({
      latitude,
      longitude,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset",
      timezone: "auto",
    });
    const response = await fetch(`${WEATHER_API}?${params}`);
    return await response.json();
  } catch (error) {
    console.error("Erreur weather :", error);
    return null;
  }
}

function getWeatherInfo(code) {
  return {
    description: weatherDescriptions[code] || "Inconnu",
    icon: weatherIcons[code] || "❓",
  };
}

function updateCurrentWeather(geocode, weather) {
  if (!weather?.current) return;

  const current = weather.current;
  const daily = weather.daily;
  const weatherInfo = getWeatherInfo(current.weather_code);

  document.getElementById("temperature").textContent = `${Math.round(current.temperature_2m)}°C`;
  document.getElementById("city-name").textContent = geocode.name;
  document.getElementById("description").textContent = weatherInfo.description;
  document.getElementById("feels-like").textContent = `Ressenti: ${Math.round(current.apparent_temperature)}°C`;
  document.getElementById("humidity").textContent = `${current.relative_humidity_2m}%`;
  document.getElementById("wind").textContent = `${Math.round(current.wind_speed_10m)} km/h`;

  const icon = document.getElementById("weather-icon");
  icon.textContent = weatherInfo.icon;
  icon.setAttribute("alt", weatherInfo.description);

  if (daily?.sunrise?.[0] && daily?.sunset?.[0]) {
    const sunrise = new Date(daily.sunrise[0]);
    const sunset = new Date(daily.sunset[0]);
    document.getElementById("sunrise").textContent =
      sunrise.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    document.getElementById("sunset").textContent =
      `Coucher: ${sunset.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
  }
}

async function loadWeather(city) {
  const geocode = await fetchGeocode(city);
  if (!geocode) {
    document.getElementById("city-name").textContent = "Ville non trouvée";
    return;
  }
  const weather = await fetchWeather(geocode.latitude, geocode.longitude);
  updateCurrentWeather(geocode, weather);
}

async function init() {
  await loadWeather(DEFAULT_CITY);
}

init();
