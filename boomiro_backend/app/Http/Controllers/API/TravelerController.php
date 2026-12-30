<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class TravelerController extends Controller
{
    public function tourReservations()
    {
        $user = auth()->user();
        $reservations = $user->tourReservations()->with('tour')->latest()->get();
        return response()->json($reservations);
    }

    public function accommodationReservations()
    {
        $user = auth()->user();
        $reservations = $user->accommodationReservations()->with('accommodation')->latest()->get();
        return response()->json($reservations);
    }
    
}
