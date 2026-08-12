const GEO_API = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";
const DEFAULT_CITY = "Brazzaville";
const MAX_HISTORY = 5;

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

const DAYS_FR = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const DAYS_FR_SHORT = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

const HISTORICAL_API = "https://archive-api.open-meteo.com/v1/archive";

function showError(message) {
  const errorEl = document.getElementById("error");
  const messageEl = document.getElementById("error-message");
  messageEl.textContent = message;
  errorEl.hidden = false;
}

function hideError() {
  document.getElementById("error").hidden = true;
}

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem("datadash_history")) || [];
  } catch {
    return [];
  }
}

function saveToHistory(city) {
  const history = getHistory();
  const filtered = history.filter((c) => c.toLowerCase() !== city.toLowerCase());
  filtered.unshift(city);
  const limited = filtered.slice(0, MAX_HISTORY);
  localStorage.setItem("datadash_history", JSON.stringify(limited));
  renderHistory();
}

function renderHistory() {
  const history = getHistory();
  const list = document.getElementById("history-list");
  const section = document.getElementById("history");

  if (history.length === 0) {
    section.hidden = true;
    return;
  }

  section.hidden = false;
  list.innerHTML = history
    .map(
      (city) =>
        `<li><button type="button" class="history__tag" data-city="${city}">${city}</button></li>`
    )
    .join("");
}

async function fetchGeocode(city) {
  try {
    const response = await fetch(
      `${GEO_API}?name=${encodeURIComponent(city)}&count=1&language=fr`
    );
    if (!response.ok) {
      throw new Error(`Erreur réseau (${response.status})`);
    }
    const data = await response.json();
    if (!data.results || data.results.length === 0) {
      return { error: "not_found" };
    }
    return { data: data.results[0] };
  } catch (error) {
    console.error("Erreur geocoding :", error);
    return { error: "network" };
  }
}

async function fetchWeather(latitude, longitude) {
  try {
    const params = new URLSearchParams({
      latitude,
      longitude,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,wind_speed_10m_max",
      timezone: "auto",
    });
    const response = await fetch(`${WEATHER_API}?${params}`);
    if (!response.ok) {
      throw new Error(`Erreur réseau (${response.status})`);
    }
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

function formatTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

function updateForecast(daily) {
  if (!daily?.time) return;

  const list = document.getElementById("forecast-list");
  const forecastSection = document.getElementById("forecast");

  const days = daily.time.slice(0, 5);
  const codes = daily.weather_code.slice(0, 5);
  const maxTemps = daily.temperature_2m_max.slice(0, 5);
  const minTemps = daily.temperature_2m_min.slice(0, 5);

  forecastSection.hidden = days.length === 0;

  list.innerHTML = days
    .map((date, i) => {
      const d = new Date(date + "T12:00:00");
      const dayName = i === 0 ? "Auj." : DAYS_FR_SHORT[d.getDay()];
      const weatherInfo = getWeatherInfo(codes[i]);
      return `
        <div class="forecast__day">
          <p class="forecast__day-name">${dayName}</p>
          <p class="forecast__day-icon" aria-hidden="true">${weatherInfo.icon}</p>
          <p class="forecast__day-temps">
            ${Math.round(maxTemps[i])}°
            <span class="forecast__day-temp-min">${Math.round(minTemps[i])}°</span>
          </p>
        </div>
      `;
    })
    .join("");
}

function updateTomorrow(daily) {
  if (!daily?.time || daily.time.length < 2) {
    document.getElementById("tomorrow").hidden = true;
    return;
  }

  const tomorrowIndex = 1;
  const date = daily.time[tomorrowIndex];
  const code = daily.weather_code[tomorrowIndex];
  const maxTemp = daily.temperature_2m_max[tomorrowIndex];
  const minTemp = daily.temperature_2m_min[tomorrowIndex];
  const precipitation = daily.precipitation_probability_max?.[tomorrowIndex];
  const wind = daily.wind_speed_10m_max?.[tomorrowIndex];

  const d = new Date(date + "T12:00:00");
  const dayName = DAYS_FR[d.getDay()];
  const weatherInfo = getWeatherInfo(code);

  const details = [];
  if (precipitation !== undefined) details.push(`Précipitations: ${Math.round(precipitation)}%`);
  if (wind !== undefined) details.push(`Vent max: ${Math.round(wind)} km/h`);

  document.getElementById("tomorrow").hidden = false;
  document.getElementById("tomorrow-content").innerHTML = `
    <p class="tomorrow__icon" aria-hidden="true">${weatherInfo.icon}</p>
    <div class="tomorrow__info">
      <p class="tomorrow__day">${dayName}</p>
      <p class="tomorrow__desc">${weatherInfo.description}</p>
      <p class="tomorrow__temps">
        ${Math.round(maxTemp)}° / <span class="tomorrow__temp-min">${Math.round(minTemp)}°</span>
      </p>
      ${details.length > 0 ? `<p class="tomorrow__details">${details.join(" · ")}</p>` : ""}
    </div>
  `;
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
  document.getElementById("humidity").textContent = `${Math.round(current.relative_humidity_2m)}%`;
  document.getElementById("wind").textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  document.getElementById("pressure").textContent = `${Math.round(current.surface_pressure)} hPa`;

  const icon = document.getElementById("weather-icon");
  icon.textContent = weatherInfo.icon;
  icon.setAttribute("alt", weatherInfo.description);

  if (daily?.sunrise?.[0] && daily?.sunset?.[0]) {
    document.getElementById("sunrise").textContent = formatTime(daily.sunrise[0]);
    document.getElementById("sunset").textContent = `Coucher: ${formatTime(daily.sunset[0])}`;
  }

  updateForecast(daily);
  updateTomorrow(daily);
}

async function loadWeather(city) {
  hideError();

  const geocodeResult = await fetchGeocode(city);

  if (geocodeResult.error) {
    if (geocodeResult.error === "not_found") {
      showError(`Ville "${city}" introuvable. Vérifiez l'orthographe.`);
    } else {
      showError("Erreur de connexion. Vérifiez votre connexion internet.");
    }
    return;
  }

  const weather = await fetchWeather(geocodeResult.data.latitude, geocodeResult.data.longitude);

  if (!weather) {
    showError("Impossible de récupérer les données météo. Réessayez plus tard.");
    return;
  }

  updateCurrentWeather(geocodeResult.data, weather);
  saveToHistory(city);

  window.__currentGeocode = geocodeResult.data;
}

async function fetchHistorical(latitude, longitude, startDate, endDate) {
  try {
    const params = new URLSearchParams({
      latitude,
      longitude,
      start_date: startDate,
      end_date: endDate,
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum",
      timezone: "auto",
    });
    const response = await fetch(`${HISTORICAL_API}?${params}`);
    if (!response.ok) {
      throw new Error(`Erreur réseau (${response.status})`);
    }
    return await response.json();
  } catch (error) {
    console.error("Erreur historical :", error);
    return null;
  }
}

function updateHistoricalResult(data) {
  const resultEl = document.getElementById("historical-result");

  if (!data?.daily?.time || data.daily.time.length === 0) {
    resultEl.innerHTML = `<p class="widget__label">Aucune donnée pour cette période.</p>`;
    return;
  }

  const days = data.daily.time;
  const codes = data.daily.weather_code;
  const maxTemps = data.daily.temperature_2m_max;
  const minTemps = data.daily.temperature_2m_min;
  const precipitation = data.daily.precipitation_sum;

  const html = days
    .map((date, i) => {
      const d = new Date(date + "T12:00:00");
      const dayShort = `${d.getDate()}/${d.getMonth() + 1}`;
      const weatherInfo = getWeatherInfo(codes[i]);
      const rain = precipitation[i] > 0 ? `${precipitation[i].toFixed(1)} mm` : "";

      return `
        <div class="historical__day">
          <p class="historical__day-date">${dayShort}</p>
          <p class="historical__day-icon" aria-hidden="true">${weatherInfo.icon}</p>
          <p class="historical__day-temps">
            ${Math.round(maxTemps[i])}° / <span class="historical__day-temp-min">${Math.round(minTemps[i])}°</span>
          </p>
          ${rain ? `<p class="historical__day-rain">${rain}</p>` : ""}
        </div>
      `;
    })
    .join("");

  resultEl.innerHTML = `<div class="historical__grid">${html}</div>`;
}

function setupHistorical() {
  const form = document.getElementById("historical-form");
  const dateStart = document.getElementById("date-start");
  const dateEnd = document.getElementById("date-end");

  const today = new Date();
  const lastWeek = new Date(today);
  lastWeek.setDate(lastWeek.getDate() - 7);

  dateEnd.value = today.toISOString().split("T")[0];
  dateStart.value = lastWeek.toISOString().split("T")[0];

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!window.__currentGeocode) {
      showError("Veuillez d'abord rechercher une ville.");
      return;
    }

    const start = dateStart.value;
    const end = dateEnd.value;

    if (!start || !end) {
      showError("Veuillez sélectionner les deux dates.");
      return;
    }

    if (new Date(start) > new Date(end)) {
      showError("La date de début doit être avant la date de fin.");
      return;
    }

    hideError();

    const data = await fetchHistorical(
      window.__currentGeocode.latitude,
      window.__currentGeocode.longitude,
      start,
      end
    );

    if (!data) {
      showError("Impossible de récupérer l'historique. Réessayez plus tard.");
      return;
    }

    updateHistoricalResult(data);
  });
}

function setupTabs() {
  const tabs = document.querySelectorAll(".tabs__button");
  const panels = document.querySelectorAll(".tabs__panel");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.remove("tabs__button--active");
        t.setAttribute("aria-selected", "false");
      });
      panels.forEach((p) => {
        p.classList.remove("tabs__panel--active");
        p.hidden = true;
      });

      tab.classList.add("tabs__button--active");
      tab.setAttribute("aria-selected", "true");
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      panel.classList.add("tabs__panel--active");
      panel.hidden = false;
    });
  });
}

function setupSearch() {
  const form = document.getElementById("search-form");
  const input = document.getElementById("city-input");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const city = input.value.trim();
    if (city) {
      loadWeather(city);
      input.value = "";
    }
  });

  document.getElementById("history-list").addEventListener("click", (e) => {
    const tag = e.target.closest(".history__tag");
    if (tag) {
      loadWeather(tag.dataset.city);
    }
  });
}

async function init() {
  setupTabs();
  setupSearch();
  setupHistorical();
  renderHistory();
  await loadWeather(DEFAULT_CITY);
}

init();
