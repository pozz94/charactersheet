<!-- $lib/components/DnDCharacterSheetSections/Combat.svelte -->
<script>
    import { optionsStore } from "../../stores/optionsStore.js";
    import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
    import { faCog } from "@fortawesome/free-solid-svg-icons";

    export let data;
    export let t;
    export let onUpdate;

    let optionsDialog;

    // Handle clicking outside the dialog
    function handleDialogClick(event) {
        const dialogDimensions = optionsDialog.getBoundingClientRect();
        if (
            event.clientX < dialogDimensions.left ||
            event.clientX > dialogDimensions.right ||
            event.clientY < dialogDimensions.top ||
            event.clientY > dialogDimensions.bottom
        ) {
            optionsDialog.close();
        }
    }

    function handleChange(field, value) {
        onUpdate({
            ...data,
            [field]: value,
        });
    }

    function toggleDeathSave(type, index) {
        const currentCount = data.deathSaves[type];
        let newCount;

        if ($optionsStore.deathSavesMode === "precise") {
            if (currentCount === index + 1) {
                newCount = index;
            } else if (currentCount > index) {
                newCount = index + 1;
            } else {
                newCount = index + 1;
            }
        } else {
            if (currentCount > index) {
                newCount = index;
            } else {
                newCount = index + 1;
            }
        }

        newCount = Math.max(0, Math.min(3, newCount));

        const newDeathSaves = {
            ...data.deathSaves,
            [type]: newCount,
        };

        handleChange("deathSaves", newDeathSaves);
    }
</script>

<div
    class="h-full flex flex-col gap-3 justify-between bg-gray-100 rounded-lg p-4"
>
    <!-- AC, Initiative, Speed -->
    <div class="flex justify-between">
        {#each ["armorClass", "initiative", "speed"] as stat}
            <div class="flex flex-col items-center">
                <input
                    value={data[stat]}
                    on:input={(e) => handleChange(stat, e.target.value)}
                    class="w-16 h-16 border border-black rounded-lg text-center text-2xl bg-white"
                />
                <div class="relative">
                    <div
                        class="border border-t-0 border-black rounded-b-lg text-center bg-white px-2 text-[0.625rem] py-1"
                    >
                        {t.combat[stat]}
                    </div>
                </div>
            </div>
        {/each}
    </div>

    <!-- HP Section -->
    <div>
        <div class="bg-white border border-black rounded-t-lg p-2">
            <div class="flex justify-between items-baseline px-2">
                <label class="text-xs text-gray-500"
                    >{t.combat.hitPoints.maximum}</label
                >
                <input
                    value={data.maxHp}
                    on:input={(e) => handleChange("maxHp", e.target.value)}
                    class="w-16 text-center border-b border-gray-300"
                />
            </div>
            <div class="mt-2">
                <input
                    value={data.currentHp}
                    on:input={(e) => handleChange("currentHp", e.target.value)}
                    class="w-full text-center text-4xl py-2"
                />
                <label class="block text-center text-xs font-bold"
                    >{t.combat.hitPoints.current}</label
                >
            </div>
        </div>
        <div class="bg-white border border-black border-t-0 rounded-b-lg p-2">
            <input
                value={data.temporaryHp}
                on:input={(e) => handleChange("temporaryHp", e.target.value)}
                class="w-full text-center text-2xl py-2"
            />
            <label class="block text-center text-xs font-bold"
                >{t.combat.hitPoints.temporary}</label
            >
        </div>
    </div>

    <!-- Hit Dice & Death Saves -->
    <div class="flex gap-4">
        <!-- Hit Dice -->
        <div class="flex-1">
            <div class="bg-white border border-black rounded-lg p-2">
                <div class="flex justify-between items-baseline px-2">
                    <label class="text-xs text-gray-500"
                        >{t.combat.hitDice.total}</label
                    >
                    <input
                        value={data.hitDice.total}
                        on:input={(e) =>
                            handleChange("hitDice", {
                                ...data.hitDice,
                                total: e.target.value,
                            })}
                        class="w-16 text-center border-b border-gray-300"
                    />
                </div>
                <input
                    value={data.hitDice.remaining}
                    on:input={(e) =>
                        handleChange("hitDice", {
                            ...data.hitDice,
                            remaining: e.target.value,
                        })}
                    class="w-full text-center py-2 mt-2"
                />
                <label class="block text-center text-xs"
                    >{t.combat.hitDice.remaining}</label
                >
            </div>
        </div>

        <!-- Death Saves section -->
        <div class="flex-1">
            <div class="bg-white border border-black rounded-lg p-2">
                <div class="flex items-center justify-between mb-1">
                    <div class="text-xs">{t.combat.deathSaves.title}</div>
                    <button
                        type="button"
                        on:click={() => optionsDialog.showModal()}
                        class="text-gray-600 hover:text-gray-900 p-1 rounded-full hover:bg-gray-100 transition-colors"
                        title="Combat Options"
                    >
                        <FontAwesomeIcon icon={faCog} size="sm" />
                    </button>
                </div>
                {#each ["successes", "failures"] as type}
                    <div class="flex items-center gap-2 mb-1">
                        <div class="text-xs">{t.combat.deathSaves[type]}</div>
                        <div class="flex gap-1">
                            {#each Array(3) as _, i}
                                <button
                                    type="button"
                                    on:click={() => toggleDeathSave(type, i)}
                                    class="w-2.5 h-2.5 border border-black rounded-full transition-colors duration-200 ease-in-out
                                       {(data.deathSaves[type] || 0) > i
                                        ? 'bg-black'
                                        : 'bg-white'}"
                                    aria-label="{type} save {i + 1}"
                                />
                            {/each}
                        </div>
                    </div>
                {/each}
            </div>
        </div>
    </div>
</div>

<dialog
    bind:this={optionsDialog}
    class="p-4 rounded-lg shadow-lg backdrop:bg-black/50"
    on:click={handleDialogClick}
>
    <div class="flex flex-col gap-4 min-w-[200px]">
        <div>
            <label class="text-sm mb-1 block">Death Saves Mode:</label>
            <select
                class="w-full p-1 border rounded"
                value={$optionsStore.deathSavesMode}
                on:change={(e) =>
                    optionsStore.setOption("deathSavesMode", e.target.value)}
            >
                <option value="precise">Precise</option>
                <option value="classic">Classic</option>
            </select>
        </div>
        <!-- Add more options here -->
        <button
            type="button"
            class="self-end px-4 py-1 bg-gray-100 rounded hover:bg-gray-200"
            on:click={() => optionsDialog.close()}
        >
            Save
        </button>
    </div>
</dialog>

<style>
    dialog::backdrop {
        background: rgba(0, 0, 0, 0.3);
    }
</style>
