<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Faq;
use Illuminate\Http\Request;

class FaqController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'page' => 'nullable|in:accommodation,tour,boomigram',
        ]);

        $page = $request->query('page');

        $faqs = Faq::where('is_active', true)
            ->when($page, function ($query, $page) {
                return $query->where('page', $page);
            })
            ->get();

        return response()->json($faqs);
    }
}
