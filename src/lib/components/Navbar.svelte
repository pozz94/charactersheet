<!-- $lib/components/Navbar.svelte -->
<script>
    import { languageStore } from "../stores/languageStore.js";
    import { languages } from "../i18n/i18n.js";
    import { useRouter } from "@dvcol/svelte-simple-router/router";
    import { characterStore } from "../stores/characterStore.js";
    import { settingsStore } from "../stores/settingsStore";
    import GithubTokenDialog from "./GithubTokenDialog.svelte";
    import { faChevronDown, faCloudArrowUp, faFileExport, faFileImport, faGear, faTrash } from "@fortawesome/free-solid-svg-icons";
    import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";

    const router = useRouter();
    let fileInput;

    function goHome() {
        router.push({ path: "/" });
    }

    function handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                characterStore.importData(e.target.result);
                fileInput.value = ""; // Reset file input
            };
            reader.readAsText(file);
        }
    }

    let dialogElement;
    let syncing = false;
    let syncError = "";
    let showDropdown = false;

    async function handleSync() {
        const token = $settingsStore.githubToken;
        if (!token) {
            dialogElement.showModal();
            return;
        }

        syncing = true;
        syncError = "";

        try {
            const gistId = localStorage.getItem("github_gist_id");
            await characterStore.syncWithGithub(token, gistId);
        } catch (error) {
            syncError = "Sync failed";
            console.error(error);
        } finally {
            syncing = false;
        }
    }

    function getEncodedToken() {
        return btoa($settingsStore.githubToken || "");
    }

    function copyEncodedToken() {
        const encoded = getEncodedToken();
        navigator.clipboard.writeText(encoded);
    }

    function importEncodedToken() {
        const encoded = prompt("Enter encoded token:");
        if (encoded) {
            try {
                const token = atob(encoded);
                settingsStore.setGithubToken(token);
            } catch (e) {
                alert("Invalid encoded token");
            }
        }
    }

    function getEncodedCredentials() {
        const credentials = {
            token: $settingsStore.githubToken,
            gistId: localStorage.getItem("github_gist_id"),
        };
        return btoa(JSON.stringify(credentials));
    }

    function copyEncodedCredentials() {
        const encoded = getEncodedCredentials();
        navigator.clipboard.writeText(encoded);
    }

    function importEncodedCredentials() {
        const encoded = prompt("Enter encoded credentials:");
        if (encoded) {
            try {
                const credentials = JSON.parse(atob(encoded));
                settingsStore.setGithubToken(credentials.token);
                localStorage.setItem("github_gist_id", credentials.gistId);
            } catch (e) {
                alert("Invalid encoded credentials");
            }
        }
    }

    function clearGithubCredentials() {
        if (confirm("Are you sure you want to remove GitHub sync?")) {
            settingsStore.clearGithubToken();
            localStorage.removeItem("github_gist_id");
        }
    }

    function handleRemoveSync() {
        if (confirm('Are you sure you want to remove GitHub sync? This will stop automatic backups.')) {
            clearGithubCredentials();
        }
    }
</script>

<nav class="bg-gray-800 shadow-lg">
    <div class="max-w-7xl mx-auto px-4">
        <div class="flex justify-between h-16">
            <!-- Left side -->
            <div class="flex items-center">
                <button
                    on:click={goHome}
                    class="flex items-center space-x-3 text-gray-100 hover:text-white cursor-pointer"
                >
                    <svg
                        class="w-8 h-8"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                        />
                    </svg>
                    <span class="text-xl font-bold">D&D Character Sheets</span>
                </button>
            </div>

            <!-- Right side -->
            <div class="flex items-center space-x-4">
                <!-- Export/Import buttons -->
                <div class="relative">
                    <button
                        on:click={() => showDropdown = !showDropdown}
                        class="px-3 py-1 text-sm bg-gray-700 text-white rounded hover:bg-gray-600 
                               focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center gap-2"
                    >
                        <FontAwesomeIcon icon={faGear} />
                        Backup & Sync
                        <FontAwesomeIcon icon={faChevronDown} class="w-3 h-3" />
                    </button>

                    {#if showDropdown}
                        <div 
                            class="absolute right-0 mt-2 py-2 w-48 bg-white rounded-md shadow-xl z-50"
                            on:mouseleave={() => showDropdown = false}
                        >
                            <button
                                on:click={() => {
                                    characterStore.exportData();
                                    showDropdown = false;
                                }}
                                class="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left flex items-center gap-2"
                            >
                                <FontAwesomeIcon icon={faFileExport} />
                                Export to File
                            </button>
                            
                            <button
                                on:click={() => {
                                    fileInput.click();
                                    showDropdown = false;
                                }}
                                class="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left flex items-center gap-2"
                            >
                                <FontAwesomeIcon icon={faFileImport} />
                                Import from File
                            </button>

                            <hr class="my-2" />

                            {#if $settingsStore.githubToken}
                                <button
                                    on:click={() => {
                                        copyEncodedCredentials();
                                        showDropdown = false;
                                    }}
                                    class="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left flex items-center gap-2"
                                >
                                    <FontAwesomeIcon icon={faCloudArrowUp} />
                                    Share Sync Settings
                                </button>
                                
                                <button
                                    on:click={() => {
                                        handleRemoveSync();
                                        showDropdown = false;
                                    }}
                                    class="px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left flex items-center gap-2"
                                >
                                    <FontAwesomeIcon icon={faTrash} />
                                    Remove Sync
                                </button>
                            {:else}
                                <button
                                    on:click={() => {
                                        importEncodedCredentials();
                                        showDropdown = false;
                                    }}
                                    class="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left flex items-center gap-2"
                                >
                                    <FontAwesomeIcon icon={faCloudArrowUp} />
                                    Import Sync Settings
                                </button>
                                
                                <button
                                    on:click={() => {
                                        handleSync();
                                        showDropdown = false;
                                    }}
                                    class="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left flex items-center gap-2"
                                    disabled={syncing}
                                >
                                    <FontAwesomeIcon icon={faCloudArrowUp} />
                                    {syncing ? 'Syncing...' : 'Setup GitHub Sync'}
                                </button>
                            {/if}
                        </div>
                    {/if}
                </div>

                <input
                    bind:this={fileInput}
                    type="file"
                    accept=".json"
                    on:change={handleFileSelect}
                    class="hidden"
                />

                <!-- Language selector -->
                <div class="relative">
                    <select
                        bind:value={$languageStore}
                        class="appearance-none bg-gray-700 text-white px-4 py-2 pr-8 rounded hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    >
                        {#each Object.keys(languages) as language}
                            <option value={language}
                                >{languages[language].language}</option
                            >
                        {/each}
                    </select>
                    <div
                        class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-white"
                    >
                        <svg
                            class="h-4 w-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M19 9l-7 7-7-7"
                            />
                        </svg>
                    </div>
                </div>
            </div>
        </div>
    </div>
</nav>

<GithubTokenDialog bind:dialogElement />
