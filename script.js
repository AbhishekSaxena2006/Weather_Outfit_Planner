const searchInput = document.querySelector(".search-input");
const locationButton = document.querySelector(".location-button");
const currentWeatherDiv = document.querySelector(".current-weather");
const hourlyWeatherDiv = document.querySelector(".hourly-weather .weather-list");
const outfitEmoji = document.getElementById("outfitEmoji");
const outfitSuggestion = document.getElementById("outfitSuggestion");
const outfitTags = document.getElementById("outfitTags");
const cityLabel = document.querySelector(".city-label");

const API_KEY = "3d456bf1fb054bc68d2173424262003";

// Weather code -> icon mapping 
const weatherCodes = {
    clear: [1000],
    clouds: [1003, 1006, 1009],
    mist: [1030, 1135, 1147],
    rain: [1063, 1150, 1153, 1168, 1171, 1180, 1183, 1198, 1201, 1240, 1242, 1246, 1273, 1276],
    modeate_heavy_rain: [1186, 1189, 1192, 1195, 1243, 1246],
    snow: [1066, 1069, 1072, 1114, 1117, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1249, 1252, 1255, 1258, 1261, 1264, 1279, 1282],
    thunder: [1087, 1279, 1282],
    thunder_rain: [1273, 1276],
};

//  OUTFIT SUGGESTION LOGIC
// Based on temperature (°C) and weather condition
const getOutfitSuggestion = (tempC, conditionCode) => {

    // Check if it's raining or thundering
    const isRaining = [
        ...weatherCodes.rain,
        ...weatherCodes.modeate_heavy_rain,
        ...weatherCodes.thunder_rain
    ].includes(conditionCode);

    const isSnowing = weatherCodes.snow.includes(conditionCode);
    const isThunder = weatherCodes.thunder.includes(conditionCode);

    // --- Very Cold: below 5°C ---
    if (tempC < 5) {
        return {
            emoji: "🧥❄️",
            text: "It's freezing outside! Bundle up with a heavy coat, thermal innerwear, and warm boots.",
            tags: ["Heavy Coat", "Thermals", "Warm Boots", "Gloves", "Woolen Cap"]
        };

    // --- Cold: 5–14°C ---
    } else if (tempC < 15) {
        if (isRaining) {
            return {
                emoji: "🧥🌧️",
                text: "Cold and rainy! Wear a warm jacket with a waterproof layer. Don't forget your umbrella.",
                tags: ["Warm Jacket", "Waterproof Layer", "Umbrella", "Closed Shoes"]
            };
        } else {
            return {
                emoji: "🧣🧥",
                text: "It's quite cold. A sweater or jacket with jeans and a scarf will keep you warm.",
                tags: ["Jacket / Sweater", "Jeans", "Scarf", "Closed Shoes"]
            };
        }

    // --- Mild: 15–24°C ---
    } else if (tempC < 25) {
        if (isRaining) {
            return {
                emoji: "🌧️☂️",
                text: "Mild but rainy. A light jacket or hoodie with an umbrella is perfect.",
                tags: ["Light Jacket", "Jeans", "Umbrella", "Waterproof Shoes"]
            };
        } else {
            return {
                emoji: "👕😊",
                text: "Nice and comfortable weather! A T-shirt with jeans or light trousers is ideal.",
                tags: ["T-shirt", "Jeans / Trousers", "Sneakers"]
            };
        }
    // --- Warm: 25–34°C ---
    } else if (tempC < 35) {
        if (isRaining) {
            return {
                emoji: "🌦️☂️",
                text: "Warm and rainy. Wear light, breathable clothes and keep an umbrella handy.",
                tags: ["Light Clothes", "Umbrella", "Sandals or Waterproof Shoes"]
            };
        } else {
            return {
                emoji: "😎👕",
                text: "It's warm and pleasant. Go for light, breathable clothing — a T-shirt and shorts work great!",
                tags: ["T-shirt", "Shorts / Light Trousers", "Sandals / Sneakers"]
            };
        }

    // --- Very Hot: 35°C and above ---
    } else {
        if (isRaining) {
            return {
                emoji: "🥵🌧️",
                text: "Hot and rainy! Wear minimal, breathable clothes and use an umbrella or raincoat.",
                tags: ["Light Cotton Clothes", "Umbrella", "Sandals"]
            };
        } else {
            return {
                emoji: "🥵☀️",
                text: "It's very hot outside! Wear minimal, light cotton clothes and stay hydrated. Avoid direct sun.",
                tags: ["Cotton T-shirt", "Shorts", "Sunglasses", "Sunscreen", "Water Bottle"]
            };
        }
    }
};

// Display outfit suggestion on the page
const displayOutfit = (tempC, conditionCode) => {
    const outfit = getOutfitSuggestion(tempC, conditionCode);

    outfitEmoji.textContent = outfit.emoji;
    outfitSuggestion.textContent = outfit.text;

    // Create tag badges
    outfitTags.innerHTML = outfit.tags
        .map(tag => `<span class="outfit-tag">${tag}</span>`)
        .join("");
};

// Hourly forecast display 
const displayHourlyForecast = (hourlyData) => {
    const currentHour = new Date().setMinutes(0, 0, 0);
    const next24Hours = currentHour + 24 * 60 * 60 * 1000;

    const next24HoursData = hourlyData.filter(({ time }) => {
        const forecastTime = new Date(time).getTime();
        return forecastTime >= currentHour && forecastTime <= next24Hours;
    });

    hourlyWeatherDiv.innerHTML = next24HoursData.map(item => {
        const temperature = Math.floor(item.temp_c);
        const time = item.time.split(" ")[1].substring(0, 5);
        const weatherIcon = Object.keys(weatherCodes).find(
            icon => weatherCodes[icon].includes(item.condition.code)
        );

        return `<li class="weather-item">
                    <p class="time">${time}</p>
                    <img src="icons/${weatherIcon}.svg" class="weather-icon">
                    <p class="temperature">${temperature}°</p>
                </li>`;
    }).join("");
};

// Main: fetch weather from API
const getWeatherDetails = async (API_URL) => {
    window.innerWidth <= 768 && searchInput.blur();
    document.body.classList.remove("show-no-results");

    try {
        const response = await fetch(API_URL);
        const data = await response.json();

        // Extract weather info
        const temperature = Math.floor(data.current.temp_c);
        const description = data.current.condition.text;
        const conditionCode = data.current.condition.code;
        const weatherIcon = Object.keys(weatherCodes).find(
            icon => weatherCodes[icon].includes(conditionCode)
        );

        // Update current weather display
        currentWeatherDiv.querySelector(".weather-icon").src = `icons/${weatherIcon}.svg`;
        currentWeatherDiv.querySelector(".temperature").innerHTML = `${temperature}<span>°C</span>`;
        currentWeatherDiv.querySelector(".description").innerText = description;

        // Update city name
        const cityName = [data.location.name, data.location.region, data.location.country]
            .filter(Boolean)
            .join(", ");
        cityLabel.textContent = cityName;
        searchInput.value = cityName;

        //  Show outfit suggestion
        displayOutfit(temperature, conditionCode);

        // Hourly forecast
        const combinedHourlyData = [
            ...data.forecast.forecastday[0].hour,
            ...data.forecast.forecastday[1].hour
        ];
        displayHourlyForecast(combinedHourlyData);

    } catch (error) {
        document.body.classList.add("show-no-results");
    }
};

// Weather request builder
const setupWeatherRequest = (cityName) => {
    const API_URL = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${cityName}&days=2`;
    getWeatherDetails(API_URL);
};

// Search on Enter key
searchInput.addEventListener("keyup", (e) => {
    const cityName = searchInput.value.trim();
    if (e.key === "Enter" && cityName) {
        setupWeatherRequest(cityName);
    }
});

// Location button
locationButton.addEventListener("click", () => {
    navigator.geolocation.getCurrentPosition(
        position => {
            const { latitude, longitude } = position.coords;
            const API_URL = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${latitude},${longitude}&days=2`;
            getWeatherDetails(API_URL);
        },
        () => {
            alert("Location access denied. Please enable permission to use this feature.");
        }
    );
});

// Default city on load
setupWeatherRequest("bareilly");
