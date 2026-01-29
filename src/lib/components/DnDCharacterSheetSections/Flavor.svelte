<!-- $lib/components/DnDCharacterSheetSections/Flavor.svelte -->
<script>
    export let data;
    export let t;
    export let onUpdate;

    function handleChange(field, value) {
        onUpdate({
            ...data,
            [field]: value,
        });
    }
</script>

<div class="h-full flex flex-col bg-gray-300 rounded-lg p-2 gap-2">
    {#each ["personality", "ideals", "bonds", "flaws"] as field}
        <div class="flex-1 flex flex-col bg-white border border-black rounded-lg p-1 ">
            <textarea
                value={data[field]}
                on:input={(e) => handleChange(field, e.target.value)}
                class="w-full flex-1 p-2 text-sm resize-none border-0"
            />
            <label class="text-center block text-xs">{t.flavor[field]}</label>
        </div>
    {/each}
</div>

<style>
    textarea {
        outline: none;
    }
</style>
