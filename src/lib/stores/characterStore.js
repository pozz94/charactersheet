// lib/stores/characterStore.js
import { writable } from 'svelte/store';
import { characterDefaults } from '../data/characterSheet';
import { calculateModifier, formatModifier, SKILL_ABILITIES } from '../utils/dndUtils';
import { deepMerge } from '../utils/deepMerge';
import { v4 as uuidv4 } from 'uuid';
import { settingsStore } from './settingsStore';
import { GitHubService } from '../services/GitHubService';

const STORAGE_KEY = 'dnd-characters';
const MACHINE_ID_KEY = 'dnd-machine-id';

function debounce(fn, ms) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), ms);
    };
}

function slugify(name) {
    return name.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

function calculateStats(character) {
    const newChar = JSON.parse(JSON.stringify(character));
    const proficiencyBonus = parseInt(newChar.attributes?.proficiencyBonus) || 0;

    if (!newChar.attributes) newChar.attributes = {};
    if (!newChar.attributes.scores) newChar.attributes.scores = {};
    if (!newChar.attributes.savingThrows) newChar.attributes.savingThrows = {};
    if (!newChar.attributes.skills) newChar.attributes.skills = {};
    if (!newChar.combat) newChar.combat = {};

    // Calculate ability modifiers and saving throws
    Object.keys(characterDefaults.attributes.scores).forEach(ability => {
        if (!newChar.attributes.scores[ability]) {
            newChar.attributes.scores[ability] = { score: '10', modifier: '+0' };
        }

        const score = newChar.attributes.scores[ability].score;
        const mod = calculateModifier(score);
        newChar.attributes.scores[ability].modifier = formatModifier(mod);

        if (!newChar.attributes.savingThrows[ability]) {
            newChar.attributes.savingThrows[ability] = { value: '+0', proficient: false };
        }

        const saveThrowMod = mod + (newChar.attributes.savingThrows[ability].proficient ? proficiencyBonus : 0);
        newChar.attributes.savingThrows[ability].value = formatModifier(saveThrowMod);
    });

    // Calculate skill bonuses with expertise
    Object.keys(SKILL_ABILITIES).forEach(skill => {
        if (!newChar.attributes.skills[skill]) {
            newChar.attributes.skills[skill] = { value: '+0', proficient: false, expertise: false };
        }

        const ability = SKILL_ABILITIES[skill];
        const abilityMod = calculateModifier(newChar.attributes.scores[ability].score);
        const profBonus = proficiencyBonus * (newChar.attributes.skills[skill].expertise ? 2 :
            newChar.attributes.skills[skill].proficient ? 1 : 0);
        const skillMod = abilityMod + profBonus;
        newChar.attributes.skills[skill].value = formatModifier(skillMod);
    });

    // Calculate passive perception (now including expertise)
    const wisdomMod = calculateModifier(newChar.attributes.scores.wisdom.score);
    const perceptionSkill = newChar.attributes.skills.perception;
    const perceptionBonus = proficiencyBonus * (perceptionSkill.expertise ? 2 :
        perceptionSkill.proficient ? 1 : 0);
    const passivePerception = 10 + wisdomMod + perceptionBonus;
    newChar.attributes.passivePerception = passivePerception.toString();

    // Calculate initiative (based on dexterity)
    const dexMod = calculateModifier(newChar.attributes.scores.dexterity.score);
    newChar.combat.initiative = formatModifier(dexMod);

    return newChar;
}

function createCharacterStore() {
    // Get or create machine ID
    let machineId = localStorage.getItem(MACHINE_ID_KEY);
    if (!machineId) {
        machineId = uuidv4();
        localStorage.setItem(MACHINE_ID_KEY, machineId);
    }

    // Load and update characters with machineId
    const storedCharacters = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    Object.values(storedCharacters).forEach(char => {
        if (!char.machineId) {
            char.machineId = machineId;
        }
    });

    const { subscribe, set, update } = writable({ characters: storedCharacters });

    // Create debounced sync function
    const debouncedSync = debounce(async () => {
        let token;
        settingsStore.update(settings => token = settings.githubToken);
        const gistId = localStorage.getItem('github_gist_id');
        if (token) {
            try {
                await store.syncWithGithub(token, gistId);
            } catch (error) {
                console.error('Auto-sync failed:', error);
            }
        }
    }, 5000);

    const store = {
        subscribe,
        addCharacter: (name) => {
            const slug = slugify(name);
            update(state => {
                if (state.characters[slug]) {
                    throw new Error('Character with this name already exists');
                }
                const newCharacter = {
                    ...characterDefaults,
                    header: { ...characterDefaults.header, name },
                    slug,
                    lastModified: Date.now(),
                    uuid: uuidv4(),
                    machineId
                };
                const calculatedCharacter = calculateStats(newCharacter);
                const newState = {
                    characters: {
                        ...state.characters,
                        [slug]: calculatedCharacter
                    }
                };
                localStorage.setItem(STORAGE_KEY, JSON.stringify(newState.characters));
                debouncedSync();
                return newState;
            });
            return slug;
        },
        updateCharacter: (oldSlug, partialData) => {
            let updatedCharacter;
            update(state => {
                const character = state.characters[oldSlug];
                if (!character) return state;

                if (!character.uuid) {
                    character.uuid = uuidv4();
                }
                if (!character.machineId) {
                    character.machineId = machineId;
                }

                const timestamp = Date.now();
                const dataWithTimestamp = {
                    ...partialData,
                    lastModified: timestamp,
                    uuid: character.uuid,
                    machineId: character.machineId
                };

                // Handle name/slug changes
                const newName = partialData.header?.name;
                if (newName && newName !== character.header.name) {
                    const newSlug = slugify(newName);
                    if (newSlug !== oldSlug && state.characters[newSlug]) {
                        throw new Error('Character with this name already exists');
                    }

                    const { [oldSlug]: _, ...otherCharacters } = state.characters;
                    const mergedCharacter = deepMerge(character, { ...dataWithTimestamp, slug: newSlug });
                    updatedCharacter = calculateStats(mergedCharacter);

                    const newState = {
                        characters: {
                            ...otherCharacters,
                            [newSlug]: updatedCharacter
                        }
                    };
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(newState.characters));
                    debouncedSync();
                    return newState;
                }

                // Regular update
                const mergedCharacter = deepMerge(character, dataWithTimestamp);
                updatedCharacter = calculateStats(mergedCharacter);
                const newState = {
                    characters: {
                        ...state.characters,
                        [oldSlug]: updatedCharacter
                    }
                };
                localStorage.setItem(STORAGE_KEY, JSON.stringify(newState.characters));
                debouncedSync();
                return newState;
            });
            return updatedCharacter;
        },
        deleteCharacter: (slug) => update(state => {
            const { [slug]: removed, ...remaining } = state.characters;
            const newState = { characters: remaining };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(newState.characters));
            debouncedSync();
            return newState;
        }),

        // Export entire state as JSON file
        exportData: () => {
            let data;
            update(state => {
                data = JSON.stringify(state.characters, null, 2);
                return state;
            });
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `dnd-characters-backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        },

        // Import state from JSON file
        importData: (jsonData) => {
            try {
                const importedData = JSON.parse(jsonData);

                update(state => {
                    const newCharacters = { ...state.characters };

                    Object.values(importedData).forEach(importedChar => {
                        if (!importedChar.uuid) {
                            importedChar.uuid = uuidv4();
                        }

                        const existingChar = Object.values(state.characters)
                            .find(char => char.uuid === importedChar.uuid);

                        if (existingChar) {
                            // Only apply _old suffix if from different machine
                            const isDifferentMachine = importedChar.machineId !== machineId;
                            if (isDifferentMachine && existingChar.lastModified >= importedChar.lastModified) {
                                const oldName = `${importedChar.header.name}_old`;
                                importedChar.header.name = oldName;
                                importedChar.slug = slugify(oldName);
                            } else if (isDifferentMachine) {
                                const oldName = `${existingChar.header.name}_old`;
                                const oldSlug = slugify(oldName);
                                delete newCharacters[existingChar.slug];
                                existingChar.header.name = oldName;
                                existingChar.slug = oldSlug;
                                newCharacters[oldSlug] = existingChar;
                            } else if (existingChar.lastModified >= importedChar.lastModified) {
                                // Same machine, keep newest
                                return;
                            }
                        }

                        if (!importedChar.machineId) {
                            importedChar.machineId = machineId;
                        }
                        newCharacters[importedChar.slug] = importedChar;
                    });

                    localStorage.setItem(STORAGE_KEY, JSON.stringify(newCharacters));
                    return { characters: newCharacters };
                });

                return true;
            } catch (error) {
                console.error('Failed to import data:', error);
                return false;
            }
        },
        syncWithGithub: async (token, gistId = null) => {
            try {
                let data;
                update(state => {
                    data = state.characters;
                    return state;
                });

                const gist = await GitHubService.saveGist(token, data, gistId);
                localStorage.setItem('github_gist_id', gist.id);
                return gist.id;
            } catch (error) {
                console.error('Failed to sync with GitHub:', error);
                throw error;
            }
        },

        loadFromGithub: async function (token, gistId) {
            try {
                const data = await GitHubService.loadGist(token, gistId);
                console.log('Loaded from GitHub:', data);
                return this.importData(JSON.stringify(data));
            } catch (error) {
                console.error('Failed to load from GitHub:', error);
                throw error;
            }
        }
    };

    // Try to load GitHub data on startup
    let intervalId = null;

    const loadFromGithubSafe = () => {
        settingsStore.update(settings => {
            const token = settings.githubToken;
            const gistId = localStorage.getItem('github_gist_id');

            if (token && gistId) {
                console.log('Loading from GitHub...');
                store.loadFromGithub(token, gistId).catch(error => {
                    console.error('Failed to load from GitHub:', error);
                });
            }
            return settings;
        });
    };

    // Initial load
    loadFromGithubSafe();

    // Set up periodic sync
    intervalId = setInterval(loadFromGithubSafe, 60000);

    // Clean up interval on store destruction
    const { subscribe: originalSubscribe } = store;
    store.subscribe = (run, invalidate) => {
        const unsubscribe = originalSubscribe(run, invalidate);
        return () => {
            if (intervalId) clearInterval(intervalId);
            unsubscribe();
        };
    };

    window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY) {
            const newData = JSON.parse(e.newValue);
            if (newData) {
                store.importData(e.newValue);
            }
        }
    });

    return store;
}

export const characterStore = createCharacterStore();