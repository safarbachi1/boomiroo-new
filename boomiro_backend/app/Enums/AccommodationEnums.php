<?php

namespace App\Enums;

class AccommodationEnums
{


    public const TYPE = [
        'villa' => 'ویلا',
        'apartment' => 'آپارتمان',
        'cottage' => 'کلبه',
        'hotel' => 'هتل',
        'ecolodge' => 'بومگردی',
    ];

    public const AreaType = [
        1 => 'کویری',
        2 => 'ساحلی',
        3 => 'بومگردی',
        4 => 'جنگلی',
        5 => 'کوهستانی',
    ];

    public const SleepingSpaceType = [
        'single_bed' => 'تخت یک نفره',
        'double_bed' => 'تخت دو نفره',
        'sofa_bed' => 'مبل تختخواب‌شو',
        'bunk_bed' => 'تخت دو طبقه',
    ];

    public const SpaceType = [
        'entire_place' => 'دربست',
        'semi_private' => 'نیمه دربست',
        'private_room' => 'اتاق خصوصی',
        'shared_room' => 'اتاق مشترک',
    ];

    public const SpaceTypeDescription = [
        'entire_place' => 'در این حالت اقامتگاه بصورت کاملا مستقل در اختیار میهمان قرار میگیرد.',
        'semi_private' => 'در این حالت یک واحد مسکونی در اختیار میهمان قرار می گیرد ولی مواردی همچون ورودی منزل و یا حیاط و محوطه با میزبان یا سایر میهمانها مشترک می‌باشد.',
        'private_room' => 'در این حالت حداقل یک اتاق به صورت اختصاصی به میهمان اختصاص می یابد و سایر فضاها همچون سالن, آشپزخانه و حیاط منزل بصورت مشترک با میزبان یا سایر میهمانان مورداستفاده قرار می گیرد.',
        'shared_room' => 'اتاق مشترک، وضعیتی است که در آن یک اتاق به چند نفر بصورت همزمان اختصاص می یابد. بعنوان مثال اتاق مشترک یک هاستل با چند تخت خواب طبقاتی.',
    ];
    
    public const PermitType = [
        'no_permit' => 'مجوز ندارد',
        'principle_agreement' => 'موافقت اصولی',
        'operation_license' => 'پروانه بهره برداری',
    ];
}