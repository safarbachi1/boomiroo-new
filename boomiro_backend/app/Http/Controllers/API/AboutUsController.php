<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\AboutUs;
use App\Models\Banner;
use App\Models\CompanionReview;
use App\Models\TeamMember;
use App\Models\Faq;
use Illuminate\Http\Request;

class AboutUsController extends Controller
{
    /**
     * دریافت اطلاعات کامل صفحه درباره ما
     */
    public function index()
    {
        // دریافت اطلاعات درباره ما
        $mainBanner = Banner::where('type', 'about')->where('position', 'landing')->where('is_active', true)->first();
        $sectionBanner = Banner::where('type', 'about')->where('position', 'listing_top')->where('is_active', true)->first();
        // دریافت اعضای فعال تیم
        $teamMembers = TeamMember::active()
            ->ordered()
            ->get()
            ->map(function ($member) {
                return [
                    'id' => $member->id,
                    'first_name' => $member->first_name,
                    'last_name' => $member->last_name,
                    'full_name' => $member->full_name,
                    'position' => $member->position,
                    'image' => $member->image ? asset('storage/' . $member->image) : null,
                ];
            });
        
        // دریافت نظرات فعال همراهان
        $companionReviews = CompanionReview::active()
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($review) {
                return [
                    'id' => $review->id,
                    'name' => $review->name,
                    'avatar' => $review->avatar ? asset('storage/' . $review->avatar) : null,
                    'rating' => $review->rating,
                    'comment' => $review->comment,
                ];
            });
        
        // دریافت سوالات متداول مربوط به درباره ما
        $faqs = Faq::where('is_active', true)
            ->where('page', 'about')
            ->get()
            ->map(function ($faq) {
                return [
                    'id' => $faq->id,
                    'question' => $faq->question,
                    'answer' => $faq->answer,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'main_banner' => $mainBanner && $mainBanner->image_desktop 
                    ? asset('storage/' . $mainBanner->image_desktop) 
                    : null,
                'section_banner' => [
                    'banner_image' => $sectionBanner && $sectionBanner->image_desktop 
                        ? asset('storage/' . $sectionBanner->image_desktop) 
                        : null,
                    'content' => $sectionBanner ? $sectionBanner->description : null,
                ],
                'team_members' => $teamMembers,
                'companion_reviews' => $companionReviews,
                'faqs' => $faqs,
            ]
        ]);
    }
}
