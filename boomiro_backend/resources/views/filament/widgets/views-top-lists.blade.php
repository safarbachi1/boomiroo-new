<x-filament::section>
	<x-slot name="heading">پربازدیدترین‌ها</x-slot>
	@php
		$views = app(\App\Services\RedisPageViewService::class);
		$topStays = $views->getTopStays(10);
		$topTours = $views->getTopTours(10);
	@endphp
	<div class="grid gap-6 md:grid-cols-2">
		<div class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow dark:border-gray-700 dark:bg-gray-800">
			<div class="px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-100">
				پربازدیدترین اقامتگاه‌ها
			</div>
			<div class="overflow-x-auto">
				<table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
					<thead class="bg-gray-50 dark:bg-gray-900/50">
						<tr>
							<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
							<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">بازدید</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
						@forelse($topStays as $id => $count)
							<tr>
								<td class="px-4 py-2 text-sm text-gray-900 dark:text-gray-100">{{ $id }}</td>
								<td class="px-4 py-2 text-sm text-gray-900 dark:text-gray-100">{{ number_format($count) }}</td>
							</tr>
						@empty
							<tr><td colspan="2" class="px-4 py-4 text-sm text-gray-500">داده‌ای نیست</td></tr>
						@endforelse
					</tbody>
				</table>
			</div>
		</div>

		<div class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow dark:border-gray-700 dark:bg-gray-800">
			<div class="px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-100">
				پربازدیدترین تورها
			</div>
			<div class="overflow-x-auto">
				<table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
					<thead class="bg-gray-50 dark:bg-gray-900/50">
						<tr>
							<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
							<th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">بازدید</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
						@forelse($topTours as $id => $count)
							<tr>
								<td class="px-4 py-2 text-sm text-gray-900 dark:text-gray-100">{{ $id }}</td>
								<td class="px-4 py-2 text-sm text-gray-900 dark:text-gray-100">{{ number_format($count) }}</td>
							</tr>
						@empty
							<tr><td colspan="2" class="px-4 py-4 text-sm text-gray-500">داده‌ای نیست</td></tr>
						@endforelse
					</tbody>
				</table>
			</div>
		</div>
	</div>
</x-filament::section>




