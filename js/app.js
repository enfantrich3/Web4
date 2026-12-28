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
const suggestionsList = document.getElementById('suggestions');
const tabsList = document.getElementById('tabs');
const addCityBtn = document.getElementById('add-city-btn');
const refreshBtn = document.getElementById('refresh-btn');

let cities = [];
let activeIndex = 0;
let selectedCity = null;
let searchTimer = null;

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
        if (city !== cities[activeIndex]) return;
        renderWeather(city.name, data);
    } catch (err) {
        if (city !== cities[activeIndex]) return;
        showError('Не удалось загрузить прогноз. Проверьте подключение к интернету');
    }
}

function getPosition() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Геолокация не поддерживается'));
            return;
        }
        const timer = setTimeout(() => reject(new Error('Нет ответа')), 10000);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                clearTimeout(timer);
                resolve(position);
            },
            (err) => {
                clearTimeout(timer);
                reject(err);
            }
        );
    });
}

function openModal() {
    cityInput.value = '';
    setCityError('');
    selectedCity = null;
    hideSuggestions();
    modal.classList.remove('hidden');
    cityInput.focus();
}

function closeModal() {
    modal.classList.add('hidden');
}

closeModalBtn.addEventListener('click', closeModal);

function hideSuggestions() {
    suggestionsList.innerHTML = '';
    suggestionsList.classList.add('hidden');
}

function getCityLabel(city) {
    return [city.name, city.admin1, city.country].filter(Boolean).join(', ');
}

function showSuggestions(cities) {
    suggestionsList.innerHTML = '';
    if (cities.length === 0) {
        hideSuggestions();
        return;
    }

    cities.forEach(city => {
        const item = document.createElement('li');
        item.className = 'suggestions__item';
        item.textContent = getCityLabel(city);
        item.addEventListener('click', () => {
            selectedCity = city;
            cityInput.value = city.name;
            hideSuggestions();
        });
        suggestionsList.append(item);
    });

    suggestionsList.classList.remove('hidden');
}

cityInput.addEventListener('input', () => {
    selectedCity = null;
    setCityError('');
    clearTimeout(searchTimer);

    const text = cityInput.value.trim();
    if (text.length < 2) {
        hideSuggestions();
        return;
    }

    searchTimer = setTimeout(async () => {
        try {
            const cities = await searchCities(text);
            showSuggestions(cities);
        } catch (err) {
            hideSuggestions();
        }
    }, 300);
});

document.addEventListener('click', (e) => {
    if (!cityForm.contains(e.target)) {
        hideSuggestions();
    }
});

function setCityError(message) {
    cityError.textContent = message;
    cityInput.classList.toggle('city-form__input--error', message !== '');
}

cityForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = cityInput.value.trim();

    if (text === '') {
        setCityError('Введите название города');
        return;
    }

    let found = selectedCity;
    if (!found) {
        try {
            const results = await searchCities(text);
            found = results.find(city => city.name.toLowerCase() === text.toLowerCase());
        } catch (err) {
            setCityError('Не удалось проверить город, попробуйте еще раз');
            return;
        }
    }

    if (!found) {
        setCityError('Такой город не найден. Выберите город из списка');
        return;
    }

    const exists = cities.some(city => city.lat === found.latitude && city.lon === found.longitude);
    if (exists) {
        setCityError('Этот город уже добавлен');
        return;
    }

    closeModal();
    addCity({ name: found.name, lat: found.latitude, lon: found.longitude });
});

function renderTabs() {
    tabsList.innerHTML = '';
    cities.forEach((city, index) => {
        const tab = document.createElement('li');
        tab.className = 'tabs__item';
        if (index === activeIndex) {
            tab.classList.add('tabs__item--active');
        }
        tab.textContent = city.name;
        tab.addEventListener('click', () => selectCity(index));

        if (index > 0) {
            const removeBtn = document.createElement('button');
            removeBtn.className = 'tabs__remove';
            removeBtn.type = 'button';
            removeBtn.textContent = '×';
            removeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                removeCity(index);
            });
            tab.append(removeBtn);
        }

        tabsList.append(tab);
    });
}

function selectCity(index) {
    if (index === activeIndex) return;
    activeIndex = index;
    saveState(cities, activeIndex);
    renderTabs();
    loadWeather(cities[activeIndex]);
}

function removeCity(index) {
    cities.splice(index, 1);
    if (activeIndex >= index) {
        activeIndex = Math.max(activeIndex - 1, 0);
    }
    saveState(cities, activeIndex);
    renderTabs();
    loadWeather(cities[activeIndex]);
}

function addCity(city) {
    cities.push(city);
    activeIndex = cities.length - 1;
    saveState(cities, activeIndex);
    renderTabs();
    loadWeather(city);
}

addCityBtn.addEventListener('click', openModal);

refreshBtn.addEventListener('click', async () => {
    if (cities.length === 0) {
        init();
        return;
    }
    refreshBtn.disabled = true;
    await loadWeather(cities[activeIndex]);
    refreshBtn.disabled = false;
});

async function init() {
    const saved = loadState();
    if (saved) {
        cities = saved.cities;
        activeIndex = saved.activeIndex < cities.length ? saved.activeIndex : 0;
        renderTabs();
        loadWeather(cities[activeIndex]);
        return;
    }

    showLoading();
    try {
        const position = await getPosition();
        addCity({
            name: 'Текущее местоположение',
            lat: position.coords.latitude,
            lon: position.coords.longitude
        });
    } catch (err) {
        showError('Нет доступа к геолокации. Введите город вручную');
        openModal();
    }
}

init();
