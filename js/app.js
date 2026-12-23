const weatherContent = document.getElementById('weather-content');
const cityName = document.getElementById('city-name');
const daysList = document.getElementById('days');

function formatDay(dateStr, index) {
    if (index === 0) return 'Сегодня';
    if (index === 1) return 'Завтра';
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
}

function renderWeather(name, data) {
    cityName.textContent = name;
    daysList.innerHTML = '';

    data.daily.time.forEach((day, i) => {
        const info = getWeatherInfo(data.daily.weather_code[i]);
        const max = Math.round(data.daily.temperature_2m_max[i]);
        const min = Math.round(data.daily.temperature_2m_min[i]);

        const card = document.createElement('div');
        card.className = 'day';
        card.innerHTML = `
            <p class="day__date">${formatDay(day, i)}</p>
            <div class="day__icon">${info.icon}</div>
            <p class="day__temp">${max}° / ${min}°</p>
            <p class="day__desc">${info.text}</p>
        `;
        daysList.append(card);
    });

    weatherContent.classList.remove('hidden');
}

async function loadWeather(city) {
    const data = await getWeather(city.lat, city.lon);
    renderWeather(city.name, data);
}

function getPosition() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Геолокация не поддерживается'));
            return;
        }
        navigator.geolocation.getCurrentPosition(resolve, reject);
    });
}

async function init() {
    try {
        const position = await getPosition();
        const city = {
            name: 'Текущее местоположение',
            lat: position.coords.latitude,
            lon: position.coords.longitude
        };
        loadWeather(city);
    } catch (err) {
        console.log('Нет доступа к геолокации:', err.message);
    }
}

init();
