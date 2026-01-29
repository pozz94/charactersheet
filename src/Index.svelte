<!--src/routes/+page.svelte-->
<script>
  import { characterStore } from "./lib/stores/characterStore.js";
  import { useTranslations } from "./lib/i18n/i18n.js";
  import { useRouter } from "@dvcol/svelte-simple-router/router";
  import { languageStore } from "./lib/stores/languageStore.js";

  const router = useRouter();
  let characterName = "";

  $: t = useTranslations($languageStore);
</script>

<div class="container mx-auto max-w-2xl px-4 py-8">
  <div class="flex gap-4 mb-8">
    <input
      type="text"
      bind:value={characterName}
      placeholder="New character name"
      class="flex-1 border rounded px-3 py-2"
    />
    <button
      on:click={() => {
        if (characterName.trim()) {
          try {
            const slug = characterStore.addCharacter(characterName);
            characterName = "";
            router.push({ path: `/${slug}/charactersheet/` });
          } catch (error) {
            alert(error.message);
          }
        }
      }}
      class="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
    >
      Create
    </button>
  </div>

  <div class="grid gap-4">
    {#each Object.entries($characterStore.characters) as [slug, character]}
      <div class="flex items-center justify-between p-4 border rounded">
        <span class="text-lg">{character.header.name}</span>
        <div class="flex gap-2">
          <button
            on:click={() => router.push({ path: `/${slug}/charactersheet` })}
            class="bg-blue-100 text-blue-700 px-4 py-1 rounded hover:bg-blue-200"
          >
            Edit
          </button>
          <button
            on:click={() => {
              if (confirm("Delete this character?")) {
                characterStore.deleteCharacter(slug);
              }
            }}
            class="bg-red-100 text-red-700 px-4 py-1 rounded hover:bg-red-200"
          >
            Delete
          </button>
        </div>
      </div>
    {/each}
  </div>
</div>
