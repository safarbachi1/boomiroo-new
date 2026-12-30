<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Setting::query()->create([
            'site_name'        => 'بومیرو',
            'site_description' => 'بومیرو یک کسب و کار اجتماعی مبتنی بر فناوری اطلاعات و ارتباطات در حوزه است؛ که منافع خودش را به منافع روستاییان زحمتکش کشورمان گره زده است.',
            'address'          => 'خیابان کارگر شمالی، خیابان کیومرث شکراله، پلاک 82، طبقه دوم.',
            'site_logo'        => 'images/site_logo.png',
            'site_favicon'     => 'images/site_logo.png',
            'theme_color'      => '#0A4071',
            'support_email'    => 'info@cbiha.com',
            'support_phone'    => '02188630485',
            'copyright'        => 'تمامی حقوق متعلق به وبسایت گردشگری بومیرو می باشد.',
            'social_network'   => [
                'whatsapp'  => 'https://api.whatsapp.com/send?phone=09358752696',
                'instagram' => null,
                "youtube"   => null,
                "facebook"  => null,
                "linkedin"  => null,
                "telegram"  => null,
                "pinterest" => null,
                "x_twitter" => null
            ],
            'seo_title'        => 'شرکت ایزد هور آریا',
            'seo_keywords'     => 'خدمات ارزیابی انطباق,خدمات ممیزی,آزمون‌های غیر مخرب,بازاریابی,سیستم های مدیریت',
        ]);
    }
}
