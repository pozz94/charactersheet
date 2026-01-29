<script>
    import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
    import {
        faPlus,
        faTrash,
        faTimes,
    } from "@fortawesome/free-solid-svg-icons";

    export let items = [];
    export let onUpdate;
    export let dialogTitle = "Item";
    export let showQuantity = false; // New prop

    let containerRef;
    let dialogElement;
    let newItemName = "";
    let newItemDescription = "";
    let newItemQuantity = 1;
    let isEditing = false;
    let editIndex = -1;

    function closeDialog() {
        dialogElement?.close();
        newItemName = "";
        newItemDescription = "";
        newItemQuantity = 1;
        isEditing = false;
        editIndex = -1;
    }

    function editItem(item, index) {
        isEditing = true;
        editIndex = index;
        newItemName = item.name;
        newItemDescription = item.description;
        newItemQuantity = item.quantity ?? 1;
        dialogElement?.showModal();
    }

    function addItem() {
        if (!newItemName) return;

        let updatedItems = [...items];
        const newItem = {
            name: newItemName,
            description: newItemDescription,
        };

        if (showQuantity) {
            newItem.quantity = newItemQuantity;
        }

        if (isEditing && editIndex > -1) {
            updatedItems[editIndex] = newItem;
        } else {
            updatedItems.push(newItem);
        }

        onUpdate(updatedItems);
        closeDialog();
    }

    function showDialog() {
        isEditing = false;
        editIndex = -1;
        dialogElement?.showModal();
    }

    function deleteItem() {
        const updatedItems = items.filter((_, i) => i !== editIndex);
        onUpdate(updatedItems);
        closeDialog();
    }

    function getTooltipPosition(index) {
        if (!containerRef) return "top-full";

        const element = containerRef.children[index];
        const rect = element.getBoundingClientRect();
        const containerRect = containerRef.getBoundingClientRect();

        const spaceBelow = containerRect.bottom - rect.bottom;
        const estimatedHeight =
            (items[index].description.length / 40) * 20 + 60;

        return spaceBelow < estimatedHeight ? "bottom-full" : "top-full";
    }

    function handleClickOutside(event) {
        if (event.target === dialogElement) {
            closeDialog();
        }
    }
</script>

<div class="flex-1" bind:this={containerRef}>
    {#each items as item, i}
        <div
            class="group relative hover:bg-gray-50 border-b w-full"
        >
            <div class="absolute right-full w-4 h-full"></div>
            <div class="absolute left-full w-4 h-full"></div>
            <div
                class="w-full text-left text-xs px-2 py-1.5 flex justify-between items-center"
            >
                <span>{item.name}</span>
                {#if showQuantity}
                    <input
                        type="number"
                        min="1"
                        class="w-16 px-1 text-center border rounded"
                        value={item.quantity ?? 1}
                        on:change={(e) => {
                            const updatedItems = [...items];
                            updatedItems[i] = {
                                ...item,
                                quantity: Math.max(
                                    1,
                                    parseInt(e.target.value) || 1,
                                ),
                            };
                            onUpdate(updatedItems);
                        }}
                    />
                {/if}
            </div>
            <div
                class="absolute hidden group-hover:block left-0 {getTooltipPosition(
                    i,
                )} bg-white border rounded shadow-lg w-full z-50 p-2"
            >
                <div
                    class="flex justify-between items-center {item?.description
                        ?.length
                        ? 'border-b pb-1'
                        : ''}"
                >
                    <div class="font-bold">
                        {item.name}
                    </div>
                    <button
                        class="text-left px-2 py-1.5 bg-gray-200 rounded"
                        on:click={() => editItem(item, i)}>Edit</button
                    >
                </div>
                {#if item?.description?.length}
                    <div class="text-sm whitespace-pre-wrap py-1">
                        {item.description}
                    </div>
                {/if}
            </div>
        </div>
    {/each}

    <button
        type="button"
        on:click={showDialog}
        class="w-full text-center p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
    >
        <FontAwesomeIcon icon={faPlus} />
    </button>
</div>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<dialog
    bind:this={dialogElement}
    class="p-4 rounded-lg backdrop:bg-black backdrop:opacity-50"
    on:mousedown={handleClickOutside}
>
    <div class="w-96">
        <div class="flex justify-between items-center mb-4">
            <h2 class="text-xl">
                {isEditing ? "Edit" : "Add New"}
                {dialogTitle}
            </h2>
            <button
                class="text-gray-500 hover:text-gray-700"
                on:click={closeDialog}
            >
                <FontAwesomeIcon icon={faTimes} />
            </button>
        </div>
        <div class="flex w-full gap-2">
            <input
                type="text"
                bind:value={newItemName}
                placeholder="Name"
                class="flex-1 p-2 mb-2 border rounded"
            />
            {#if showQuantity}
                <input
                    type="number"
                    bind:value={newItemQuantity}
                    min="1"
                    placeholder="Quantity"
                    class="p-2 mb-2 border rounded w-16"
                />
            {/if}
        </div>

        <textarea
            bind:value={newItemDescription}
            placeholder="Description"
            class="w-full p-2 mb-4 border rounded h-32 resize-none"
        />
        <div class="flex justify-between gap-2">
            {#if isEditing}
                <button
                    class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                    on:click={deleteItem}
                >
                    <FontAwesomeIcon icon={faTrash} />
                    Delete
                </button>
            {:else}
                <div></div>
            {/if}
            <div class="flex gap-2">
                <button
                    class="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                    on:click={closeDialog}
                >
                    Cancel
                </button>
                <button
                    class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    on:click={addItem}
                >
                    {isEditing ? "Save" : "Add"}
                </button>
            </div>
        </div>
    </div>
</dialog>

<style>
    dialog::backdrop {
        background: rgba(0, 0, 0, 0.5);
    }
</style>
