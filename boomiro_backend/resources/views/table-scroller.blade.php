<div class="table-scroller-actions" x-data="{ open: false }">
    <button type="button" x-on:click="open = ! open"
        x-data="{ tooltip: {} }"
        class="text-white p-2 bg-primary-500 hover:bg-primary-800 focus:ring-2 focus:outline-none focus:ring-primary-300
             font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center mr-2"
        x-init="Alpine.effect(() => {
                if(open = open) {
                    tooltip = false
                    } else {
                        tooltip = {
                            content: 'ابزار حرکت جدول', 
                            theme: Alpine.store('theme') === 'light' ? 'dark' : 'light',
                            placement: document.dir === 'rtl' ? 'left' : 'right'
                        }
                    }
                })
            "
        x-tooltip.html="tooltip">
        <x-heroicon-o-arrows-right-left class="w-4 h-4" />
    </button>
    <span
        x-show="open"
        x-transition:enter="transition ease-in duration-300"
        x-transition:enter-start="opacity-0 scale-90"
        x-transition:enter-end="opacity-100 scale-100"
        x-transition:leave="transition ease-out duration-300"
        x-transition:leave-start="opacity-100 scale-100"
        x-transition:leave-end="opacity-0 scale-90">
        <button type="button" x-on:click="window.scroll({ top:0, left:0, behavior: 'smooth'})"
            class="text-white p-2 bg-primary-500 hover:bg-primary-800 focus:ring-2 focus:outline-none focus:ring-primary-300
         font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center mr-2">
            <x-heroicon-o-chevron-up class="w-4 h-4" />
        </button>
        <button type="button" x-on:click="window.scrollTo({ top: document.body.scrollHeight, left: 0, behavior: 'smooth'})"
            class="text-white p-2 bg-primary-500 hover:bg-primary-800 focus:ring-2 focus:outline-none focus:ring-primary-300
             font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center mr-2">
            <x-heroicon-o-chevron-down class="w-4 h-4" />
        </button>



        <button type="button"
            x-on:click="document.querySelector('.fi-ta-content').scrollBy({ left: +document.querySelector('.fi-ta-content').scrollWidth, behavior: 'smooth' })"
            class="text-white p-2 bg-primary-500 hover:bg-primary-800 focus:ring-2 focus:outline-none focus:ring-primary-300
                     font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center mr-2">
            <x-heroicon-o-chevron-double-right class="w-4 h-4" />
        </button>
        <button type="button"
            x-on:click="document.querySelector('.fi-ta-content').scrollBy({ left: +150, behavior: 'smooth' })"
            class="text-white p-2 bg-primary-500 hover:bg-primary-800 focus:ring-2 focus:outline-none focus:ring-primary-300
             font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center mr-2">
            <x-heroicon-o-chevron-right class="w-4 h-4" />
        </button>
        <button type="button"
            x-on:click="document.querySelector('.fi-ta-content').scrollBy({ left: -150, behavior: 'smooth' })"
            class="text-white p-2 bg-primary-500 hover:bg-primary-800 focus:ring-2 focus:outline-none focus:ring-primary-300
             font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center mr-2">
            <x-heroicon-o-chevron-left class="w-4 h-4" />
        </button>
        <button type="button"
            x-on:click="document.querySelector('.fi-ta-content').scrollBy({ left: -document.querySelector('.fi-ta-content').scrollWidth, behavior: 'smooth' })"
            class="text-white p-2 bg-primary-500 hover:bg-primary-800 focus:ring-2 focus:outline-none focus:ring-primary-300
             font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center mr-2">
            <x-heroicon-o-chevron-double-left class="w-4 h-4" />
        </button>
    </span>
</div>