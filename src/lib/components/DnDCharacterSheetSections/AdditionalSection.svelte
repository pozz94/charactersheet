<script>
    import EditableList from '../EditableList.svelte';
    
    export let data;
    export let t;
    export let onUpdate;

    $: proficiencies = data.otherProficiencies || [];
</script>

<div class="h-full flex-1 flex flex-col">
    <div class="flex justify-end items-center mb-2">
        <input
            value={data.passivePerception}
            class="w-8 h-8 border border-black text-center rounded-lg"
            readonly
        />
        <div class="border border-black ml-2 text-center w-full h-8 flex items-center justify-center">
            <label class="text-xs uppercase">{t.attributes.passivePerception}</label>
        </div>
    </div>
    <div class="flex-1 flex flex-col border border-black rounded-lg p-2">
        <EditableList
            items={proficiencies}
            dialogTitle="Proficiency"
            onUpdate={(updatedItems) => onUpdate({ ...data, otherProficiencies: updatedItems })}
        />
        <label class="text-center block text-xs uppercase mt-1">
            {t.attributes.otherProficiencies}
        </label>
    </div>
</div>
