<!-- $lib/components/DnDCharacterSheetSections/Equipment.svelte -->
<script>
    import EditableList from '../EditableList.svelte';
    
    export let data;
    export let t;
    export let onUpdate;

    $: items = data.items || [];

    function handleCurrencyChange(currency, value) {
        onUpdate({
            ...data,
            currency: {
                ...data.currency,
                [currency]: value,
            },
        });
    }
</script>

<div class="flex gap-4 border border-black rounded-lg p-4 h-full">
    <!-- Currency -->
    <div class="flex flex-col gap-2">
        {#each Object.entries(data.currency) as [currency, amount]}
            <div class="flex flex-col">
                <div
                    class="w-full border border-black border-b-0 rounded-t-lg px-2 py-1 text-center bg-white"
                >
                    <span class="text-xs font-medium">
                        {t.equipment.currency[currency]}
                    </span>
                </div>
                <input
                    value={amount}
                    on:input={(e) =>
                        handleCurrencyChange(currency, e.target.value)}
                    class="w-12 border border-black rounded-b-lg px-2 py-1 text-center"
                />
            </div>
        {/each}
    </div>

    <!-- Equipment List -->
    <div class="flex-1 flex flex-col">
        <EditableList
            items={items}
            dialogTitle="Item"
            showQuantity={true}
            onUpdate={(updatedItems) => onUpdate({ ...data, items: updatedItems })}
        />
        <label class="block text-center text-xs uppercase mt-2">
            {t.equipment.title}
        </label>
    </div>
</div>

<style>
    textarea {
        outline: none;
    }
</style>
