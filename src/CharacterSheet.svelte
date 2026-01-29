<!-- CharacterSheet.svelte -->
<script>
    import { characterStore } from "./lib/stores/characterStore.js";
    import { useTranslations, languages } from "./lib/i18n/i18n.js";
    import Header from "./lib/components/DnDCharacterSheetSections/Header.svelte";
    import Attributes from "./lib/components/DnDCharacterSheetSections/Attributes.svelte";
    import AdditionalSection from "./lib/components/DnDCharacterSheetSections/AdditionalSection.svelte";
    import Combat from "./lib/components/DnDCharacterSheetSections/Combat.svelte";
    import Equipment from "./lib/components/DnDCharacterSheetSections/Equipment.svelte";
    import Flavor from "./lib/components/DnDCharacterSheetSections/Flavor.svelte";
    import Features from "./lib/components/DnDCharacterSheetSections/Features.svelte";
    import AttacksAndSpellcasting from "./lib/components/DnDCharacterSheetSections/AttacksAndSpellcasting.svelte";

    import Tabs from "./lib/components/Tabs.svelte";

    import { useRouter } from "@dvcol/svelte-simple-router/router";
    import { languageStore } from "./lib/stores/languageStore.js";

    const router = useRouter();
    const location = $derived(router.location);
    const pathParams = $derived(location.params);
    const { name } = $derived(pathParams);

    let {characterSheet: t} = $derived(useTranslations($languageStore));
    let character = $derived($characterStore.characters[name]);
</script>

<svelte:head>
    <title>{[character?.header?.name, t?.tabTitle || "Character Sheet"].join(" - ")}</title>
</svelte:head>

<div class="relative container mx-auto max-w-7xl px-4 shadow-lg h-full py-8">
    <Tabs currentPage="charactersheet" {name}/>
    {#if character}
        <form class="max-w-6xl mx-auto">
            <!-- Header spans full width -->
            <Header
                data={character.header}
                {t}
                onUpdate={(data) =>
                    characterStore.updateCharacter(name, {
                        header: data,
                    })}
            />

            <!-- Main 3x3 Grid -->
            <div class="grid grid-cols-3 auto-rows-auto gap-4 mt-4">
                <!-- Column 1: Attributes component takes first column -->
                <div class="col-start-1 row-start-1 row-span-2 col-span-1 contents-start">
                    <Attributes
                        data={character.attributes}
                        {t}
                        onUpdate={(data) =>
                            characterStore.updateCharacter(name, {
                                attributes: data,
                            })}
                    />
                </div>
                <div class="col-start-1 row-start-3 col-span-1 contents-start">
                    <AdditionalSection
                        data={character.attributes}
                        {t}
                        onUpdate={(data) =>
                            characterStore.updateCharacter(name, {
                                attributes: data,
                            })}
                    />
                </div>

                <!-- Column 2 -->
                <div class="p-0 row-span-1 col-start-2 col-span-1 contents-start">
                    <Combat
                        data={character.combat}
                        {t}
                        onUpdate={(data) =>
                            characterStore.updateCharacter(name, {
                                combat: data,
                            })}
                    />
                </div>
                <div class="p-0 row-span-1 col-start-2 col-span-1 contents-start">
                    <AttacksAndSpellcasting
                        data={character.attacks}
                        {t}
                        onUpdate={(data) =>
                            characterStore.updateCharacter(name, {
                                attacks: data,
                            })}
                    />
                </div>
                <div class="p-0 row-span-1 col-start-2 col-span-1 contents-start">
                    <Equipment
                        data={character.equipment}
                        {t}
                        onUpdate={(data) =>
                            characterStore.updateCharacter(name, {
                                equipment: data,
                            })}
                    />
                </div>

                <!-- Column 3 -->
                <div class="relative p-0 row-start-1 row-span-1 col-start-3 col-span-1 contents-start">
                    <Flavor
                        data={character.flavor}
                        {t}
                        onUpdate={(data) =>
                            characterStore.updateCharacter(name, {
                                flavor: data,
                            })}
                    />
                </div>
                <div class="p-0 row-start-2 row-span-2 col-start-3 col-span-1 contents-start">
                    <Features
                        data={character.features}
                        {t}
                        onUpdate={(data) =>
                            characterStore.updateCharacter(name, {
                                features: data,
                            })}
                    />
                </div>
            </div>
        </form>
    {:else}
        <div class="text-center text-gray-500 py-12">Character not found</div>
    {/if}
</div>

<style>
    form {
        min-height: calc(100vh - 8rem);
    }
</style>