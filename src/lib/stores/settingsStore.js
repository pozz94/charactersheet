import { writable } from 'svelte/store';

const SETTINGS_KEY = 'app-settings';

function createSettingsStore() {
    const storedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    const { subscribe, set, update } = writable(storedSettings);

    return {
        subscribe,
        update,
        setGithubToken: (token) => {
            update(settings => {
                const newSettings = { ...settings, githubToken: token };
                localStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
                return newSettings;
            });
        },
        clearGithubToken: () => {
            update(settings => {
                const { githubToken, ...rest } = settings;
                localStorage.setItem(SETTINGS_KEY, JSON.stringify(rest));
                return rest;
            });
        }
    };
}

export const settingsStore = createSettingsStore();