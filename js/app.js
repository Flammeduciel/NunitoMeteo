const API_KEY = "1fdaf89219d6aec77ff971850770cba2";
const DEFAULT_CITY = "Brazzaville";
const API_BASE = "https://api.openweathermap.org/data/2.5";

async function fetchWeather(city) {
  try {
    const response = await fetch(
      `${API_BASE}/weather?q=${city}&appid=${API_KEY}&units=metric&lang=fr`
    );
    if (!response.ok) {
      throw new Error(`Ville non trouvée (${response.status})`);
    }
    return await response.json();
  } catch (error) {
    console.error("Erreur lors de la récupération des données :", error);
    return null;
  }
}

function updateDashboard(data) {
  if (!data) return;

  document.getElementById("temperature").textContent = `${Math.round(data.main.temp)}°C`;
  document.getElementById("city-name").textContent = data.name;
  document.getElementById("description").textContent = data.weather[0].description;
  document.getElementById("humidity").textContent = `${data.main.humidity}%`;
  document.getElementById("wind").textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;

  const icon = document.getElementById("weather-icon");
  icon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  icon.alt = data.weather[0].description;

  const sunrise = new Date(data.sys.sunrise * 1000);
  const sunset = new Date(data.sys.sunset * 1000);
  document.getElementById("local-time").textContent =
    `Lever: ${sunrise.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} | Coucher: ${sunset.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
}

async function init() {
  const data = await fetchWeather(DEFAULT_CITY);
  updateDashboard(data);
}

init();
