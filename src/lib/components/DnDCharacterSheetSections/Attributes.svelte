<!-- $lib/components/DnDCharacterSheetSections/Attributes.svelte -->
<script>
    import { SKILL_ABILITIES } from "../../utils/dndUtils";
    import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
    import {
        faCircle,
        faStar,
        faLock,
        faLockOpen,
    } from "@fortawesome/free-solid-svg-icons";
    import { faCircle as faCircleRegular } from "@fortawesome/free-regular-svg-icons";
    import { onDestroy } from "svelte";

    export let data;
    export let t;
    export let onUpdate;

    let isLocked = true;
    let timeoutId = null;
    let remainingTime = 0;

    const UNLOCK_DURATION = 30; // seconds

    function startLockTimeout() {
        remainingTime = UNLOCK_DURATION;
        if (timeoutId) clearInterval(timeoutId);

        timeoutId = setInterval(() => {
            remainingTime--;
            if (remainingTime <= 0) {
                isLocked = true;
                clearInterval(timeoutId);
            }
        }, 1000);
    }

    function toggleLock() {
        isLocked = !isLocked;
        if (!isLocked) {
            startLockTimeout();
        } else {
            if (timeoutId) {
                clearInterval(timeoutId);
                timeoutId = null;
            }
        }
    }

    onDestroy(() => {
        if (timeoutId) clearInterval(timeoutId);
    });

    const abilities = [
        "strength",
        "dexterity",
        "constitution",
        "intelligence",
        "wisdom",
        "charisma",
    ];

    function handleScoreChange(ability, newScore) {
        if (isLocked) return;
        startLockTimeout();
        onUpdate({
            ...data,
            scores: {
                ...data.scores,
                [ability]: {
                    ...data.scores[ability],
                    score: newScore,
                },
            },
        });
    }

    function handleProficiencyChange(newBonus) {
        if (isLocked) return;
        startLockTimeout();
        onUpdate({
            ...data,
            proficiencyBonus: newBonus,
        });
    }

    function handleSaveThrowProficiencyChange(ability, isProficient) {
        if (isLocked) return;
        startLockTimeout();
        onUpdate({
            ...data,
            savingThrows: {
                ...data.savingThrows,
                [ability]: {
                    ...data.savingThrows[ability],
                    proficient: isProficient,
                },
            },
        });
    }

    function cycleSkillProficiency(skill) {
        if (isLocked) return;
        startLockTimeout();
        const currentSkill = data.skills[skill];
        let newState;

        if (!currentSkill.proficient) {
            newState = { proficient: true, expertise: false };
        } else if (!currentSkill.expertise) {
            newState = { proficient: true, expertise: true };
        } else {
            newState = { proficient: false, expertise: false };
        }

        onUpdate({
            ...data,
            skills: {
                ...data.skills,
                [skill]: {
                    ...data.skills[skill],
                    ...newState,
                },
            },
        });
    }
</script>

<!-- Main Attributes Section - spans 2 rows -->
<div class="relative col-start-1 col-span-1 row-start-1 row-span-2">
    <div
        class="relative flex justify-between h-full {isLocked
            ? 'opacity-75'
            : ''}"
    >
        <!-- Ability Scores -->
        <div class="w-24 bg-gray-300 rounded-lg pb-1">
            <ul class="flex flex-col justify-between h-full">
                {#each abilities as ability}
                    <li
                        class="h-24 w-20 bg-white border border-black text-center m-2 mb-4 rounded-lg"
                    >
                        <div class="score">
                            <label class="text-[0.625rem] font-bold uppercase">
                                {t.attributes.scores[ability]}
                            </label>
                            <input
                                type="number"
                                value={data.scores?.[ability]?.score}
                                on:input={(e) =>
                                    handleScoreChange(ability, e.target.value)}
                                class="w-full text-4xl text-center bg-white my-2"
                                min="1"
                                max="30"
                                disabled={isLocked}
                            />
                        </div>
                        <div class="modifier mt-1">
                            <input
                                value={data.scores?.[ability]?.modifier}
                                class="w-8 h-5 border border-black rounded-full text-center mx-auto"
                                readonly
                            />
                        </div>
                    </li>
                {/each}
            </ul>
        </div>

        <!-- Right Column -->
        <div class="flex-1 ml-4">
            <div class="flex flex-col justify-between h-full">
                <!-- Inspiration -->
                <div class="flex justify-end items-center">
                    <input
                        type="checkbox"
                        checked={data.inspiration}
                        on:change={(e) =>
                            onUpdate({
                                ...data,
                                inspiration: e.target.checked,
                            })}
                        class="w-8 h-8 border border-black rounded-lg appearance-none checked:bg-black"
                    />
                    <div
                        class="border border-black ml-2 text-center w-full h-8 flex items-center justify-center"
                    >
                        <label class="text-xs uppercase"
                            >{t.attributes.inspiration}</label
                        >
                    </div>
                </div>

                <!-- Proficiency Bonus -->
                <div class="flex justify-end items-center mt-2">
                    <input
                        type="number"
                        value={data.proficiencyBonus}
                        on:input={(e) =>
                            handleProficiencyChange(e.target.value)}
                        disabled={isLocked}
                        class="w-8 h-8 border border-black text-center rounded-lg"
                        min="0"
                    />
                    <div
                        class="border border-black ml-2 text-center w-full h-8 flex items-center justify-center"
                    >
                        <label class="text-xs uppercase"
                            >{t.attributes.proficiencyBonus}</label
                        >
                    </div>
                </div>

                <!-- Saving Throws -->
                <div class="border border-black rounded-lg p-2 mt-2">
                    <ul>
                        {#each abilities as ability}
                            <li class="flex items-center mb-1">
                                <button
                                    type="button"
                                    on:click={() =>
                                        handleSaveThrowProficiencyChange(
                                            ability,
                                            !data.savingThrows[ability]
                                                .proficient,
                                        )}
                                    class="w-4 h-4 flex items-center justify-center text-xs hover:text-gray-600 {isLocked
                                        ? 'disabled opacity-75'
                                        : 'cursor-pointer'}"
                                    disabled={isLocked}
                                >
                                    {#if data.savingThrows[ability].proficient}
                                        <FontAwesomeIcon icon={faCircle} />
                                    {:else}
                                        <FontAwesomeIcon
                                            icon={faCircleRegular}
                                        />
                                    {/if}
                                </button>
                                <input
                                    value={data.savingThrows?.[ability]?.value}
                                    class="w-8 text-center border-b border-black mx-1 text-xs"
                                    readonly
                                />
                                <label class="text-xs"
                                    >{t.attributes.savingThrows[ability]}</label
                                >
                            </li>
                        {/each}
                    </ul>
                    <div class="text-center text-xs uppercase font-bold mt-2">
                        {t.attributes.savingThrows.title}
                    </div>
                </div>

                <!-- Skills -->
                <div class="border border-black rounded-lg p-2 mt-2">
                    <ul>
                        {#each Object.keys(SKILL_ABILITIES).sort( (a, b) => (t.attributes.skills[a] > t.attributes.skills[b] ? 1 : -1), ) as skill}
                            <li class="flex items-center mb-1">
                                <button
                                    type="button"
                                    on:click={() =>
                                        cycleSkillProficiency(skill)}
                                    class="w-4 h-4 flex items-center justify-center text-xs hover:text-gray-600 {isLocked
                                        ? 'disabled opacity-75'
                                        : 'cursor-pointer'}"
                                    disabled={isLocked}
                                >
                                    {#if data.skills[skill].expertise}
                                        <FontAwesomeIcon icon={faStar} />
                                    {:else if data.skills[skill].proficient}
                                        <FontAwesomeIcon icon={faCircle} />
                                    {:else}
                                        <FontAwesomeIcon
                                            icon={faCircleRegular}
                                        />
                                    {/if}
                                </button>
                                <input
                                    value={data.skills?.[skill]?.value}
                                    class="w-8 text-center border-b border-black mx-1 text-xs"
                                    readonly
                                />
                                <label class="text-xs">
                                    {t.attributes.skills[skill]}
                                    <span class="text-gray-400">
                                        ({t.attributes.scores[
                                            SKILL_ABILITIES[skill]
                                        ].substring(0, 3)})
                                    </span>
                                </label>
                            </li>
                        {/each}
                    </ul>
                    <div class="text-center text-xs uppercase font-bold mt-2">
                        {t.attributes.skills.title}
                    </div>
                </div>
            </div>
        </div>
    </div>
    <!-- Lock Toggle Button -->
    <div class="absolute bottom-[-0.25rem] right-[-0.25rem]">
        {#if !isLocked && remainingTime > 0}
            <span class="text-xs text-gray-500">{remainingTime}s</span>
        {/if}
        <button
            type="button"
            on:click={toggleLock}
            class="px-3 py-1 w-10 rounded text-sm text-center
                   {isLocked
                ? 'bg-red-100 text-red-700 hover:bg-red-200'
                : 'bg-green-100 text-green-700 hover:bg-green-200'}"
        >
            {#if isLocked}
                <FontAwesomeIcon icon={faLock} />
            {:else}
                <FontAwesomeIcon icon={faLockOpen} />
            {/if}
        </button>
    </div>
</div>

<style>
    textarea {
        outline: none;
    }

    input:disabled {
        cursor: default;
    }
</style>
