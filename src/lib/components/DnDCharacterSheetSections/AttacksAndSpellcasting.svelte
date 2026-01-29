<!-- $lib/components/DnDCharacterSheetSections/AttacksAndSpellcasting.svelte -->
<script>
    export let data;
    export let t;
    export let onUpdate;

    // Convert weapons data to array if it's in object format
    function normalizeWeaponsData(weaponsData) {
        if (!weaponsData) {
            return [
                { name: '', attackBonus: '', damageType: '' },
                { name: '', attackBonus: '', damageType: '' },
                { name: '', attackBonus: '', damageType: '' }
            ];
        }

        // If it's an object with numeric keys, convert to array
        if (!Array.isArray(weaponsData) && typeof weaponsData === 'object') {
            return [0, 1, 2].map(i => ({
                name: weaponsData[i]?.name || '',
                attackBonus: weaponsData[i]?.attackBonus || '',
                damageType: weaponsData[i]?.damageType || ''
            }));
        }

        // If it's already an array, ensure it has 3 items
        if (Array.isArray(weaponsData)) {
            const normalized = [...weaponsData];
            while (normalized.length < 3) {
                normalized.push({ name: '', attackBonus: '', damageType: '' });
            }
            return normalized;
        }

        // Default case
        return [
            { name: '', attackBonus: '', damageType: '' },
            { name: '', attackBonus: '', damageType: '' },
            { name: '', attackBonus: '', damageType: '' }
        ];
    }

    function handleWeaponChange(index, field, value) {
        const normalizedWeapons = normalizeWeaponsData(data.weapons);
        normalizedWeapons[index] = { 
            ...normalizedWeapons[index], 
            [field]: value 
        };
        
        onUpdate({
            ...data,
            weapons: normalizedWeapons,
        });
    }

    // Reactive statement to normalize weapons data
    $: weapons = normalizeWeaponsData(data.weapons);
</script>

<div class="h-full border border-black rounded-lg">
    <div class="h-full flex flex-col gap-3 p-4 w-full">
        <table class="w-full">
            <thead>
                <tr>
                    <th class="text-xs text-gray-400 text-left">{t.attacks.name}</th>
                    <th class="text-xs text-gray-400 text-left">{t.attacks.attackBonus}</th>
                    <th class="text-xs text-gray-400 text-left">{t.attacks.damageType}</th>
                </tr>
            </thead>
            <tbody>
                {#each weapons as weapon, i}
                    <tr>
                        <td>
                            <input
                                value={weapon.name}
                                on:input={(e) => handleWeaponChange(i, "name", e.target.value)}
                                class="w-full bg-gray-100 p-1 text-sm"
                            />
                        </td>
                        <td>
                            <input
                                value={weapon.attackBonus}
                                on:input={(e) => handleWeaponChange(i, "attackBonus", e.target.value)}
                                class="w-full bg-gray-100 p-1 text-sm"
                            />
                        </td>
                        <td>
                            <input
                                value={weapon.damageType}
                                on:input={(e) => handleWeaponChange(i, "damageType", e.target.value)}
                                class="w-full bg-gray-100 p-1 text-sm"
                            />
                        </td>
                    </tr>
                {/each}
            </tbody>
        </table>

        <textarea
            value={data.notes}
            on:input={(e) => onUpdate({ ...data, notes: e.target.value })}
            class="w-full flex-1 p-2 text-sm resize-none border bg-gray-100 rounded"
        />

        <label class="block text-center text-xs uppercase">{t.attacks.title}</label>
    </div>
</div>
