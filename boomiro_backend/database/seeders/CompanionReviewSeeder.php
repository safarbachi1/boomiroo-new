<?php

namespace Database\Seeders;

use App\Models\CompanionReview;
use Illuminate\Database\Seeder;

class CompanionReviewSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $reviews = [
            [
                'name' => 'احمد محمدی',
                'rating' => 5,
                'comment' => 'تجربه‌ای فوق‌العاده داشتم. خدمات عالی و اقامتگاه بسیار تمیز و مرتب بود. حتماً دوباره از بومیر استفاده می‌کنم.',
                'is_active' => true,
            ],
            [
                'name' => 'فاطمه احمدی',
                'rating' => 4,
                'comment' => 'سفر بسیار لذت‌بخشی بود. تیم بومیر بسیار حرفه‌ای و دلسوز هستند. فقط آرزو می‌کنم گزینه‌های بیشتری در شهر ما داشته باشید.',
                'is_active' => true,
            ],
            [
                'name' => 'علی رضایی',
                'rating' => 5,
                'comment' => 'از کیفیت خدمات بومیر کاملاً راضی هستم. رزرو آسان، پشتیبانی عالی و اقامتگاه‌های با کیفیت. به همه توصیه می‌کنم.',
                'is_active' => true,
            ],
            [
                'name' => 'مریم کریمی',
                'rating' => 5,
                'comment' => 'بهترین تجربه سفر که تا حالا داشتم! همه چیز طبق برنامه پیش رفت و اقامتگاه بهتر از انتظارم بود. ممنون بومیر!',
                'is_active' => true,
            ],
            [
                'name' => 'حسین نوری',
                'rating' => 4,
                'comment' => 'سرویس خوبی دارید ولی امیدوارم در آینده گزینه‌های بیشتری اضافه کنید. در کل راضی بودم از خدماتتان.',
                'is_active' => true,
            ],
            [
                'name' => 'زهرا موسوی',
                'rating' => 5,
                'comment' => 'تشکر از تیم بومیر بابت سفر فوق‌العاده‌ای که برایمان فراهم کردند. همه چیز عالی بود از ابتدا تا انتها.',
                'is_active' => true,
            ],
        ];

        foreach ($reviews as $review) {
            CompanionReview::create($review);
        }
    }
}
