// lib/stores/optionsStore.js
import { writable } from 'svelte/store';

const STORAGE_KEY = 'app-options';

const defaultOptions = {
    deathSavesMode: 'precise', // 'precise' or 'classic'
    // Add more options here as needed
};

function createOptionsStore() {
    // Load from localStorage or use defaults
    const storedOptions = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const initialOptions = { ...defaultOptions, ...storedOptions };
    
    const { subscribe, set, update } = writable(initialOptions);

    return {
        subscribe,
        setOption: (key, value) => {
            update(options => {
                const newOptions = { ...options, [key]: value };
                localStorage.setItem(STORAGE_KEY, JSON.stringify(newOptions));
                return newOptions;
            });
        },
        reset: () => {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultOptions));
            set(defaultOptions);
        }
    };
}

export const optionsStore = createOptionsStore();