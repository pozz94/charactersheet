<script>
    export let currentPage;
    export let name;
</script>

<nav class="absolute left-full top-0 flex flex-col gap-2">
    <a
        href="#/{name}/charactersheet"
        class="[writing-mode:vertical-lr] bg-amber-50 text-amber-900 px-3 py-1.5
               rounded-r-lg border-t border-b border-r border-amber-200
               hover:bg-amber-100 transition-colors whitespace-nowrap
               {currentPage === 'charactersheet' ? 'bg-amber-100' : ''}"
    >
        Character Sheet
    </a>
    <a
        href="#/{name}/spellcasting"
        class="[writing-mode:vertical-lr] bg-amber-50 text-amber-900 px-3 py-1.5
               rounded-r-lg border-t border-b border-r border-amber-200
               hover:bg-amber-100 transition-colors whitespace-nowrap
               {currentPage === 'spellcasting' ? 'bg-amber-100' : ''}"
    >
        Spellcasting
    </a>
</nav>
