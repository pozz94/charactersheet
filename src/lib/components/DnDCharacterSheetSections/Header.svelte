<!-- $lib/components/DnDCharacterSheetSections/Header.svelte -->
<script>
    export let data;
    export let t;
    export let onUpdate;

    import { useRouter } from "@dvcol/svelte-simple-router/router";
    const router = useRouter();

    function handleChange(field, value) {
        return onUpdate({
            ...data,
            [field]: value,
        });
    }
    function handleNameChange(e) {
        if (e.target.value != data.name) {
            const result = handleChange("name", e.target.value);
            if (result) {
                router.push({ path: `/${result.slug}/charactersheet` });
            } else {
                e.target.value = data.name;
            }
        }
    }
</script>

<header class="flex items-center">
    <section
        class="w-1/3 bg-gray-100 border border-black rounded-l-lg p-2 flex flex-col border-r-0"
    >
        <label class="uppercase text-xs font-bold">{t.header.characterName}</label>
        <input
            value={data.name}
            on:change={(e) => handleNameChange(e)}
            on:blur={(e) => handleNameChange(e)}
            type="text"
            class="p-2 border-0"
        />
    </section>

    <section class="w-2/3 border border-black rounded-lg px-4">
        <ul class="flex flex-wrap py-2">
            {#each ["classLevel", "background", "playerName", "race", "alignment", "experiencePoints"] as field}
                <li class="w-1/3 flex flex-col-reverse mb-2">
                    <input
                        value={data[field]}
                        on:input={(e) => handleChange(field, e.target.value)}
                        type="text"
                        class="border-b border-gray-300"
                    />
                    <label class="mb-1 uppercase text-xs"
                        >{t.header[field]}</label
                    >
                </li>
            {/each}
        </ul>
    </section>
</header>
