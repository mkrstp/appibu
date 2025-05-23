const STORAGE_KEY = 'stokBarang';

export function getBarang() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

export function simpanBarang(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}