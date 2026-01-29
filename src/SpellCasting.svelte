<script>
    import { characterStore } from "./lib/stores/characterStore.js";
    import { useTranslations } from "./lib/i18n/i18n.js";
    import { useRouter } from "@dvcol/svelte-simple-router/router";
    import { languageStore } from "./lib/stores/languageStore.js";
    import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
    import { faPlus, faCircle } from "@fortawesome/free-solid-svg-icons";
    import { faCircle as faCircleRegular } from "@fortawesome/free-regular-svg-icons";
    import Tabs from "./lib/components/Tabs.svelte";

    const router = useRouter();
    const location = $derived(router.location);
    const pathParams = $derived(location.params);
    const { name } = $derived(pathParams);

    let { spellCasting: t } = $derived(useTranslations($languageStore));
    let character = $derived($characterStore.characters?.[name]);
    let spellDialog = $state();
    let editingSpell = $state({
        id: null,
        name: "",
        description: "",
        prepared: null,
    });
    let editingLevel = $state(null);
    let spellcastingData = $derived(getSpellcastingData());

    // Define the column structure
    const spellColumns = [
        // First column (Cantrips-2)
        ["cantrips", 1, 2],
        // Second column (3-5)
        [3, 4, 5],
        // Third column (6-9)
        [6, 7, 8, 9],
    ];

    function ensureArray(value) {
        if (!value) return [];
        if (Array.isArray(value)) return value;
        if (typeof value === "object") {
            // Convert object like {0: spell1, 1: spell2} to array
            return Object.values(value);
        }
        return [];
    }

    function openSpellDialog(level, spell = null) {
        editingLevel = level;
        editingSpell = spell
            ? { ...spell }
            : {
                  id: null,
                  name: "",
                  description: "",
                  prepared: level !== "cantrips",
              };
        spellDialog.showModal();
    }

    function updateSpellcasting(field, value) {
        const currentData = getSpellcastingData();
        characterStore.updateCharacter(name, {
            spellcasting: {
                ...currentData,
                [field]: value,
            },
        });
    }

    function getSpellcastingData() {
        if (!character?.spellcasting) {
            return {
                class: "",
                ability: "",
                saveDC: "",
                attackBonus: "",
                spells: {
                    cantrips: { spells: [] },
                    level1: { slots: 0, used: 0, spells: [] },
                    level2: { slots: 0, used: 0, spells: [] },
                    level3: { slots: 0, used: 0, spells: [] },
                    level4: { slots: 0, used: 0, spells: [] },
                    level5: { slots: 0, used: 0, spells: [] },
                    level6: { slots: 0, used: 0, spells: [] },
                    level7: { slots: 0, used: 0, spells: [] },
                    level8: { slots: 0, used: 0, spells: [] },
                    level9: { slots: 0, used: 0, spells: [] },
                },
            };
        }

        // Handle data migration from old format if necessary
        const data = { ...character.spellcasting };
        if (!data.spells) {
            // Migrate from old format
            data.spells = {
                cantrips: {
                    spells: ensureArray(data.cantrips?.spells || data.cantrips),
                },
                level1: migrateLevel(data.level1),
                level2: migrateLevel(data.level2),
                level3: migrateLevel(data.level3),
                level4: migrateLevel(data.level4),
                level5: migrateLevel(data.level5),
                level6: migrateLevel(data.level6),
                level7: migrateLevel(data.level7),
                level8: migrateLevel(data.level8),
                level9: migrateLevel(data.level9),
            };
            // Remove old properties
            delete data.cantrips;
            for (let i = 1; i <= 9; i++) {
                delete data[`level${i}`];
            }
        }

        // Ensure all spell levels exist with proper structure
        const defaultLevel = { slots: 0, used: 0, spells: [] };
        data.spells.cantrips = data.spells.cantrips || { spells: [] };
        // Always ensure cantrips.spells is an array
        data.spells.cantrips.spells = ensureArray(data.spells.cantrips.spells);

        for (let i = 1; i <= 9; i++) {
            const levelKey = `level${i}`;
            data.spells[levelKey] = {
                ...defaultLevel,
                ...data.spells[levelKey],
            };
            data.spells[levelKey].spells = ensureArray(
                data.spells[levelKey].spells,
            );
        }

        return data;
    }

    // Helper function to migrate level data from old format
    function migrateLevel(oldData) {
        if (!oldData) return { slots: 0, used: 0, spells: [] };
        return {
            slots: oldData.slots || 0,
            used: oldData.used || 0,
            spells: ensureArray(oldData.spells),
        };
    }

    // Updated spell management functions
    function updateSpellSlots(level, field, value) {
        const currentData = getSpellcastingData();
        const levelKey = `level${level}`;
        characterStore.updateCharacter(name, {
            spellcasting: {
                ...currentData,
                spells: {
                    ...currentData.spells,
                    [levelKey]: {
                        ...currentData.spells[levelKey],
                        [field === "slotsTotal" ? "slots" : "used"]:
                            parseInt(value) || 0,
                    },
                },
            },
        });
    }

    function saveSpell() {
        const currentData = getSpellcastingData();
        const levelKey =
            editingLevel === "cantrips" ? "cantrips" : `level${editingLevel}`;
        const spells = [...currentData.spells[levelKey].spells];

        if (editingSpell.id) {
            const index = spells.findIndex((s) => s.id === editingSpell.id);
            if (index >= 0) {
                spells[index] = editingSpell;
            }
        } else {
            spells.push({ ...editingSpell, id: crypto.randomUUID() });
        }

        characterStore.updateCharacter(name, {
            spellcasting: {
                ...currentData,
                spells: {
                    ...currentData.spells,
                    [levelKey]: {
                        ...currentData.spells[levelKey],
                        spells,
                    },
                },
            },
        });

        spellDialog.close();
    }

    function togglePrepared(level, spellId) {
        const currentData = getSpellcastingData();
        const levelKey = `level${level}`;
        const spells = [...currentData.spells[levelKey].spells];
        const index = spells.findIndex((s) => s.id === spellId);

        if (index >= 0) {
            spells[index] = {
                ...spells[index],
                prepared: !spells[index].prepared,
            };

            characterStore.updateCharacter(name, {
                spellcasting: {
                    ...currentData,
                    spells: {
                        ...currentData.spells,
                        [levelKey]: {
                            ...currentData.spells[levelKey],
                            spells,
                        },
                    },
                },
            });
        }
    }

    function deleteSpell() {
        if (!editingSpell?.id || !editingLevel || !name) {
            console.warn("Missing required data for delete:", {
                spellId: editingSpell?.id,
                level: editingLevel,
                characterName: name,
            });
            return;
        }

        const currentData = getSpellcastingData();
        if (!currentData?.spells) {
            console.warn("Invalid spellcasting data structure:", currentData);
            return;
        }

        const levelKey =
            editingLevel === "cantrips" ? "cantrips" : `level${editingLevel}`;
        const currentSpells = currentData.spells[levelKey]?.spells || [];

        console.log("Deleting spell:", {
            spellId: editingSpell.id,
            levelKey,
            currentSpells,
            characterName: name,
        });

        // Filter out the spell to delete
        const updatedSpells = currentSpells.filter(
            (s) => s.id !== editingSpell.id,
        );

        // Construct the full update
        const levelData = currentData.spells[levelKey];
        const updatedCharacter = {
            spellcasting: {
                ...currentData,
                spells: {
                    ...currentData.spells,
                    [levelKey]: {
                        slots: levelData.slots || 0,
                        used: levelData.used || 0,
                        spells: updatedSpells,
                    },
                },
            },
        };

        console.log("Updating character with:", updatedCharacter);

        try {
            characterStore.updateCharacter(name, updatedCharacter);
            spellDialog.close();
        } catch (error) {
            console.error("Error updating character:", error);
        }
    }
</script>

<svelte:head>
    <title
        >{[character?.header?.name, t?.tabTitle || "Spells"].join(" - ")}</title
    >
</svelte:head>

<div class="relative container mx-auto max-w-7xl px-4 shadow-lg h-full py-8">
    <Tabs currentPage="charactersheet" {name} />
    <div class="max-w-6xl mx-auto">
        {#if !character}
            <div class="text-center text-gray-500 py-12">
                Character not found
            </div>
        {:else}
            <!-- Spellcasting Header -->
            <header class="flex items-center mb-6">
                <section
                    class="w-1/3 bg-gray-100 border border-black border-r-0 rounded-l-lg p-2 flex flex-col"
                >
                    <label class="uppercase text-xs font-bold"
                        >Spellcasting Class</label
                    >
                    <input
                        value={spellcastingData.class}
                        oninput={(e) =>
                            updateSpellcasting("class", e.target.value)}
                        type="text"
                        class="p-2 border-0 bg-transparent focus:outline-none"
                    />
                </section>

                <section class="w-2/3 border border-black rounded-lg px-4">
                    <ul class="flex flex-wrap py-2">
                        {#each ["ability", "saveDC", "attackBonus"] as field}
                            <li class="w-1/3 flex flex-col-reverse mb-2">
                                <input
                                    value={spellcastingData[field]}
                                    oninput={(e) =>
                                        updateSpellcasting(
                                            field,
                                            e.target.value,
                                        )}
                                    type="text"
                                    class="border-b border-gray-300 bg-transparent focus:outline-none"
                                />
                                <label class="mb-1 uppercase text-xs">
                                    {field === "saveDC"
                                        ? "Spell Save DC"
                                        : field === "attackBonus"
                                          ? "Spell Attack Bonus"
                                          : "Spellcasting Ability"}
                                </label>
                            </li>
                        {/each}
                    </ul>
                </section>
            </header>

            <!-- Spell Levels Grid -->
            <div class="flex gap-4">
                {#each spellColumns as column, columnIndex}
                    <div class="flex-1 flex flex-col gap-4">
                        {#each column as level}
                            <div
                                class="flex flex-col flex-1 border border-black rounded-lg p-4 pb-0"
                            >
                                <!-- Spells list -->
                                <!-- Level header with slots -->
                                <div class="relative flex flex-col mb-2">
                                    {#if level !== "cantrips"}
                                        <div
                                            class="absolute bottom-[calc(100%-0.25rem)] flex items-end text-[0.5rem] text-gray-400 font-medium"
                                        >
                                            <div
                                                class="min-w-12 text-center py-1"
                                            >
                                                Spell Level
                                            </div>
                                            <div class="w-12 text-center">
                                                Slots
                                            </div>
                                            <div class="w-12 text-center">
                                                Used
                                            </div>
                                        </div>
                                    {/if}
                                    <div
                                        class="flex items-center justify-start"
                                    >
                                        <div
                                            class="border border-black rounded p-2 text-center min-w-12 font-bold"
                                        >
                                            {level === "cantrips" ? 0 : level}
                                        </div>
                                        {#if level !== "cantrips"}
                                            <input
                                                type="number"
                                                class="w-12 p-1 border border-gray-400 border-l-0 text-center bg-white focus:outline-none appearance-none"
                                                value={spellcastingData.spells[
                                                    `level${level}`
                                                ].slots || 0}
                                                oninput={(e) =>
                                                    updateSpellSlots(
                                                        level,
                                                        "slotsTotal",
                                                        e.target.value,
                                                    )}
                                            />
                                            <input
                                                type="number"
                                                class="w-12 p-1 border border-gray-400 border-l-0 rounded-r-lg text-center bg-white focus:outline-none appearance-none"
                                                value={spellcastingData.spells[
                                                    `level${level}`
                                                ].used || 0}
                                                oninput={(e) =>
                                                    updateSpellSlots(
                                                        level,
                                                        "used",
                                                        e.target.value,
                                                    )}
                                            />
                                        {:else}
                                            <div
                                                class="border border-gray-400 border-l-0 rounded-r p-1 px-2"
                                            >
                                                {t?.spellList?.cantrips ||
                                                    "Cantrips"}
                                            </div>
                                        {/if}
                                    </div>
                                </div>

                                <!-- Table headers -->
                                {#if ((level === "cantrips" ? spellcastingData.spells.cantrips.spells : spellcastingData.spells[`level${level}`].spells) || []).length}
                                    <div
                                        class="grid grid-cols-[auto,1fr] gap-2 px-2 py-0 rounded-t border-b text-[0.5rem] font-medium text-gray-500"
                                    >
                                        {#if level !== "cantrips"}
                                            <div class="text-center w-6">
                                                Prep
                                            </div>
                                        {/if}
                                        <div>Spell Name</div>
                                    </div>
                                {:else}
                                    <div class="flex-1"></div>
                                {/if}

                                <!-- Spells list -->
                                <div class="space-y-0.5">
                                    {#each (level === "cantrips" ? spellcastingData.spells.cantrips.spells : spellcastingData.spells[`level${level}`].spells) || [] as spell}
                                        <div
                                            class="grid grid-cols-[auto,1fr] gap-2 px-2 py-1.5 hover:bg-gray-50 border-b group relative cursor-pointer items-center"
                                            onclick={() =>
                                                openSpellDialog(level, spell)}
                                        >
                                            {#if level !== "cantrips"}
                                                <div
                                                    class="flex justify-center w-6"
                                                >
                                                    <button
                                                        type="button"
                                                        onclick={(e) => {
                                                            e.stopPropagation();
                                                            togglePrepared(
                                                                level,
                                                                spell.id,
                                                            );
                                                        }}
                                                        class="w-4 h-4 flex items-center justify-center text-xs hover:text-gray-600"
                                                    >
                                                        {#if spell.prepared}
                                                            <FontAwesomeIcon
                                                                icon={faCircle}
                                                            />
                                                        {:else}
                                                            <FontAwesomeIcon
                                                                icon={faCircleRegular}
                                                            />
                                                        {/if}
                                                    </button>
                                                </div>
                                            {/if}
                                            <div>{spell?.name}</div>

                                            <!-- Tooltip -->
                                            {#if spell.description}
                                                <div
                                                    class="absolute hidden group-hover:block left-0 top-full p-2 bg-white border rounded shadow-lg w-full z-10"
                                                >
                                                    <div class="font-bold">
                                                        {spell?.name}
                                                    </div>
                                                    <div
                                                        class="text-sm whitespace-pre-wrap"
                                                    >
                                                        {spell.description}
                                                    </div>
                                                </div>
                                            {/if}
                                        </div>
                                    {/each}
                                </div>

                                <!-- Add spell button -->
                                <button
                                    type="button"
                                    onclick={() => openSpellDialog(level)}
                                    class="w-full text-center p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
                                >
                                    <FontAwesomeIcon icon={faPlus} />
                                </button>
                            </div>
                        {/each}
                    </div>
                {/each}
            </div>
        {/if}
    </div>
</div>

<!-- Spell Dialog -->
<dialog
    bind:this={spellDialog}
    class="p-0 rounded-lg shadow-lg backdrop:bg-black/50 w-full max-w-lg"
>
    <div class="p-4">
        <h2 class="text-xl font-bold mb-4">
            {editingSpell?.id ? "Edit" : "Add"}
            {editingLevel === "cantrips"
                ? "Cantrip"
                : `Level ${editingLevel} Spell`}
        </h2>

        <div class="space-y-4">
            <div>
                <label class="block text-sm font-medium mb-1">Name</label>
                <input
                    type="text"
                    bind:value={editingSpell.name}
                    class="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            <div>
                <label class="block text-sm font-medium mb-1">Description</label
                >
                <textarea
                    bind:value={editingSpell.description}
                    rows="4"
                    class="w-full p-2 border rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>
        </div>

        <div class="flex justify-between mt-6">
            {#if editingSpell?.id}
                <button
                    type="button"
                    onclick={deleteSpell}
                    class="px-4 py-2 text-red-600 hover:bg-red-50 rounded"
                >
                    Delete
                </button>
            {:else}
                <div></div>
            {/if}
            <div class="flex gap-2">
                <button
                    type="button"
                    onclick={() => spellDialog.close()}
                    class="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded"
                >
                    Cancel
                </button>
                <button
                    type="button"
                    onclick={saveSpell}
                    class="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded"
                >
                    Save
                </button>
            </div>
        </div>
    </div>
</dialog>
