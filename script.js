// 1. Находим элементы на странице по их id
const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const statusText = document.getElementById("status");
const result = document.getElementById("result");

// API возвращает погоду числовым кодом, переводим его в слова
function describeWeather(code) {
  if (code === 0) return "Ясно";
  if (code <= 3) return "Облачно";
  if (code <= 48) return "Туман";
  if (code <= 57) return "Морось";
  if (code <= 67) return "Дождь";
  if (code <= 77) return "Снег";
  if (code <= 82) return "Ливень";
  if (code <= 86) return "Снегопад";
  return "Гроза";
}

// 2. Главная функция: получает погоду для города
async function getWeather(city) {
  statusText.textContent = "Загрузка...";
  result.hidden = true;

  try {
    // Запрос №1: по названию города узнаём координаты
    const geoUrl = "https://geocoding-api.open-meteo.com/v1/search?count=1&language=ru&name=" + encodeURIComponent(city);
    const geoResponse = await fetch(geoUrl);
    if (!geoResponse.ok) throw new Error("Ошибка сервера");
    const geoData = await geoResponse.json();

    if (!geoData.results) {
      statusText.textContent = "Город не найден";
      return;
    }
    const place = geoData.results[0];

    // Запрос №2: по координатам узнаём погоду
    const weatherUrl = "https://api.open-meteo.com/v1/forecast"
      + "?latitude=" + place.latitude
      + "&longitude=" + place.longitude
      + "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code"
      + "&wind_speed_unit=ms";
    const weatherResponse = await fetch(weatherUrl);
    if (!weatherResponse.ok) throw new Error("Ошибка сервера");
    const weatherData = await weatherResponse.json();
    const now = weatherData.current;

    // 3. Выводим данные на страницу
    document.getElementById("place").textContent = place.name + ", " + (place.country || "");
    document.getElementById("temp").textContent = Math.round(now.temperature_2m) + "°C";
    document.getElementById("description").textContent = describeWeather(now.weather_code);
    document.getElementById("details").textContent =
      "🌡️ Ощущается как: " + Math.round(now.apparent_temperature) + "°C\n" +
      "💧 Влажность: " + now.relative_humidity_2m + "%\n" +
      "💨 Ветер: " + now.wind_speed_10m + " м/с";

    statusText.textContent = "";
    result.hidden = false;
  } catch (error) {
    // Сюда попадаем, если нет интернета или сервер не отвечает
    statusText.textContent = "Не удалось загрузить погоду. Проверьте интернет.";
    console.error(error);
  }
}

// 4. Когда пользователь отправляет форму
form.addEventListener("submit", function (event) {
  event.preventDefault(); // чтобы страница не перезагружалась
  const city = cityInput.value.trim();
  if (city) getWeather(city);
});
