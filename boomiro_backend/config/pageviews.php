<?php

return [
	// Default TTL (seconds) for expirable keys when middleware cannot find a specific policy.
	'default_ttl' => 60 * 60 * 24 * 30, // 30 days

	// TTL policies by "type" used by the resolver/service.
	'ttl' => [
		// Landing pages: do not expire
		'landing_tour' => null,
		'landing_stay' => null,

		// Search and content pages: expire in 30 days by default
		'search_stay' => 60 * 60 * 24 * 30,
		'search_tour' => 60 * 60 * 24 * 30,
		'blog' => 60 * 60 * 24 * 30,
		'boomigram' => 60 * 60 * 24 * 30,
		'home' => 60 * 60 * 24 * 30,
		'generic_page' => 60 * 60 * 24 * 30,
		// API routes: expire in 30 days
		'api_generic' => 60 * 60 * 24 * 30,
	],

	// Route name to key type mapping for WEB routes.
	// Middleware uses these to build keys and apply TTL policies for pages.
	'routes' => [
		// Landing
		'landing.tours.show' => ['type' => 'landing_tour', 'param' => 'tour'], // expects {tour} as id
		'landing.stays.show' => ['type' => 'landing_stay', 'param' => 'stay'], // expects {stay} as id

		// Home
		'home' => ['type' => 'home'],

		// Search
		'search.stays' => ['type' => 'search_stay'],
		'search.tours' => ['type' => 'search_tour'],

		// Blog and Boomigram
		'blog.show' => ['type' => 'blog', 'param' => 'slug'],
		'boomigram.show' => ['type' => 'boomigram', 'param' => 'slug'],

		// Most viewed pages (no counters increment here automatically; typically controller-only)
		'most_viewed.stays' => ['type' => 'generic_page', 'slug' => 'most-viewed-stays'],
		'most_viewed.tours' => ['type' => 'generic_page', 'slug' => 'most-viewed-tours'],
	],

	// API Route name mapping (optional). If not provided, resolver will fall back to "api:{routeName}:views".
	// Example names: api.stays.index, api.stays.show, api.tours.index, api.tours.show, api.search.stays, api.search.tours, api.home.stats
	'api_routes' => [
		// 'api.stays.index' => ['type' => 'api_generic'],
		// 'api.stays.show'  => ['type' => 'api_generic', 'param' => 'stay'],
		// 'api.tours.index' => ['type' => 'api_generic'],
		// 'api.tours.show'  => ['type' => 'api_generic', 'param' => 'tour'],
		// 'api.search.stays' => ['type' => 'api_generic'],
		// 'api.search.tours' => ['type' => 'api_generic'],
	],
];


