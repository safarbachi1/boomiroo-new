<?php

namespace App\Http\Controllers;

use App\Models\Location\City;
use App\Models\Location\Province;
use Illuminate\Http\Request;

class SwaggerController extends Controller
{
    function get_city($id = null)
    {
        try {
            if ($id) {
                $city = City::where('id', $id)
                    ->select('id', 'name', 'province_id')
                    ->first();
                return [
                    'data' => $city
                ];
            } else {
                $cities = City::select('id', 'name', 'province_id')->get();
                return [
                    'data' => $cities
                ];
            }
        } catch (\Throwable $e) {
            return response()->json(['ok' => false, 'message' => $e->getMessage()], 400);
        }
    }
    function get_province($id)
    {
        try {
            if ($id) {
                $province = Province::where('id', $id)
                    ->first();
                return [
                    'data' => $province
                ];
            } else {
                $provinces = Province::get();
                return [
                    'data' => $provinces
                ];
            }
        } catch (\Throwable $e) {
            return response()->json(['ok' => false, 'message' => $e->getMessage()], 400);
        }
    }
}
