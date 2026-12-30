<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\JsonResponse;

class AnnouncementController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(
            Notification::query()
                ->where('is_active', true)
                ->orderBy('order')
                ->get(['title'])
        );
    }
}
