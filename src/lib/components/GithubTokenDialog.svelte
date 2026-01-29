<script>
    import { settingsStore } from "../stores/settingsStore";
    import { GitHubService } from "../services/githubService";

    export let dialogElement;

    let token = "";
    let error = "";
    let loading = false;

    async function handleSubmit() {
        loading = true;
        error = "";

        try {
            const isValid = await GitHubService.validateToken(token);
            if (isValid) {
                dialogElement.close();
                settingsStore.setGithubToken(token);
            } else {
                error = "Invalid token";
            }
        } catch (e) {
            error = "Failed to validate token";
        } finally {
            loading = false;
        }
    }
</script>

<dialog
    bind:this={dialogElement}
    class="p-4 rounded-lg backdrop:bg-black backdrop:opacity-50 w-full max-w-md"
>
    <div class="w-full">
        <h2 class="text-xl mb-4">GitHub Personal Access Token</h2>
        
        <div class="space-y-4">
            <div class="space-y-2">
                <h3 class="font-medium">New Token</h3>
                <a 
                    href="https://github.com/settings/tokens/new?description=DnD%20Character%20Sheet%20App&scopes=gist"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="block text-blue-500 hover:text-blue-600"
                >
                    Generate new token →
                </a>
                <span class="block text-xs text-gray-500">
                    Select 'gist' scope when creating a new token
                </span>
            </div>

            <div class="space-y-2">
                <h3 class="font-medium">Existing Token</h3>
                <a 
                    href="https://github.com/settings/tokens"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="block text-blue-500 hover:text-blue-600"
                >
                    View existing tokens →
                </a>
                <span class="block text-xs text-gray-500">
                    Find "DnD Character Sheet App" in your tokens list
                </span>
            </div>

            <div class="pt-2">
                <input
                    type="password"
                    bind:value={token}
                    placeholder="Paste your token here (ghp_...)"
                    class="w-full p-2 mb-2 border rounded"
                />
                {#if error}
                    <p class="text-red-500 text-sm mb-2">{error}</p>
                {/if}
            </div>
        </div>

        <div class="flex justify-end gap-2 mt-4">
            <button
                class="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                on:click={() => dialogElement.close()}
            >
                Cancel
            </button>
            <button
                class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                on:click={handleSubmit}
                disabled={loading}
            >
                {loading ? "Validating..." : "Save"}
            </button>
        </div>
    </div>
</dialog>

<style>
    dialog::backdrop {
        background: rgba(0, 0, 0, 0.5);
    }
</style>
