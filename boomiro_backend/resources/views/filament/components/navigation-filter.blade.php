<div x-data="{
    searchQuery: $persist('').as('navigationSearchQuery'),
    filter() {
        let query = this.searchQuery.toLowerCase().trim();
        let groups = $el.closest('.fi-sidebar').querySelectorAll('.fi-sidebar-group[data-group-label]');

        if (!query) {
            groups.forEach((group) => {
                group.style.display = '';
                group.querySelectorAll('.fi-sidebar-item').forEach(item => item.style.display = '');
            });
            return;
        }

        groups.forEach((group) => {
            let groupLabel = group.getAttribute('data-group-label')?.toLowerCase() || '';
            let groupText = group.querySelector('.fi-sidebar-group-button')?.textContent.toLowerCase() || '';
            let matchesGroup = groupLabel.includes(query) || groupText.includes(query);

            let hasVisible = false;
            group.querySelectorAll('.fi-sidebar-item').forEach(item => {
                let text = item.textContent.toLowerCase();
                let isCluster = item.classList.contains('fi-sidebar-cluster-item');
                let visible = !isCluster && (text.includes(query) || matchesGroup);
                item.style.display = visible ? '' : 'none';
                if (visible) hasVisible = true;
            });

            group.style.display = hasVisible || matchesGroup ? '' : 'none';
        });
    },
    clear() {
        this.searchQuery = '';
        this.filter();
    },
    collapseAll() {
        $el.closest('.fi-sidebar').querySelectorAll('.fi-sidebar-group[data-group-label]').forEach(group => {
            const items = group.querySelector('.fi-sidebar-group-items');
            if (items) items.style.display = 'none';
        });
    },
    expandAll() {
        $el.closest('.fi-sidebar').querySelectorAll('.fi-sidebar-group[data-group-label]').forEach(group => {
            const items = group.querySelector('.fi-sidebar-group-items');
            if (items) items.style.display = 'block';
        });
    }
}" class="fi-sidebar-nav-item px-2 py-2 mb-4">
    <div class="flex items-center gap-2" style="direction: rtl;">
        <div class="relative w-full bg-white rounded-lg shadow-sm ring-1 ring-gray-200 focus-within:ring-2 focus-within:ring-primary-600 dark:focus-within:ring-primary-500 focus-within:ring-offset-2 focus-within:ring-offset-primary-500">
            <x-filament::input placeholder="جستجو..." x-model="searchQuery" @input.debounce.300ms="filter()"
                @keydown.escape="clear()" @keydown.ctrl.k.prevent.document="$refs.search.focus()" class="pr-8 w-full bg-transparent text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-0"
                x-ref="search" type="text" />

            {{-- CLEAR BUTTON --}}
            <button type="button" @click="clear()" x-show="searchQuery.length > 0" x-transition
                class="absolute left-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 transition-colors bg-gray-100 hover:bg-red-100 hover:!text-red-600 dark:!hover:bg-gray-700 dark:!hover:text-gray-300">
                <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                    stroke-width="2" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
        <div class="flex items-center gap-1">
            <button type="button" @click="collapseAll()"
                class="inline-flex items-center justify-center gap-1.5 rounded-lg border 
                border-gray-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 
                shadow-sm hover:bg-gray-50 hover:border-gray-400 
                dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700">
                <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                    stroke-width="2.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round"
                        d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25" />
                </svg>
            </button>
            <button type="button" @click="expandAll()"
                class="inline-flex items-center justify-center gap-1.5 rounded-lg border 
                border-gray-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 
                shadow-sm hover:bg-gray-50 hover:border-gray-400 
                dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700">
                <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                    stroke-width="2.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round"
                        d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                </svg>
            </button>
        </div>
    </div>
</div>
