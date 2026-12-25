const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';

async function getWeather(lat, lon) {
    const params = new URLSearchParams({
        latitude: lat,
        longitude: lon,
        daily: 'weather_code,temperature_2m_max,temperature_2m_min',
        timezone: 'auto',
        forecast_days: 3
    });

    const response = await fetch(`${WEATHER_URL}?${params}`);
    if (!response.ok) {
        throw new Error('Ошибка сервера: ' + response.status);
    }
    return response.json();
}

function getWeatherInfo(code) {
    if (code === 0) return { icon: '☀️', text: 'Ясно' };
    if (code <= 2) return { icon: '⛅', text: 'Переменная облачность' };
    if (code === 3) return { icon: '☁️', text: 'Пасмурно' };
    if (code === 45 || code === 48) return { icon: '🌫️', text: 'Туман' };
    if (code >= 51 && code <= 57) return { icon: '🌦️', text: 'Морось' };
    if (code >= 61 && code <= 67) return { icon: '🌧️', text: 'Дождь' };
    if (code >= 71 && code <= 77) return { icon: '❄️', text: 'Снег' };
    if (code >= 80 && code <= 82) return { icon: '🌧️', text: 'Ливень' };
    if (code === 85 || code === 86) return { icon: '🌨️', text: 'Снегопад' };
    if (code >= 95) return { icon: '⛈️', text: 'Гроза' };
    return { icon: '🌡️', text: 'Нет данных' };
}

async function searchCities(name) {
    const params = new URLSearchParams({
        name: name,
        count: 10,
        language: 'ru',
        format: 'json'
    });

    const response = await fetch(`${GEO_URL}?${params}`);
    if (!response.ok) {
        throw new Error('Ошибка сервера: ' + response.status);
    }
    const data = await response.json();
    if (!data.results) return [];
    return data.results.filter(item => item.feature_code && item.feature_code.startsWith('PPL'));
}
