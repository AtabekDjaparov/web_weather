const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const statusText = document.getElementById("status");
const result = document.getElementById("result");

function describeWeather(code) {
  if (code === 0) return "Clear";
  if (code <= 3) return "Cloud";
  if (code <= 48) return "Foggy";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rainfall";
  if (code <= 86) return "Snowfall";
  return "Storm";
}

async function getWeather(city) {
  statusText.textContent = "Loading...";
  result.hidden = true;

  try {
    const geoResponse = await fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&name=" + encodeURIComponent(city));
    if (!geoResponse.ok) throw new Error("Server error");
    const geoData = await geoResponse.json();

    if (!geoData.results) {
      statusText.textContent = "City not found";
      return;
    }
    const place = geoData.results[0];

    const weatherUrl = "https://api.open-meteo.com/v1/forecast"
      + "?latitude=" + place.latitude
      + "&longitude=" + place.longitude
      + "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code"
      + "&wind_speed_unit=ms";
    const weatherResponse = await fetch(weatherUrl);
    if (!weatherResponse.ok) throw new Error("Server error");
    const weatherData = await weatherResponse.json();
    const now = weatherData.current;

    document.getElementById("place").textContent = place.name + ", " + (place.country || "");
    document.getElementById("temp").textContent = Math.round(now.temperature_2m) + "°C";
    document.getElementById("description").textContent = describeWeather(now.weather_code);
    document.getElementById("details").textContent =
      "Feels like: " + Math.round(now.apparent_temperature) + "°C\n" +
      "Humidity: " + now.relative_humidity_2m + "%\n" +
      "Wind: " + now.wind_speed_10m + " m/s";

    statusText.textContent = "";
    result.hidden = false;
  } catch (error) {
    statusText.textContent = "Unable to load the weather. Check your internet connection.";
    console.error(error);
  }
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (city) getWeather(city);
});
