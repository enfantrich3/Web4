const STORAGE_KEY = 'weather-app';

function saveState(cities, activeIndex) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ cities, activeIndex }));
}

function loadState() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (data && Array.isArray(data.cities) && data.cities.length > 0) {
            return data;
        }
    } catch (err) {
        localStorage.removeItem(STORAGE_KEY);
    }
    return null;
}
