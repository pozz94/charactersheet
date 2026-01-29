// lib/stores/languageStore.js
import { writable } from 'svelte/store';

const STORAGE_KEY = 'app-language';

function createLanguageStore() {
    const storedLang = localStorage.getItem(STORAGE_KEY) || 'en';
    const { subscribe, set } = writable(storedLang);

    return {
        subscribe,
        setLanguage: (lang) => {
            localStorage.setItem(STORAGE_KEY, lang);
            set(lang);
        },
        set: (lang) => {
            localStorage.setItem(STORAGE_KEY, lang);
            set(lang);
        }
    };
}

export const languageStore = createLanguageStore();