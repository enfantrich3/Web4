const weatherContent = document.getElementById('weather-content');
const cityName = document.getElementById('city-name');
const daysList = document.getElementById('days');
const loader = document.getElementById('loader');
const errorBlock = document.getElementById('error');
const errorText = document.getElementById('error-text');
const modal = document.getElementById('modal');
const cityForm = document.getElementById('city-form');
const cityInput = document.getElementById('city-input');
const cityError = document.getElementById('city-error');
const closeModalBtn = document.getElementById('close-modal');

function showLoading() {
    loader.classList.remove('hidden');
    errorBlock.classList.add('hidden');
    weatherContent.classList.add('hidden');
}

function showError(message) {
    errorText.textContent = message;
    errorBlock.classList.remove('hidden');
    loader.classList.add('hidden');
    weatherContent.classList.add('hidden');
}

function formatDay(dateStr, index) {
    if (index === 0) return 'Сегодня';
    if (index === 1) return 'Завтра';
    const date = new Date(dateStr + 'T00:00');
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

    loader.classList.add('hidden');
    errorBlock.classList.add('hidden');
    weatherContent.classList.remove('hidden');
}

async function loadWeather(city) {
    showLoading();
    try {
        const data = await getWeather(city.lat, city.lon);
        renderWeather(city.name, data);
    } catch (err) {
        showError('Не удалось загрузить прогноз. Проверьте подключение к интернету');
    }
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

function openModal() {
    cityInput.value = '';
    cityError.textContent = '';
    modal.classList.remove('hidden');
    cityInput.focus();
}

function closeModal() {
    modal.classList.add('hidden');
}

closeModalBtn.addEventListener('click', closeModal);

cityForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const results = await searchCities(cityInput.value.trim());
    const found = results[0];
    closeModal();
    loadWeather({ name: found.name, lat: found.latitude, lon: found.longitude });
});

async function init() {
    showLoading();
    try {
        const position = await getPosition();
        const city = {
            name: 'Текущее местоположение',
            lat: position.coords.latitude,
            lon: position.coords.longitude
        };
        loadWeather(city);
    } catch (err) {
        showError('Нет доступа к геолокации. Введите город вручную');
        openModal();
    }
}

init();
