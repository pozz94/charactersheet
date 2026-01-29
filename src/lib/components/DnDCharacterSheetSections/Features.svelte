<!-- $lib/components/DnDCharacterSheetSections/Features.svelte -->
<script>
    import EditableList from "../EditableList.svelte";

    export let data;
    export let t;
    export let onUpdate;

    $: features = data.features || [];
</script>

<div class="h-full flex flex-col border border-black rounded-lg p-2">
    <EditableList
        items={features}
        dialogTitle="Feature"
        onUpdate={(updatedItems) =>
            onUpdate({ ...data, features: updatedItems })}
    />
    <label class="text-center block text-xs uppercase mt-2">
        {t.features.traits}
    </label>
</div>

<style>
    :global(dialog::backdrop) {
        background: rgba(0, 0, 0, 0.5);
    }
</style>
