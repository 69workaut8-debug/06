// ==================================
// 1. DOM ЭЛЕМЕНТТЕРИН АЛУУ
// ==================================

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const weatherIcon = document.getElementById("weatherIcon");

const weatherBox = document.getElementById("weather");
const message = document.getElementById("message");
const forecastBox = document.getElementById("forecast");

const citiesBox = document.getElementById("cities");
const historyBox = document.getElementById("history");
const warmDaysBox = document.getElementById("warmDays");
const updateTime = document.getElementById("updateTime");


// ==================================
// 2. ӨЗГӨРМӨЛӨР ЖАНА МАССИВДЕР
// ==================================

let lastCity = localStorage.getItem("lastCity") || "";

let cities = ["Бишкек", "Ош", "Жалал-Абад"];

// 1-ТАПШЫРМА: forEach()
cities.forEach(function(city) {
    citiesBox.innerHTML += `<p>📍 ${city}</p>`;
});


// Аба ырайынын коддору
const weatherDescriptions = {
    0: { text: "Ачык асман", icon: "☀️" },
    1: { text: "Негизинен ачык", icon: "🌤️" },
    2: { text: "Булуттуу", icon: "⛅" },
    3: { text: "Толук булуттуу", icon: "☁️" },
    45: { text: "Туман", icon: "🌫️" },
    48: { text: "Туман", icon: "🌫️" },
    51: { text: "Жеңил себелеген жамгыр", icon: "🌦️" },
    53: { text: "Жамгыр", icon: "🌧️" },
    55: { text: "Катуу себелеген жамгыр", icon: "🌧️" },
    61: { text: "Жеңил жамгыр", icon: "🌧️" },
    63: { text: "Жамгыр", icon: "🌧️" },
    65: { text: "Нөшөрлүү жамгыр", icon: "🌧️" },
    71: { text: "Жеңил кар", icon: "🌨️" },
    73: { text: "Кар", icon: "❄️" },
    75: { text: "Калың кар", icon: "❄️" },
    80: { text: "Жамгыр жаашы мүмкүн", icon: "🌦️" },
    81: { text: "Жамгыр", icon: "🌧️" },
    82: { text: "Катуу жамгыр", icon: "⛈️" },
    95: { text: "Күн күркүрөө", icon: "⛈️" },
    96: { text: "Бурганак", icon: "⛈️" },
    99: { text: "Катуу бороон", icon: "⛈️" }
};


// ==================================
// 3. КАБАР ЧЫГАРУУ
// ==================================

function showMessage(text) {
    message.textContent = text;
}


// ==================================
// 4. ШААРДЫ ИЗДӨӨ
// ==================================

async function getWeather(city, saveHistory = true) {

    try {

        if (city.trim() === "") {
            throw new Error("Шаардын атын жазыңыз!");
        }

        showMessage("Маалымат жүктөлүүдө...");
        weatherBox.classList.add("hidden");
        forecastBox.innerHTML = "";

        // Шаардын координаталарын алуу
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ky&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Шаарды издөөдө ката кетти!");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("Мындай шаар табылган жок!");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Аба ырайын алуу
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Аба ырайын алуу мүмкүн болгон жок!");
        }

        const data = await weatherResponse.json();

        // Маалыматты экранга чыгаруу
        displayWeather(location, data);

        // Акыркы шаарды сактоо
        lastCity = location.name;
        localStorage.setItem("lastCity", lastCity);

        // 3-ТАПШЫРМА: Изделген шаарларды сактоо
        if (saveHistory) {
            saveCityHistory(location.name);
        }

        showMessage("");

    } catch (error) {

        showMessage(error.message);

    }
}


// ==================================
// 5. 2-ТАПШЫРМА: ТЕМПЕРАТУРАНЫ ТЕКШЕРҮҮ
// ==================================

function checkTemperature(temp) {

    if (temp < 0) {
        return "Суук";
    } else {
        return "Жылуу";
    }

}


// ==================================
// 6. АБА ЫРАЙЫН ЭКРАНГА ЧЫГАРУУ
// ==================================

function displayWeather(location, data) {

    const current = data.current;

    const weatherInfo =
        weatherDescriptions[current.weather_code] ||
        { text: "Аба ырайы белгисиз", icon: "🌡️" };

    cityName.textContent =
        `${location.name}, ${location.country}`;

    temperature.textContent =
        `${Math.round(current.temperature_2m)}°C`;

    // Температураны текшерүү
    const status = checkTemperature(current.temperature_2m);

    description.textContent =
        `${weatherInfo.text} - ${status}`;

    description.className =
        current.temperature_2m < 0 ? "cold" : "warm";

    weatherIcon.textContent = weatherInfo.icon;

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    wind.textContent =
        `${current.wind_speed_10m} км/саат`;

    weatherBox.classList.remove("hidden");

    // 5 күндүк маалымат
    displayForecast(data.daily);

    // 4-ТАПШЫРМА: 20 градустан жогору күндөр
    displayWarmDays(data.daily);

}


// ==================================
// 7. 5 КҮНДҮК АБА ЫРАЙЫ
// ==================================

function displayForecast(daily) {

    const days = daily.time.map((date, index) => {

        return {
            date: date,
            max: daily.temperature_2m_max[index],
            min: daily.temperature_2m_min[index],
            code: daily.weather_code[index]
        };

    });

    forecastBox.innerHTML =
        "<h2>📅 5 күндүк божомол</h2>";

    days.forEach(day => {

        const info =
            weatherDescriptions[day.code] ||
            { text: "Белгисиз", icon: "🌡️" };

        const card = document.createElement("div");

        card.classList.add("forecast-card");

        card.innerHTML = `
            <p>${day.date}</p>
            <h2>${info.icon}</h2>
            <p>${info.text}</p>
            <p>${Math.round(day.min)}°C / ${Math.round(day.max)}°C</p>
        `;

        forecastBox.append(card);

    });

}


// ==================================
// 8. 3-ТАПШЫРМА: LOCALSTORAGE
// ==================================

function saveCityHistory(city) {

    let history =
        JSON.parse(localStorage.getItem("cityHistory")) || [];

    // Бир шаарды кайра-кайра кайталабоо
    history = history.filter(item => item !== city);

    history.unshift(city);

    // Акыркы 10 шаарды гана сактоо
    history = history.slice(0, 10);

    localStorage.setItem(
        "cityHistory",
        JSON.stringify(history)
    );

    showHistory();

}


// Сакталган шаарларды экранга чыгаруу
function showHistory() {

    let history =
        JSON.parse(localStorage.getItem("cityHistory")) || [];

    historyBox.innerHTML = "";

    if (history.length === 0) {
        historyBox.innerHTML = "<p>Азырынча шаар изделе элек.</p>";
        return;
    }

    history.forEach(city => {

        historyBox.innerHTML += `<p>🔍 ${city}</p>`;

    });

}

showHistory();


// ==================================
// 9. 4-ТАПШЫРМА: FILTER()
// ==================================

function displayWarmDays(daily) {

    warmDaysBox.innerHTML = "";

    const warmDays = daily.time.map((date, index) => {

        return {
            date: date,
            max: daily.temperature_2m_max[index]
        };

    }).filter(day => day.max > 20);

    if (warmDays.length === 0) {
        warmDaysBox.innerHTML =
            "<p>20°C жогору күндөр жок.</p>";
        return;
    }

    warmDays.forEach(day => {

        warmDaysBox.innerHTML += `
            <p>☀️ ${day.date} - ${Math.round(day.max)}°C</p>
        `;

    });

}


// ==================================
// 10. ИЗДӨӨ БАСКЫЧЫ
// ==================================

searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    getWeather(city);

});


// Enter басканда издөө
cityInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        getWeather(cityInput.value.trim());
    }

});


// ==================================
// 11. МУРУНКУ ШААРДЫ КАЙРА АЧУУ
// ==================================

if (lastCity) {

    cityInput.value = lastCity;

    getWeather(lastCity, false);

}


// ==================================
// 12. 5-ТАПШЫРМА: SETINTERVAL()
// ==================================

// Ар бир 5 мүнөт сайын аба ырайын жаңылоо

setInterval(() => {

    if (lastCity) {

        getWeather(lastCity, false);

        updateTime.textContent =
            "Акыркы жаңылануу: " +
            new Date().toLocaleTimeString("ky-KG");

    }

}, 300000);