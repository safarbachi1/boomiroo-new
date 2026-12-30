<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Accommodation;
use App\Models\AccommodationImage;
use App\Models\Room;
use App\Models\SleepingSpace;
use App\Models\AccommodationRule;
use App\Models\DiscountRule;
use App\Models\PricingCalendar;
use App\Models\Location\City;
use App\Models\Location\Province;
use App\Models\Location\Village;
use App\Models\Facility;
use App\Enums\AccommodationEnums;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Ariaieboy\Jalali\Jalali;
use Illuminate\Support\Facades\Cache;


class AccommodationStepController extends Controller
{
    /**
     * شروع فرآیند ثبت اقامتگاه
     */
    public function start(Request $request)
    {
        // بررسی احراز هویت بومبان
        if (!auth()->guard('passengers_api')->check()) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $boombaan = auth()->guard('passengers_api')->user();
        
        // if ($boombaan->type !== \App\Models\Passenger::TYPE_BOOMBAAN) {
        //     return response()->json(['error' => 'Access denied. Only boombaan users can create accommodations.'], 403);
        // }

        // ایجاد اقامتگاه جدید با وضعیت incomplete
        $accommodation = Accommodation::create([
            'boombaan_id' => $boombaan->id,
            'name' => 'نام موقت',
            'address' => '',
            'description' => '',
            'status_step' => 'incomplete',
            'listing_step' => 1,
            'standard_capacity' => 1,
            'max_capacity' => 1,
            'area' => 0,
            'land_area' => 0,
            'check_in_time' => '14:00',
            'check_out_time' => '12:00',
            'requires_approval' => true,
            'terms_accepted' => false,
            'type' => 'ecolodge',
            'space_type' => 'entire_place',
            'area_type' => 1,
            'permit_type' => 'no_permit',
            'ownership_type' => 'owner',
            'parking_count' => 0,
            'latitude' => 0,
            'longitude' => 0,
            'province_id' => 0,
            'city_id' => 0,
        ]);
        return response()->json([
            'success' => true,
            'data' => [
                'id' => $accommodation->id,
                'url' => "/accommodation/{$accommodation->id}",
                'status' => 'incomplete',
                'listing_step' => 1,
                'units_count' => 1,
            ]
        ]);
    }

    /**
     * مرحله 1: اطلاعات کلی (نام، موقعیت، آدرس)
     */
    public function step1(Request $request, $id)
    {
        $accommodation = $this->getAccommodation($id);
        
        $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string',
            'province_id' => [
                'required',
                Rule::exists(Province::class, 'id'),
            ],
            'city_id' => [
                'required',
                Rule::exists(City::class, 'id'),
            ],
            'village_id' => [
                'nullable',
                Rule::exists(Village::class, 'id'),
            ],
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
        ]);

        $accommodation->update([
            'name' => $request->name,
            'address' => $request->address,
            'province_id' => $request->province_id,
            'city_id' => $request->city_id,
            'village_id' => $request->village_id,
            'latitude' => $request->latitude,
            'longitude' => $request->longitude,
            'listing_step' => 2,
        ]);

        return $this->getAccommodationResponse($accommodation);
    }

    /**
     * مرحله 2: اطلاعات تکمیلی (توضیحات، نوع، مجوز، زمان‌ها)
     */
    public function step2(Request $request, $id)
    {
        $accommodation = $this->getAccommodation($id);
        
        $request->validate([
            'description' => 'required|string|max:1000',
            'type' => 'required|string|in:villa,apartment,cottage,hotel,ecolodge',
            'space_type' => 'required|string|in:entire_place,semi_private,private_room,shared_room',
            'area_type' => 'required|integer|in:1,2,3,4,5',
            'permit_type' => 'required|string|in:no_permit,principle_agreement,operation_license',
            'permit_number' => [
                'nullable',
                'required_if:permit_type,principle_agreement',
                'required_if:permit_type,operation_license',
                'string',
                'max:50'
            ],
            'permit_expiry_date' => [
                'nullable',
                'required_if:permit_type,principle_agreement',
                'required_if:permit_type,operation_license',
                'date'
            ],
            'ownership_type' => 'required|string|in:tenant,owner,representative',
            'parking_count' => 'required|integer|min:0|max:20',
            'check_in_time' => 'required|date_format:H:i',
            'check_out_time' => 'required|date_format:H:i',
        ]);
        $permitExpiryDate = null;
        if ($request->permit_expiry_date) {
            $permitExpiryDate = Jalali::fromFormat('Y/m/d', $request->permit_expiry_date)->toCarbon()->format('Y-m-d');
        }
        $accommodation->update([
            'description' => $request->description,
            'type' => $request->type,
            'space_type' => $request->space_type,
            'area_type' => $request->area_type,
            'permit_type' => $request->permit_type,
            'permit_number' => $request->permit_number,
            'permit_expiry_date' => $permitExpiryDate,
            'ownership_type' => $request->ownership_type,
            'parking_count' => $request->parking_count,
            'check_in_time' => $request->check_in_time,
            'check_out_time' => $request->check_out_time,
            'listing_step' => 3,
        ]);

        return $this->getAccommodationResponse($accommodation);
    }

    /**
     * مرحله 3: آپلود تصاویر
     */
    public function step3(Request $request, $id)
    {
        $accommodation = $this->getAccommodation($id);
    
        DB::beginTransaction();
        try {
            // --- آپلود تصویر اصلی (اگر فرستاده شد)
            if ($request->hasFile('main_images')) {
                $mainImage = $request->file('main_images');
                $mainImagePath = $mainImage->store('accommodations/main', 'public');
                \App\Services\Media\AutoWebpService::convertStoragePath($mainImagePath);
                $accommodation->update(['main_images' => $mainImagePath]);
            }
    
            // --- پردازش تصاویر فرعی
            $newImageIds = []; // نگه داشتن لیست عکس‌های نهایی
            
            // بررسی وجود فایل‌های تصویری
            if ($request->hasFile('images')) {
                // اگر فایل‌ها به صورت آرایه ارسال شده‌اند
                $imageFiles = $request->file('images');
                if (is_array($imageFiles)) {
                    foreach ($imageFiles as $index => $file) {
                        if ($file && $file->isValid()) {
                            $filename = time() . '_' . ($index + 1) . '.' . $file->getClientOriginalExtension();
                            $path = $file->storeAs('accommodations/gallery', $filename, 'public');
                            \App\Services\Media\AutoWebpService::convertStoragePath($path);
                            
                            $imageModel = AccommodationImage::create([
                                'accommodation_id' => $accommodation->id,
                                'image' => $path,
                                'title' => 'تصویر ' . ($index + 1),
                                'is_main' => false,
                                'order' => $index + 1,
                            ]);
                            
                            $newImageIds[] = $imageModel->id;
                        }
                    }
                }
            }
            // بررسی وجود تصاویر در input
            elseif ($request->has('images')) {
                $images = $request->input('images');
                
                // اگر images آرایه است
                if (is_array($images)) {
                    foreach ($images as $index => $image) {
                        // اگر فایل جدید ارسال شده
                        if ($request->hasFile("images.$index")) {
                            $file = $request->file("images.$index");
                            if ($file && $file->isValid()) {
                                $filename = time() . '_' . ($index + 1) . '.' . $file->getClientOriginalExtension();
                                $path = $file->storeAs('accommodations/gallery', $filename, 'public');
                            \App\Services\Media\AutoWebpService::convertStoragePath($path);
                                
                                $imageModel = AccommodationImage::create([
                                    'accommodation_id' => $accommodation->id,
                                    'image' => $path,
                                    'title' => 'تصویر ' . ($index + 1),
                                    'is_main' => false,
                                    'order' => $index + 1,
                                ]);
                                
                                $newImageIds[] = $imageModel->id;
                            }
                        }
                        // اگر URL قبلی ارسال شده
                        elseif (is_string($image) && str_starts_with($image, 'http')) {
                            $relativePath = str_replace(url('/storage') . '/', '', $image);
                            
                            $existing = AccommodationImage::where('accommodation_id', $accommodation->id)
                                ->where('image', $relativePath)
                                ->first();
                            
                            if ($existing) {
                                $existing->update(['order' => $index + 1]);
                                $newImageIds[] = $existing->id;
                            }
                        }
                    }
                }
                // اگر images آرایه نیست
                else {
                    DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => 'فرمت تصاویر نامعتبر است. تصاویر باید به صورت آرایه ارسال شوند.'
                    ], 422);
                }
            }
            
            // 📌 حذف عکس‌هایی که در لیست جدید نیستن
            if (!empty($newImageIds)) {
                AccommodationImage::where('accommodation_id', $accommodation->id)
                    ->whereNotIn('id', $newImageIds)
                    ->delete();
            }
            
            // بررسی حداقل تعداد تصاویر
            $existingCount = AccommodationImage::where('accommodation_id', $accommodation->id)->count();
            if ($existingCount < 4) {
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'حداقل ۴ تصویر باید برای اقامتگاه ثبت شود.'
                ], 422);
            }
    
            $accommodation->update(['listing_step' => 4]);
    
            DB::commit();
            return $this->getAccommodationResponse($accommodation);
    
        } catch (\Exception $e) {
            DB::rollback();
            return response()->json([
                'success' => false,
                'message' => 'خطا در آپلود تصاویر: ' . $e->getMessage()
            ], 500);
        }
    }



    /**
     * مرحله 4: توضیحات فنی (ظرفیت، متراژ، فضاهای خواب)
     */
    public function step4(Request $request, $id)
    {
        $accommodation = $this->getAccommodation($id);
        $request->validate([
            'sleeping_spaces' => 'array',
            'sleeping_spaces.*.room_name' => 'nullable|string|max:255',
            'sleeping_spaces.*.type' => 'nullable|string|in:single_bed,double_bed,sofa_bed,bunk_bed',
            'sleeping_spaces.*.count' => 'nullable|integer|min:1',
        ]);

        DB::beginTransaction();
        try {
            $accommodation->update([
                'standard_capacity' => $request->standard_capacity,
                'max_capacity' => $request->max_capacity,
                'area' => $request->area,
                'land_area' => $request->land_area,
                'listing_step' => 5,
            ]);

            // حذف فضاهای خواب قبلی
            SleepingSpace::where('accommodation_id', $accommodation->id)->delete();

            // ایجاد فضاهای خواب جدید
            if ($request->has('sleeping_spaces') && $accommodation->type !== 'ecolodge') {
                foreach ($request->sleeping_spaces as $sleepingSpace) {
                    SleepingSpace::create([
                        'accommodation_id' => $accommodation->id,
                        'room_name' => $sleepingSpace['room_name'],
                        'type' => $sleepingSpace['type'],
                        'count' => $sleepingSpace['count'],
                    ]);
                }
            }

            DB::commit();
            return $this->getAccommodationResponse($accommodation);

        } catch (\Exception $e) {
            DB::rollback();
            return response()->json([
                'success' => false,
                'message' => 'خطا در ذخیره اطلاعات: ' . $e->getMessage()
            ], 500);
        }
    }

       /**
     * تبدیل فرمت FormData به آرایه درست برای validation
     */
    private function transformRoomsData(Request $request)
    {
        $transformedRooms = [];
        $allInput = $request->all();
        
        // جستجو برای الگوهای rooms[field][index]
        foreach ($allInput as $key => $value) {
            if (preg_match('/^rooms\[(\w+)\]\[(\d+)\]$/', $key, $matches)) {
                $field = $matches[1];
                $index = (int) $matches[2];
                
                if (!isset($transformedRooms[$index])) {
                    $transformedRooms[$index] = [];
                }
                
                if ($field === 'facilities' && is_string($value)) {
                    // تبدیل string JSON به array
                    $transformedRooms[$index][$field] = json_decode($value, true) ?: [];
                } elseif ($field === 'pricing_calendars' && is_string($value)) {
                    // تبدیل string JSON به array برای قیمت‌گذاری
                    $transformedRooms[$index][$field] = json_decode($value, true) ?: [];
                } else {
                    $transformedRooms[$index][$field] = $value;
                }
            }
            // برای images که به صورت rooms[images][index][] می‌آیند
            elseif (preg_match('/^rooms\[images\]\[(\d+)\](\[\])?$/', $key, $matches)) {
                $index = (int) $matches[1];
                
                if (!isset($transformedRooms[$index])) {
                    $transformedRooms[$index] = [];
                }
                
                if (!isset($transformedRooms[$index]['images'])) {
                    $transformedRooms[$index]['images'] = [];
                }
                
                if (is_array($value)) {
                    $transformedRooms[$index]['images'] = array_merge($transformedRooms[$index]['images'], $value);
                } else {
                    $transformedRooms[$index]['images'][] = $value;
                }
            }
        }
        
        // اگر داده‌ها تبدیل شده‌اند، آن‌ها را در request جایگزین کنیم
        if (!empty($transformedRooms)) {
            // مرتب کردن بر اساس index
            ksort($transformedRooms);
            // تبدیل به آرایه indexed
            $transformedRooms = array_values($transformedRooms);
            
            $request->merge(['rooms' => $transformedRooms]);
        }
    }

    /**
     * مرحله 5: اتاق‌ها و قیمت‌گذاری (برای همه انواع اقامتگاه)
     */
    public function step5(Request $request, $id)
    {
        $accommodation = $this->getAccommodation($id);

        if ($accommodation->type === 'ecolodge') {
            // برای بومگردی: اتاق‌ها، قیمت‌گذاری اتاق‌ها، عکس‌ها و امکانات اتاق‌ها
            return $this->handleEcolodgeStep($request, $accommodation);
        } else {
            // برای سایر انواع: قیمت‌گذاری اقامتگاه و امکانات اقامتگاه
            return $this->handleOtherTypesStep($request, $accommodation);
        }
    }

    /**
     * مدیریت step5 برای اقامتگاه‌های نوع بومگردی
     */
    private function handleEcolodgeStep(Request $request, $accommodation)
    {
        // تبدیل فرمت FormData به آرایه درست
        $this->transformRoomsData($request);
        
        $request->validate([
            'rooms' => 'required|array|min:1',
            'rooms.*.name' => 'required|string|max:255',
            'rooms.*.min_capacity' => 'required|integer|min:1',
            'rooms.*.max_capacity' => 'required|integer|min:1|gte:rooms.*.min_capacity',
            'rooms.*.extra_person_price' => 'required|integer|min:10000',
            'rooms.*.count' => 'required|integer|min:1',
            'rooms.*.description' => 'nullable|string|max:500',
            'rooms.*.facilities' => 'array',
            'rooms.*.facilities.*' => 'exists:facilities,id',
            'rooms.*.images' => 'array',
            'rooms.*.images.*' => 'image|mimes:jpeg,png,jpg,gif|max:2048',
            'rooms.*.pricing_calendars' => 'required|array|size:4',
            'rooms.*.pricing_calendars.*.season_name' => 'required|string|in:spring,summer,autumn,winter',
            'rooms.*.pricing_calendars.*.weekday_price' => 'required|integer|min:10000',
            'rooms.*.pricing_calendars.*.weekend_price' => 'required|integer|min:10000',
            'rooms.*.pricing_calendars.*.peak_price' => 'required|integer|min:10000',
        ]);

        DB::beginTransaction();
        try {
            // حذف اتاق‌های قبلی و تصاویر آن‌ها
            $oldRooms = Room::where('accommodation_id', $accommodation->id)->get();
            foreach ($oldRooms as $oldRoom) {
                // حذف تصاویر از storage
                $roomImages = DB::table('room_images')->where('room_id', $oldRoom->id)->get();
                foreach ($roomImages as $roomImage) {
                    Storage::disk('public')->delete($roomImage->image_path);
                }
                // حذف رکوردهای تصاویر از دیتابیس
                DB::table('room_images')->where('room_id', $oldRoom->id)->delete();
            }
            Room::where('accommodation_id', $accommodation->id)->delete();

            foreach ($request->rooms as $roomData) {
                $room = Room::create([
                    'accommodation_id' => $accommodation->id,
                    'name' => $roomData['name'],
                    'min_capacity' => $roomData['min_capacity'],
                    'max_capacity' => $roomData['max_capacity'],
                    'extra_person_price' => $roomData['extra_person_price'],
                    'count' => $roomData['count'],
                    'description' => $roomData['description'] ?? '',
                ]);

                // اتصال امکانات اتاق
                if (isset($roomData['facilities'])) {
                    $room->facilities()->sync($roomData['facilities']);
                }

                // ذخیره تصاویر اتاق
                if (isset($roomData['images']) && is_array($roomData['images'])) {
                    foreach ($roomData['images'] as $image) {
                        if ($image && $image->isValid()) {
                            $imageName = time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();
                            $imagePath = $image->storeAs('rooms', $imageName, 'public');
                            \App\Services\Media\AutoWebpService::convertStoragePath($imagePath);
                            
                            DB::table('room_images')->insert([
                                'room_id' => $room->id,
                                'image_path' => $imagePath,
                                'created_at' => now(),
                                'updated_at' => now(),
                            ]);
                        }
                    }
                }

                // ایجاد قیمت‌گذاری اتاق برای 4 فصل
                if (isset($roomData['pricing_calendars'])) {
                    foreach ($roomData['pricing_calendars'] as $pricing) {
                        PricingCalendar::create([
                            'room_id' => $room->id,
                            'season_name' => $pricing['season_name'],
                            'weekday_price' => $pricing['weekday_price'],
                            'weekend_price' => $pricing['weekend_price'],
                            'peak_price' => $pricing['peak_price'],
                        ]);
                    }
                }
            }

            $accommodation->update(['listing_step' => 7]);

            DB::commit();
            return $this->getAccommodationResponse($accommodation);
        } catch (\Exception $e) {
            DB::rollback();
            return response()->json([
                'success' => false,
                'message' => 'خطا در ذخیره اتاق‌ها: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * مدیریت step5 برای سایر انواع اقامتگاه‌ها
     */
    private function handleOtherTypesStep(Request $request, $accommodation)
    {
        $request->validate([
            'pricing_calendars' => 'required|array|size:4',
            'pricing_calendars.*.season_name' => 'required|string|in:spring,summer,autumn,winter',
            'pricing_calendars.*.weekday_price' => 'required|integer|min:10000',
            'pricing_calendars.*.weekend_price' => 'required|integer|min:10000',
            'pricing_calendars.*.peak_price' => 'required|integer|min:10000',
            'facilities' => 'array',
            'facilities.*' => 'exists:facilities,id',
        ]);

        DB::beginTransaction();
        try {
            // حذف قیمت‌گذاری قبلی
            PricingCalendar::where('accommodation_id', $accommodation->id)->delete();

            // ایجاد قیمت‌گذاری جدید برای اقامتگاه
            foreach ($request->pricing_calendars as $pricing) {
                PricingCalendar::create([
                    'accommodation_id' => $accommodation->id,
                    'season_name' => $pricing['season_name'],
                    'weekday_price' => $pricing['weekday_price'],
                    'weekend_price' => $pricing['weekend_price'],
                    'peak_price' => $pricing['peak_price'],
                ]);
            }

            // اتصال امکانات اقامتگاه
            if ($request->has('facilities')) {
                $accommodation->facilities()->sync($request->facilities);
            }

            $accommodation->update(['listing_step' => 7]);

            DB::commit();
            return $this->getAccommodationResponse($accommodation);
        } catch (\Exception $e) {
            DB::rollback();
            return response()->json([
                'success' => false,
                'message' => 'خطا در ذخیره قیمت‌گذاری: ' . $e->getMessage()
            ], 500);
        }
    }



    /**
     * مرحله 7: قوانین و تخفیف‌ها
     */
    public function step6(Request $request, $id)
    {
        $accommodation = $this->getAccommodation($id);

        $request->validate([
            'rules' => 'array',
            'rules.*.rule_key' => 'required|string|in:party_music_rule,smoking_rule,home_responsibility_rule',
            'rules.*.value' => 'required|string|in:forbidden,allowed',
            'discount_rules' => 'array|size:2',
            'discount_rules.*.title' => 'required|string|in:short,long',
            'discount_rules.*.min_days' => 'required|integer|min:1',
            'discount_rules.*.discount_percent' => 'required|integer|min:0|max:20',
            'cancel_policy' => 'required|string|in:mild,moderate,strict',
        ]);

        DB::beginTransaction();
        try {
            // حذف قوانین قبلی
            AccommodationRule::where('accommodation_id', $accommodation->id)->delete();
            DiscountRule::where('accommodation_id', $accommodation->id)->delete();

            // ایجاد قوانین جدید
            if ($request->has('rules')) {
                foreach ($request->rules as $rule) {
                    AccommodationRule::create([
                        'accommodation_id' => $accommodation->id,
                        'rule_key' => $rule['rule_key'],
                        'value' => $rule['value'],
                    ]);
                }
            }

            // ایجاد قوانین تخفیف
            if ($request->has('discount_rules')) {
                foreach ($request->discount_rules as $discountRule) {
                    DiscountRule::create([
                        'accommodation_id' => $accommodation->id,
                        'title' => $discountRule['title'],
                        'min_days' => $discountRule['min_days'],
                        'discount_percent' => $discountRule['discount_percent'],
                    ]);
                }
            }

            $accommodation->update([
                'cancel_policy' => $request->cancel_policy,
                'listing_step' => 7,
            ]);

            DB::commit();
            return $this->getAccommodationResponse($accommodation);
        } catch (\Exception $e) {
            DB::rollback();
            return response()->json([
                'success' => false,
                'message' => 'خطا در ذخیره قوانین: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * مرحله 8: تنظیمات نهایی
     */
    public function step7(Request $request, $id)
    {
        $accommodation = $this->getAccommodation($id);
    
        $request->validate([
            'requires_approval' => 'required|boolean',
            'terms_accepted' => 'required|boolean|accepted',
        ]);
    
        // بروزرسانی اطلاعات اقامتگاه
        $accommodation->update([
            'requires_approval' => $request->requires_approval,
            'terms_accepted' => true,
            'status_step' => 'pending_approval',
            'listing_step' => 7,
        ]);
    
        // دریافت کاربر مرتبط با اقامتگاه
        $passenger = $accommodation->boombaan ?? $accommodation->passenger ?? null;
    
        if ($passenger && $passenger->type === \App\Models\Passenger::TYPE_TRAVELER) {
            $passenger->update(['type' => \App\Models\Passenger::TYPE_BOOMBAAN]);
            \App\Events\BoombanRegistered::dispatch($passenger);
        }

        \App\Events\ListingCreated::dispatch($accommodation);
    
        // پاسخ شامل اقامتگاه و اطلاعات کاربر
        return response()->json([
            'accommodation' => $accommodation->fresh(),
            'user' => $passenger ? $passenger->fresh() : null,
        ]);
    }


    /**
     * دریافت وضعیت اقامتگاه
     */
    public function status($id)
    {
        $accommodation = $this->getAccommodation($id);
        return $this->getAccommodationResponse($accommodation);
    }

    /**
     * دریافت اطلاعات کامل اقامتگاه
     */
    public function getFullAccommodation($id)
    {
        // برای API عمومی، نیازی به بررسی بومبان نیست
        // غیرفعال کردن global scope برای نمایش همه اقامتگاه‌ها (حتی در حال ساخت)
        $accommodation = Accommodation::withoutGlobalScope('approved_published')->with([
            'province',
            'city',
            'village',
            'images',
            'facilities',
            'rooms.facilities',
            'rooms.pricingCalendars',
            'rooms.images',
            'pricingCalendars',
            'rules',
            'discountRules',
            'sleeping_spaces',
            'boombaan:id,full_name,mobile'
        ])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $accommodation->id,
                'url' => "/accommodation/{$accommodation->id}",
                'status' => $accommodation->status_step ?? 'published',
                'listing_step' => $accommodation->listing_step,
                'units_count' => 1,

                // اطلاعات اصلی
                'name' => $accommodation->name,
                'description' => $accommodation->description,
                'address' => $accommodation->address,
                'location' => [
                    'province' => $accommodation->province,
                    'city'     => $accommodation->city,
                    'village'  => $accommodation->village,
                ],
                'geo' => [
                    'lat' => (float) $accommodation->latitude,
                    'lng' => (float) $accommodation->longitude,
                ],

                // بومبان
                'boombaan' => $accommodation->boombaan ? [
                    'id' => $accommodation->boombaan->id,
                    'name' => $accommodation->boombaan->full_name,
                    'mobile' => $accommodation->boombaan->mobile,
                ] : null,

                // نوع و ویژگی‌ها
                'type' => $accommodation->type,
                'type_label' => \App\Enums\AccommodationEnums::TYPE[$accommodation->type] ?? $accommodation->type,
                'space_type' => $accommodation->space_type,
                'space_type_label' => \App\Enums\AccommodationEnums::SpaceType[$accommodation->space_type] ?? $accommodation->space_type,
                'area_type' => $accommodation->area_type,
                'area_type_label' => \App\Enums\AccommodationEnums::AreaType[$accommodation->area_type] ?? 'نامشخص',
                'permit_type' => $accommodation->permit_type,
                'permit_type_label' => \App\Enums\AccommodationEnums::PermitType[$accommodation->permit_type] ?? $accommodation->permit_type,
                'permit_number' => $accommodation->permit_number,
                'permit_expiry_date' => $accommodation->permit_expiry_date,
                'permit_expiry_date_shamsi' => $accommodation->permit_expiry_date
                    ? Jalali::forge($accommodation->permit_expiry_date)->format('Y/m/d')
                    : null,
                'ownership_type' => $accommodation->ownership_type,
                'ownership_type_label' => [
                    'tenant' => 'مستاجر',
                    'owner' => 'مالک',
                    'representative' => 'نماینده یا وکیل مالک',
                ][$accommodation->ownership_type] ?? $accommodation->ownership_type,

                // ظرفیت و متراژ
                'standard_capacity' => $accommodation->standard_capacity,
                'max_capacity' => $accommodation->max_capacity,
                'area' => $accommodation->area,
                'land_area' => $accommodation->land_area,
                'parking_count' => $accommodation->parking_count,

                // زمان‌ها
                'check_in_time'  => \Carbon\Carbon::parse($accommodation->check_in_time)->format('H:i'),
                'check_out_time' => \Carbon\Carbon::parse($accommodation->check_out_time)->format('H:i'),


                // تصاویر
                'main_images' => $accommodation->main_images ? asset('storage/' . $accommodation->main_images) : null,
                'images' => $accommodation->images->map(function ($image) {
                    return [
                        'id' => $image->id,
                        'url' => asset('storage/' . $image->image),
                        'title' => $image->title,
                        'is_main' => $image->is_main,
                        'sort' => $image->order,
                    ];
                }),

                // امکانات
                'facilities' => collect([
                    [
                        'group_name' => 'امکانات رفاهی',
                        'group_ids' => [1, 3],
                    ],
                    [
                        'group_name' => 'امکانات ایمنی',
                        'group_ids' => [5, 7],
                    ],
                    [
                        'group_name' => 'امکانات بهداشتی',
                        'group_ids' => [2],
                    ],
                ])->map(function ($group) use ($accommodation) {

                    $items = $accommodation->facilities
                        ->whereIn('group_id', $group['group_ids'])
                        ->map(fn ($facility) => [
                            'id' => $facility->id,
                            'name' => $facility->name,
                        ])
                        ->values();

                    if ($items->isEmpty()) {
                        return null;
                    }

                    return [
                        'group_name' => $group['group_name'],
                        'facilities' => $items,
                    ];
                })->filter()->values(),

                // فضاهای خواب
                'sleeping_spaces' => $accommodation->sleeping_spaces->map(function ($space) {
                    return [
                        'room_name' => $space->room_name,
                        'type' => $space->type,
                        'type_label' => \App\Enums\AccommodationEnums::SleepingSpaceType[$space->type] ?? $space->type,
                        'count' => $space->count,
                    ];
                }),

               // اتاق‌ها (برای ecolodge)
                'rooms' => $accommodation->rooms->map(function ($room) {
                    $facilityGroups = [
                        [
                            'group_name' => 'امکانات رفاهی',
                            'group_ids' => [1, 3],
                        ],
                        [
                            'group_name' => 'امکانات ایمنی',
                            'group_ids' => [5, 7],
                        ],
                        [
                            'group_name' => 'امکانات بهداشتی',
                            'group_ids' => [2],
                        ],
                    ];

                    return [
                        'id' => $room->id,
                        'name' => $room->name,
                        'min_capacity' => $room->min_capacity,
                        'max_capacity' => $room->max_capacity,
                        'extra_person_price' => $room->extra_person_price,
                        'count' => $room->count,
                        'description' => $room->description,
                        'facilities' => collect($facilityGroups)->map(function ($group) use ($room) {

                            $items = $room->facilities
                                ->whereIn('group_id', $group['group_ids'])
                                ->map(fn ($facility) => [
                                    'id' => $facility->id,
                                    'name' => $facility->name,
                                ])
                                ->values();

                            if ($items->isEmpty()) {
                                return null;
                            }

                            return [
                                'group_name' => $group['group_name'],
                                'facilities' => $items,
                            ];
                        })->filter()->values(),
                        'images' => $room->images->map(function ($image) {
                            return [
                                'id' => $image->id,
                                'url' => asset('storage/'.$image->image_path),
                            ];
                        }),
                        'pricing_calendars' => $room->pricingCalendars->map(function ($pricing) {
                            $seasonNames = [
                                'spring' => 'بهار',
                                'summer' => 'تابستان',
                                'autumn' => 'پاییز',
                                'winter' => 'زمستان',
                            ];

                            return [
                                'season_name' => $pricing->season_name,
                                'season_label' => $seasonNames[$pricing->season_name] ?? $pricing->season_name,
                                'weekday_price' => $pricing->weekday_price,
                                'weekend_price' => $pricing->weekend_price,
                                'peak_price' => $pricing->peak_price,
                            ];
                        }),
                    ];
                }),
                // قیمت‌گذاری اقامتگاه (برای غیر ecolodge)
                'pricing_calendars' => $accommodation->pricingCalendars->map(function ($pricing) {
                    $seasonNames = [
                        'spring' => 'بهار',
                        'summer' => 'تابستان',
                        'autumn' => 'پاییز',
                        'winter' => 'زمستان',
                    ];

                    return [
                        'season_name' => $pricing->season_name,
                        'season_label' => $seasonNames[$pricing->season_name] ?? $pricing->season_name,
                        'weekday_price' => $pricing->weekday_price,
                        'weekend_price' => $pricing->weekend_price,
                        'peak_price' => $pricing->peak_price,
                    ];
                }),

                // قوانین
                'rules' => $accommodation->rules->map(function ($rule) {
                    $ruleLabels = [
                        'party_music_rule' => 'برگزاری جشن و پخش موزیک',
                        'smoking_rule' => 'استعمال دخانیات',
                        'home_responsibility_rule' => 'همراه داشتن حیوان خانگی',
                    ];

                    $valueLabels = [
                        'forbidden' => 'ممنوع',
                        'allowed' => 'مجاز',
                    ];

                    return [
                        'rule_key' => $rule->rule_key,
                        'rule_label' => $ruleLabels[$rule->rule_key] ?? $rule->rule_key,
                        'value' => $rule->value,
                        'value_label' => $valueLabels[$rule->value] ?? $rule->value,
                    ];
                }),

                // قوانین تخفیف
                'discount_rules' => $accommodation->discountRules->map(function ($rule) {
                    $titleLabels = [
                        'short' => 'تخفیف رزرو کوتاه‌مدت',
                        'long' => 'تخفیف رزرو بلندمدت',
                    ];

                    return [
                        'title' => $rule->title,
                        'title_label' => $titleLabels[$rule->title] ?? $rule->title,
                        'min_days' => $rule->min_days,
                        'discount_percent' => $rule->discount_percent,
                    ];
                }),

                // سیاست لغو
                'cancel_policy' => $accommodation->cancel_policy,
                'cancel_policy_label' => [
                    'mild' => 'سیاست سهل‌گیرانه',
                    'moderate' => 'سیاست متعادل',
                    'strict' => 'سیاست سخت‌گیرانه',
                ][$accommodation->cancel_policy] ?? $accommodation->cancel_policy,
                'cancel_policy_description' => [
                    'mild' => 'در صورتی که رزرو حداقل ۲۴ ساعت قبل از تاریخ ورود لغو گردد، هزینه‌ای دریافت نمی‌شود. در صورت لغو کمتر از ۲۴ ساعت مانده به ورود، اجاره شب اول پرداخت می‌شود.',
                    'moderate' => 'در صورتی که رزرو حداقل ۳ روز کامل قبل از تاریخ ورود لغو گردد، هزینه‌ای دریافت نمی‌شود. در صورت لغو کمتر از ۳ روز مانده به ورود، اجاره شب اول پرداخت می‌شود.',
                    'strict' => 'در صورتی که رزرو حداقل ۵ روز قبل از تاریخ ورود لغو گردد، ۱۰٪ صورتحساب به میزبان پرداخت می‌شود. در صورت لغو کمتر از ۵ روز مانده به ورود، اجاره شب اول + ۵۰٪ از شب‌های باقی‌مانده به میزبان پرداخت می‌شود.',
                ][$accommodation->cancel_policy] ?? '',

                // وضعیت
                'requires_approval' => $accommodation->requires_approval,
                'terms_accepted' => $accommodation->terms_accepted,

                // آمار و اطلاعات اضافی
                'statistics' => [
                    'total_rooms' => $accommodation->rooms->count(),
                    'total_images' => $accommodation->images->count(),
                    'total_facilities' => $accommodation->facilities->count(),
                    'has_pricing' => $accommodation->type === 'ecolodge'
                        ? $accommodation->rooms->sum(function ($room) {
                            return $room->pricingCalendars->count();
                        }) > 0
                        : $accommodation->pricingCalendars->count() > 0,
                ],

                // تاریخ‌ها
                'created_at' => $accommodation->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $accommodation->updated_at->format('Y-m-d H:i:s'),
                'created_at_persian' => verta($accommodation->created_at)->format('Y/m/d H:i'),
                'updated_at_persian' => verta($accommodation->updated_at)->format('Y/m/d H:i'),
            ]
        ]);
    }

    /**
     * دریافت لیست استان‌ها
     */
    public function getProvinces()
    {
        $provinces = Province::select('id', 'name')->orderBy('name')->get();
        
        return response()->json([
            'success' => true,
            'data' => $provinces
        ]);
    }

    /**
     * دریافت لیست شهرهای یک استان
     */
    public function getCities($provinceId)
    {
        $cities = City::where('province_id', $provinceId)
            ->select('id', 'name')
            ->orderBy('name')
            ->get();
        
        return response()->json([
            'success' => true,
            'data' => $cities
        ]);
    }

    /**
     * دریافت لیست روستاهای یک شهر
     */
    public function getVillages($cityId)
    {
        $villages = Village::where('city_id', $cityId)
            ->select('id', 'title as name', 'lat as latitude', 'lon as longitude')
            ->orderBy('title')
            ->get();
        
        return response()->json([
            'success' => true,
            'data' => $villages
        ]);
    }


    /**
     * دریافت لیست امکانات
     */
    /**
     * دریافت لیست امکانات
     */
    public function getFacilities()
    {
        $facilities = Facility::select('id', 'name', 'group_id')->get();

        $facilityGroups = [
            [
                'group_name' => 'امکانات رفاهی',
                'group_ids' => [1, 3],
            ],
            [
                'group_name' => 'امکانات ایمنی',
                'group_ids' => [5, 7],
            ],
            [
                'group_name' => 'امکانات بهداشتی',
                'group_ids' => [2],
            ],
        ];

        $result = collect($facilityGroups)->map(function ($group) use ($facilities) {
            return [
                'group_name' => $group['group_name'],
                'facilities' => $facilities
                    ->whereIn('group_id', $group['group_ids'])
                    ->map(fn ($facility) => [
                        'id' => $facility->id,
                        'name' => $facility->name,
                    ])
                    ->values(),
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $result->values(),
        ]);
    }

    /**
     * دریافت انواع اقامتگاه
     */
    public function getAccommodationTypes()
    {
        $types = collect(AccommodationEnums::TYPE)->map(function ($label, $key) {
            return [
                'key' => $key,
                'label' => $label,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'data' => $types
        ]);
    }

    /**
     * دریافت انواع فضا
     */
    public function getSpaceTypes()
    {
        $types = collect(AccommodationEnums::SpaceType)->map(function ($label, $key) {
            return [
                'key' => $key,
                'label' => $label,
                'description' => AccommodationEnums::SpaceTypeDescription[$key] ?? null,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'data' => $types
        ]);
    }

    /**
     * دریافت انواع منطقه
     */
    public function getAreaTypes()
    {
        $types = collect(AccommodationEnums::AreaType)->map(function ($label, $key) {
            return [
                'key' => $key,
                'label' => $label,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'data' => $types
        ]);
    }

    /**
     * دریافت انواع مجوز
     */
    public function getPermitTypes()
    {
        $types = collect(AccommodationEnums::PermitType)->map(function ($label, $key) {
            return [
                'key' => $key,
                'label' => $label,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'data' => $types
        ]);
    }

    /**
     * دریافت انواع فضای خواب
     */
    public function getSleepingSpaceTypes()
    {
        $types = collect(AccommodationEnums::SleepingSpaceType)->map(function ($label, $key) {
            return [
                'key' => $key,
                'label' => $label,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'data' => $types
        ]);
    }

    /**
     * دریافت اقامتگاه با بررسی دسترسی
     */
    private function getAccommodation($id)
    {
        $boombaan = auth()->guard('passengers_api')->user();

        // غیرفعال کردن global scope برای نمایش همه اقامتگاه‌های بومبان (حتی در حال ساخت)
        $accommodation = Accommodation::withoutGlobalScope('approved_published')
            ->where('id', $id)
            ->where('boombaan_id', $boombaan->id)
            ->firstOrFail();

        return $accommodation;
    }

    /**
     * تولید پاسخ استاندارد
     */
    private function getAccommodationResponse($accommodation)
    {
        $accommodation->load([
            'province', 
            'city', 
            'village', 
            'images', 
            'facilities',
            'rooms.facilities',
            'rooms.pricingCalendars',
            'pricingCalendars',
            'rules',
            'discountRules',
            'sleeping_spaces'
        ]);

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $accommodation->id,
                'url' => "/accommodation/{$accommodation->id}",
                'status' => $accommodation->status_step ?? 'incomplete',
                'listing_step' => $accommodation->listing_step,
                'units_count' => 1,
                
                // اطلاعات اصلی
                'name' => $accommodation->name,
                'description' => $accommodation->description,
                'address' => $accommodation->address,
                'province_id' => $accommodation->province_id,
                'city_id' => $accommodation->city_id,
                'village_id' => $accommodation->village_id,
                'geo' => [
                    'lat' => (float) $accommodation->latitude,
                    'lng' => (float) $accommodation->longitude,
                ],
                
                // نوع و ویژگی‌ها
                'type' => $accommodation->type,
                'space_type' => $accommodation->space_type,
                'area_type' => $accommodation->area_type,
                'permit_type' => $accommodation->permit_type,
                'permit_number' => $accommodation->permit_number,
                'permit_expiry_date' => $accommodation->permit_expiry_date,
                'ownership_type' => $accommodation->ownership_type,
                
                // ظرفیت و متراژ
                'standard_capacity' => $accommodation->standard_capacity,
                'max_capacity' => $accommodation->max_capacity,
                'area' => $accommodation->area,
                'land_area' => $accommodation->land_area,
                'parking_count' => $accommodation->parking_count,
                
                // زمان‌ها
                'check_in_time' => $accommodation->check_in_time,
                'check_out_time' => $accommodation->check_out_time,
                
                // تصاویر
                'main_images' => $accommodation->main_images ? asset('storage/' . $accommodation->main_images) : null,
                'images' => $accommodation->images->map(function ($image) {
                    return [
                        'id' => $image->id,
                        'url5' => asset('storage/' . $image->image),
                        'title' => $image->title,
                        'is_main' => $image->is_main,
                        'sort' => $image->order,
                    ];
                }),
                
                // امکانات
                'facilities' => $accommodation->facilities->map(function ($facility) {
                    return [
                        'id' => $facility->id,
                        'name' => $facility->name,
                        'group_id' => $facility->group_id,
                    ];
                }),
                
                // فضاهای خواب
                'sleeping_spaces' => $accommodation->sleeping_spaces->map(function ($space) {
                    return [
                        'room_name' => $space->room_name,
                        'type' => $space->type,
                        'count' => $space->count,
                    ];
                }),
                
                // اتاق‌ها (برای ecolodge)
                'rooms' => $accommodation->rooms->map(function ($room) {
                    return [
                        'id' => $room->id,
                        'name' => $room->name,
                        'min_capacity' => $room->min_capacity,
                        'max_capacity' => $room->max_capacity,
                        'extra_person_price' => $room->extra_person_price,
                        'count' => $room->count,
                        'description' => $room->description,
                        'facilities' => $room->facilities->pluck('id'),
                        'pricing_calendars' => $room->pricingCalendars->map(function ($pricing) {
                            return [
                                'season_name' => $pricing->season_name,
                                'weekday_price' => $pricing->weekday_price,
                                'weekend_price' => $pricing->weekend_price,
                                'peak_price' => $pricing->peak_price,
                            ];
                        }),
                    ];
                }),
                
                // قیمت‌گذاری اقامتگاه (برای غیر ecolodge)
                'pricing_calendars' => $accommodation->pricingCalendars->map(function ($pricing) {
                    return [
                        'season_name' => $pricing->season_name,
                        'weekday_price' => $pricing->weekday_price,
                        'weekend_price' => $pricing->weekend_price,
                        'peak_price' => $pricing->peak_price,
                    ];
                }),
                
                // قوانین
                'rules' => $accommodation->rules->map(function ($rule) {
                    return [
                        'rule_key' => $rule->rule_key,
                        'value' => $rule->value,
                    ];
                }),
                
                // قوانین تخفیف
                'discount_rules' => $accommodation->discountRules->map(function ($rule) {
                    return [
                        'title' => $rule->title,
                        'min_days' => $rule->min_days,
                        'discount_percent' => $rule->discount_percent,
                    ];
                }),
                
                // سیاست لغو
                'cancel_policy' => $accommodation->cancel_policy,
                
                // وضعیت
                'requires_approval' => $accommodation->requires_approval,
                'terms_accepted' => $accommodation->terms_accepted,
                'created_at' => $accommodation->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $accommodation->updated_at->format('Y-m-d H:i:s'),
            ]
        ]);
    }
    
    /**
     * Get cancellation policies
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function getCancellationPolicies()
    {
        $policies = \Cache::rememberForever('cancellation_policies', function () {
            return [
                [
                    'key' => 'mild',
                    'title' => 'سیاست سهل‌گیرانه',
                    'value' => 'سیاست سهل‌گیرانه در صورتی که رزرو حداقل ۲۴ ساعت قبل از تاریخ ورود لغو گردد، هزینه‌ای دریافت نمی‌شود. در صورت لغو کمتر از ۲۴ ساعت مانده به ورود، اجاره شب اول پرداخت می‌شود.'
                ],
                [
                    'key' => 'moderate',
                    'title' => 'سیاست متعادل',
                    'value' => 'سیاست متعادل  در صورتی که رزرو حداقل ۳ روز کامل قبل از تاریخ ورود لغو گردد، هزینه‌ای دریافت نمی‌شود. در صورت لغو کمتر از ۳ روز مانده به ورود، اجاره شب اول پرداخت می‌شود. '
                ],
                [
                    'key' => 'strict',
                    'title' => 'سیاست سخت‌گیرانه',
                    'value' => 'سیاست سخت‌گیرانه  در صورتی که رزرو حداقل ۵ روز قبل از تاریخ ورود لغو گردد، ۱۰٪ صورتحساب به میزبان پرداخت می‌شود. در صورت لغو کمتر از ۵ روز مانده به ورود، اجاره شب اول + ۵۰٪ از شب‌های باقی‌مانده به میزبان پرداخت می‌شود.'
                ]
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $policies
        ]);
    }
}