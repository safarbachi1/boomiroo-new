<?php

namespace App\Filament\Resources;

use App\Enums\AccommodationEnums;
use App\Filament\Resources\AccommodationResource\Pages;
use App\Filament\Resources\AccommodationResource\RelationManagers;
use App\Models\Accommodation;
use App\Models\Location\City;
use Filament\Forms;
use Filament\Forms\Components\CheckboxList;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\TimePicker;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\Wizard;
use Filament\Forms\Components\Wizard\Step;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;
use App\Enums\AccommodationType;
use App\Enums\SpaceType;
use Filament\Forms\Components\Actions\Action;
use Illuminate\Support\HtmlString;
use App\Enums\AreaType;
use App\Enums\PermitType;
use App\Enums\OwnershipType;
use App\Enums\SleepingSpaceType;
use App\Models\Location\Province;
use CodeWithDennis\SimpleAlert\Components\Forms\SimpleAlert;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Grid;
use HusamTariq\FilamentTimePicker\Forms\Components\TimePickerField;
use Icetalker\FilamentStepper\Forms\Components\Stepper;
use Illuminate\Support\Facades\Schema;
use Filament\Forms\Get;
use Filament\Forms\Set;
use App\Models\AccommodationImage;
use App\Models\AccommodationReservation;
use App\Models\Facility;
use App\Models\Location\Village;
use App\Models\Passenger;
use Closure;
use Dotswan\MapPicker\Fields\Map;
use Filament\Tables\Columns\ImageColumn;
use Illuminate\Validation\Rule;
use Filament\Support\Enums\ActionSize;
use Filament\Forms\Components\Actions;
use Filament\Forms\Components\Group;
use Filament\Forms\Components\Hidden;
use Filament\Forms\Components\Radio;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\ToggleButtons;
use Filament\Notifications\Notification;
use Filament\Tables\Columns\Layout\Split;
use Filament\Tables\Columns\Layout\Stack;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\Filter;
use Filament\Tables\Filters\SelectFilter;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Intervention\Image\Facades\Image;
use Illuminate\Support\Str;
use Intervention\Image\ImageManager;
use App\Filament\BaseResource;
use Filament\Tables\Enums\FiltersLayout;



class AccommodationResource extends BaseResource
{
    protected static ?string $model = Accommodation::class;
    protected static ?string $navigationLabel = 'ثبت اقامتگاها ';
    protected static ?string $label = 'اقامتگاه جدید';
    protected static ?int $sort = 1;
    protected static ?string $navigationGroup = 'مدیریت اقامتگاه ها';

    protected static ?string $pluralLabel = ' اقامتگاه ها';
    protected static ?string $navigationIcon = 'heroicon-s-home-modern';
    public static function getGlobalSearchResultTitle(Model $record): string
    {
        return $record->name;
    }

    public static function getGloballySearchableAttributes(): array
    {
        return ['name'];
    }

    public static function canGloballySearch(): bool
    {
        return true;
    }
    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Hidden::make('status_step')
                    ->default(fn () => auth()->user()?->hasRole('super_admin') ? 'published' : 'pending_approval'),
                Wizard::make([
                    Step::make('اطلاعات کلی')->schema([
                        TextInput::make('name')->label('نام کامل اقامتگاه')->required(),
                        Select::make('boombaan_id')
                            ->label('بوم‌بان')
                            ->required()
                            ->relationship(
                                'boombaan',
                                'full_name',
                                fn($query) => $query->where('type', Passenger::TYPE_BOOMBAAN)
                            )
                            ->searchable()
                            ->preload()
                            ->createOptionForm(BoombaanResource::schema())
                            ->createOptionAction(function (Action $action) {
                                return $action
                                    ->modalHeading('افزودن بوم‌بان جدید')
                                    ->modalButton('ثبت بوم‌بان');
                            }),
                        Section::make('موقعیت مکانی اقامتگاه')
                            ->description('آدرس دقیق اقامتگاه، تنها پس از قطعی شدن رزرو برای میهمان ارسال می‌گردد.')
                            ->schema([
                                Select::make('province_id')->options(
                                    fn(callable $get) =>
                                    Province::pluck('name', 'id')
                                )->label('استان')->relationship('province', 'name')->required(),
                               Select::make('city_id')
                                    ->label('شهرستان')
                                    ->options(
                                        fn(callable $get) =>
                                        City::where('province_id', $get('province_id'))->pluck('name', 'id')
                                    )
                                    ->required()
                                    ->reactive()
                                    ->afterStateUpdated(function (Set $set, $state, $livewire, callable $get) {
                                        if (empty($state)) {
                                            return;
                                        }
                                        $city = \App\Models\Location\City::find($state);
                                        $provinceId = $get('province_id');
                                        $province = \App\Models\Location\Province::find($provinceId);
                                        $addressParts = ['ایران'];
                                        if ($province) {
                                            $addressParts[] = $province->name;
                                        }
                                        if ($city) {
                                            $addressParts[] = $city->name;
                                        }
                                        $address = implode('، ', $addressParts);
                                        $curl = curl_init();
                                        curl_setopt_array($curl, [
                                            CURLOPT_URL => "https://api.neshan.org/v4/geocoding?address=" . urlencode($address),
                                            CURLOPT_RETURNTRANSFER => true,
                                            CURLOPT_ENCODING => '',
                                            CURLOPT_MAXREDIRS => 10,
                                            CURLOPT_TIMEOUT => 5,
                                            CURLOPT_FOLLOWLOCATION => true,
                                            CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
                                            CURLOPT_CUSTOMREQUEST => 'GET',
                                            CURLOPT_HTTPHEADER => [
                                                'Api-Key: service.92c0f3d3163b4471bfe989a0c65a5461'
                                            ],
                                        ]);
                                        $response = json_decode(curl_exec($curl), true);
                                        $httpcode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
                                        curl_close($curl);
                                        if ($city && $city->latitude && $city->longitude) {
                                            $location = [
                                                'lat' => $city->latitude,
                                                'lng' => $city->longitude
                                            ];
                                            $set('location_satellite', $location);
                                            $set('location', $location);
                                            $set('latitude', $city->latitude);
                                            $set('longitude', $city->longitude);
                                            $livewire->dispatch('refreshMap');
                                        } elseif ($httpcode == 200 && isset($response['location'])) {
                                            $location = [
                                                'lat' => (float) $response['location']['y'],
                                                'lng' => (float) $response['location']['x']
                                            ];
                                            $set('location', $location);
                                            $set('location_satellite', $location);
                                            $set('latitude', $location['lat']);
                                            $set('longitude', $location['lng']);
                                            $livewire->dispatch('refreshMap');
                                        }
                                    }),
                                Select::make('village_id')
                                    ->label('روستا')
                                    ->live()
                                    ->reactive()
                                    ->options(
                                        fn(callable $get) =>
                                        \App\Models\Location\Village::where('city_id', $get('city_id'))->pluck('title', 'id')
                                    )
                                    ->afterStateUpdated(function (Set $set, $state, $livewire, callable $get) {
                                        // اگر روستا انتخاب نشده باشد، ادامه نمی‌دهیم
                                        if (empty($state) && empty($get('city_id'))) {
                                            return;
                                        }

                                        // دریافت نام‌های استان، شهرستان، و (در صورت وجود) روستا
                                        $provinceId = $get('province_id');
                                        $cityId = $get('city_id');
                                        $villageId = $state;

                                        $province = Province::find($provinceId);
                                        $city = City::find($cityId);
                                        $village = Village::find($villageId);
                                        // ساخت آدرس
                                        $addressParts = ['ایران'];
                                        if ($province) {
                                            $addressParts[] = $province->name;
                                        }
                                        if ($city) {
                                            $addressParts[] = $city->name;
                                        }
                                        if ($village) {
                                            $addressParts[] = $village->title;
                                        }

                                        $address = implode('، ', $addressParts);
                                        // dd($address);

                                        $curl = curl_init();
                                        curl_setopt_array($curl, [
                                            CURLOPT_URL => "https://api.neshan.org/v4/geocoding?address=" . urlencode($address),
                                            CURLOPT_RETURNTRANSFER => true,
                                            CURLOPT_ENCODING => '',
                                            CURLOPT_MAXREDIRS => 10,
                                            CURLOPT_TIMEOUT => 5,
                                            CURLOPT_FOLLOWLOCATION => true,
                                            CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
                                            CURLOPT_CUSTOMREQUEST => 'GET',
                                            CURLOPT_HTTPHEADER => [
                                                'Api-Key: service.92c0f3d3163b4471bfe989a0c65a5461'
                                            ],
                                        ]);

                                        $response = json_decode(curl_exec($curl), true);
                                        $httpcode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
                                        curl_close($curl);
                                        if ($village) {
                                            $location = [
                                                'lat' => $village->lat,
                                                'lng' => $village->lon
                                            ];
                                            // dd($location); // توجه داشته باش که این خط اجرای کد را متوقف می‌کند
                                            $set('location_satellite', $location);
                                            $set('location', $location);
                                            $set('latitude', $village->lat);
                                            $set('longitude', $village->lon);

                                            $livewire->dispatch('refreshMap');
                                        } elseif ($httpcode == 200 && isset($response['location'])) {
                                            $location = [
                                                'lat' => (float) $response['location']['y'],
                                                'lng' => (float) $response['location']['x']
                                            ];

                                            $set('location', $location);
                                            $set('location_satellite', $location);
                                            $set('latitude', $location['lat']);
                                            $set('longitude', $location['lng']);

                                            $livewire->dispatch('refreshMap');
                                        }
                                    })
                                    ->default(fn($record) => $record?->address)
                                    ->reactive(),
                            ])->columns(3),
                        TextInput::make('address')
                            ->live()
                            ->reactive()
                            ->columnSpanFull()
                            ->placeholder("مثال : ایران تهران ...")
                            ->label(__('آدرس کامل اقامتگاه'))
                            ->required()
                            ->debounce(1000),
                        ToggleButtons::make('map_type')
                            ->label('نوع نقشه')
                            ->options([
                                'normal' => 'نقشه عادی',
                                'satellite' => 'ترکیبی (ماهواره‌ای)',
                            ])
                            ->default('normal')
                            ->inline()
                            ->reactive(),
                        Map::make('location')
                            ->reactive()
                            ->live()
                            ->visible(fn(callable $get) => $get('map_type') === 'normal')
                            ->label(__('مکان اقامتگاه روی نقشه'))
                            ->columnSpanFull()
                            ->default([
                                'lat' => 35.6892, // تهران
                                'lng' => 51.3890
                            ])
                            ->afterStateUpdated(function (Set $set, $state) {
                                if (!is_array($state)) return;

                                $set('latitude', $state['lat']);
                                $set('longitude', $state['lng']);

                                $curl = curl_init();
                                curl_setopt_array($curl, [
                                    CURLOPT_URL => "https://api.neshan.org/v5/reverse?lat={$state['lat']}&lng={$state['lng']}",
                                    CURLOPT_RETURNTRANSFER => true,
                                    CURLOPT_ENCODING => '',
                                    CURLOPT_MAXREDIRS => 10,
                                    CURLOPT_TIMEOUT => 5,
                                    CURLOPT_FOLLOWLOCATION => true,
                                    CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
                                    CURLOPT_CUSTOMREQUEST => 'GET',
                                    CURLOPT_HTTPHEADER => [
                                        'Api-Key: service.012631686a524feca5fd0099a214ac1d'
                                    ],
                                ]);

                                $response = json_decode(curl_exec($curl), true);
                                $httpcode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
                                curl_close($curl);

                                if ($httpcode == 200 && isset($response['formatted_address'])) {
                                    $set('address', $response['formatted_address']);
                                }
                            })
                            ->afterStateHydrated(function ($state, $record, Set $set): void {
                                if ($record && $record->latitude && $record->longitude) {
                                    $set('location', [
                                        'lat' => $record->latitude,
                                        'lng' => $record->longitude
                                    ]);
                                }
                            })
                            ->extraStyles([
                                'min-height: 50vh',
                                'border-radius: 50px',
                                'z-index:10',
                            ])
                            ->liveLocation()
                            ->showMarker()
                            ->markerColor('#FFA200')
                            ->showFullscreenControl()
                            ->showZoomControl()
                            ->draggable()
                            ->tilesUrl('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&key=' . env('GOOGLE_MAPS_API_KEY'))
                            ->detectRetina()
                            ->extraControl([
                                'zoomDelta' => 1,
                                'zoomSnap' => 2,
                            ]),
                        Map::make('location_satellite')
                            ->label('موقعیت (ماهواره‌ای)')
                            ->visible(fn(callable $get) => $get('map_type') === 'satellite')
                            ->tilesUrl('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}')
                            ->reactive()
                            ->live()
                            ->label(__('مکان اقامتگاه روی نقشه'))
                            ->columnSpanFull()
                            ->default([
                                'lat' => 35.6892, // تهران
                                'lng' => 51.3890
                            ])
                            ->afterStateUpdated(function (Set $set, $state) {
                                if (!is_array($state)) return;

                                $set('latitude', $state['lat']);
                                $set('longitude', $state['lng']);

                                $curl = curl_init();
                                curl_setopt_array($curl, [
                                    CURLOPT_URL => "https://api.neshan.org/v5/reverse?lat={$state['lat']}&lng={$state['lng']}",
                                    CURLOPT_RETURNTRANSFER => true,
                                    CURLOPT_ENCODING => '',
                                    CURLOPT_MAXREDIRS => 10,
                                    CURLOPT_TIMEOUT => 5,
                                    CURLOPT_FOLLOWLOCATION => true,
                                    CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
                                    CURLOPT_CUSTOMREQUEST => 'GET',
                                    CURLOPT_HTTPHEADER => [
                                        'Api-Key: service.012631686a524feca5fd0099a214ac1d'
                                    ],
                                ]);

                                $response = json_decode(curl_exec($curl), true);
                                $httpcode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
                                curl_close($curl);

                                if ($httpcode == 200 && isset($response['formatted_address'])) {
                                    $set('address', $response['formatted_address']);
                                }
                            })
                            ->afterStateHydrated(function ($state, $record, Set $set): void {
                                if ($record && $record->latitude && $record->longitude) {
                                    $set('location_satellite', [
                                        'lat' => $record->latitude,
                                        'lng' => $record->longitude
                                    ]);
                                }
                            })
                            ->extraStyles([
                                'min-height: 50vh',
                                'border-radius: 50px',
                                'z-index:10',
                            ])
                            ->liveLocation()
                            ->showMarker()
                            ->markerColor('#FFA200')
                            ->showFullscreenControl()
                            ->showZoomControl()
                            ->draggable()
                            ->detectRetina()
                            ->extraControl([
                                'zoomDelta' => 1,
                                'zoomSnap' => 2,
                            ]),


                        Hidden::make('longitude')
                            ->label(__('طول جغرافیایی'))
                            ->reactive()
                            ->default(fn($record) => $record?->longitude),
                        Hidden::make('latitude')
                            ->label(__('عرض جغرافیایی'))
                            ->reactive()
                            ->default(fn($record) => $record?->latitude),
                    ]),

                    Step::make('اطلاعات تکمیلی')->schema([
                        Textarea::make('description')->label('درباره اقامتگاه')->required()->maxLength(1000),
                        Select::make('type')
                            ->label('نوع اقامتگاه')
                            ->options(AccommodationEnums::TYPE)
                            ->reactive()
                            ->default('ecolodge')
                            ->required(),
                        Select::make('space_type')
                            ->label('فضای اقامتگاه')
                            ->options(AccommodationEnums::SpaceType)
                            ->hint(fn($state) => $state ? AccommodationEnums::SpaceTypeDescription[$state] : null)
                            ->required(),
                        Select::make('area_type')
                            ->label('منطقه اقامتگاه')
                            ->options(AccommodationEnums::AreaType)
                            ->required(),
                        Grid::make()->schema([
                            Select::make('permit_type')
                                ->label('مجوز اقامتگاه')
                                ->options(AccommodationEnums::PermitType)
                                ->reactive()
                                ->required(),
                            TextInput::make('permit_number')
                                ->label('شماره مجوز')
                                ->required()
                                ->visible(fn(callable $get) =>
                                in_array($get('permit_type'), ['operation_license', 'principle_agreement'])),
                            DatePicker::make('permit_expiry_date')
                                ->label('تاریخ اعتبار مجوز')
                                ->required()
                                ->visible(fn(callable $get) =>
                                in_array($get('permit_type'), ['operation_license', 'principle_agreement'])),
                        ])->columns(3),

                        Grid::make()->schema([
                            Select::make('ownership_type')
                                ->label('نوع مالکیت')
                                ->options([
                                    'tenant' => 'مستاجر',
                                    'owner' => 'مالک',
                                    'representative' => 'نماینده یا وکیل مالک',
                                ])
                                ->required(),
                            Stepper::make('parking_count')
                                ->label('تعداد پارکینگ')
                                ->default(0)
                                ->minValue(0)
                                ->maxValue(20),
                            TimePickerField::make('check_in_time')->label('ساعت ورود')->okLabel("تایید")->cancelLabel("لغو")->required(),
                            TimePickerField::make('check_out_time')->label('ساعت خروج')->okLabel("تایید")->cancelLabel("لغو")->required(),
                        ])->columns(2),


                    ]),

                    Step::make('آپلود تصاویر')->schema([
                        SimpleAlert::make('photo_guidelines')
                            ->title('راهنمای آپلود تصاویر')
                            ->description(new HtmlString('<div class="text-sm">ارائه تصاویر زیبا و واقعی از اقامتگاه شما می تواند نقش بسیار مهمی در جلب نظر میهمانان ایفا نماید.‏‎‏ لذا: <ul style="list-style-type: disc; padding-right: 1rem;"><li>حداقل 5 عکسِ باکیفیت، از فضای اقامتگاه و نمای ساختمان آپلود کنید.</li><li>ترجیحاً از تصاویر افقی (Landscape) استفاده کنید.</li><li>از آپلود تصاویر "اسکرین شات" اجتناب کنید.</li></ul></div>'))
                            ->color('primary')
                            ->icon('heroicon-o-information-circle')
                            ->columnSpanFull(),
                        Grid::make()->columns(2)->schema([
                            FileUpload::make('main_images')
                                ->label('عکس اصلی')
                                ->required()
                                ->disk('public')
                                ->maxSize(5120)
                                ->acceptedFileTypes(['image/jpeg', 'image/png'])
                                ->directory('accommodations/main'),
                            Repeater::make('images')
                                ->label('عکس‌های فرعی')
                                ->relationship('images')
                                ->schema([
                                    TextInput::make('title')
                                        ->label('عنوان تصویر'),
                                    FileUpload::make('image')
                                        ->label('تصویر')
                                        ->directory('accommodations/gallery')
                                        ->image()

                                        ->imagePreviewHeight('200')
                                        ->required()
                                        ->preserveFilenames()
                                        ->acceptedFileTypes(['image/jpeg', 'image/png']),
                                    TextInput::make('is_main')
                                        ->hidden()
                                        ->default(0),
                                ])
                                ->defaultItems(4)
                                ->minItems(4)
                                ->grid(2)
                                ->itemLabel(
                                    fn(array $state): ?string =>
                                    $state['title'] ?? 'تصویر جدید'
                                ),
                        ])
                    ]),
                    Step::make('توضیحات فنی')->schema([
                        Stepper::make('standard_capacity')
                            ->label('ظرفیت استاندارد')
                            ->required()
                            ->minValue(1)
                            ->default(1)
                            ->reactive(),
                        Stepper::make('max_capacity')
                            ->label('حداکثر ظرفیت')
                            ->required()
                            ->minValue(1)
                            ->default(1)
                            ->rules([
                                fn(Get $get) => function ($attribute, $value, $fail) use ($get) {
                                    if ($value < $get('standard_capacity')) {
                                        $fail('حداکثر ظرفیت باید بزرگتر یا مساوی ظرفیت استاندارد باشد.');
                                    }
                                },
                            ])
                            ->validationMessages([
                                'gte' => 'حداکثر ظرفیت باید بزرگتر یا مساوی ظرفیت استاندارد باشد.',
                            ]),
                        TextInput::make('area')
                            ->label('متراژ زیربنا')
                            ->numeric()
                            ->required()
                            ->minValue(0)
                            ->step(0.01)
                            ->suffix('متر مربع')
                            ->rules(['nullable', 'numeric', 'min:0']),
                        TextInput::make('land_area')
                            ->label('متراژ زمین و محوطه')
                            ->numeric()
                            ->required()
                            ->minValue(0)
                            ->step(0.01)
                            ->suffix('متر مربع')
                            ->rules(['nullable', 'numeric', 'min:0']),
                        Repeater::make('sleeping_spaces')
                            ->visible(fn(Get $get) => $get('type') !== 'ecolodge')
                            ->label('فضای خواب')
                            ->relationship('sleeping_spaces')
                            ->grid(2)
                            ->columnSpanFull()
                            ->schema([
                                TextInput::make('room_name')
                                    ->label('نام اتاق')
                                    ->required()
                                    ->maxLength(255),

                                Select::make('type')
                                    ->label('نوع')
                                    ->options(AccommodationEnums::SleepingSpaceType)
                                    ->required(),

                                Stepper::make('count')
                                    ->label('تعداد ')
                                    ->minValue(1)
                                    ->maxValue(20)
                                    ->default(1)
                                    ->required(),
                            ]),
                    ]),

                    Step::make('اتاق‌ها')->schema([
                        Repeater::make('rooms')->label('لیست اتاق‌ها')->columns(2)->reactive()->schema([
                            TextInput::make('name')->label('نام اتاق')->required(),
                            Stepper::make('min_capacity')->label('حداقل ظرفیت')
                                ->required(),
                            Stepper::make('max_capacity')->label('حداکثر ظرفیت')
                                ->required()
                                ->rules([
                                    fn(Get $get) => function ($attribute, $value, $fail) use ($get) {
                                        if ($value < $get('min_capacity')) {
                                            $fail('حداکثر ظرفیت باید بزرگتر یا مساوی حداقل ظرفیت باشد.');
                                        }
                                    },
                                ])
                                ->validationMessages([
                                    'gte' => 'حداکثر ظرفیت باید بزرگتر یا مساوی حداقل ظرفیت باشد.',
                                ]),
                            TextInput::make('extra_person_price')
                                ->label('هزینه نفر اضافه (تومان)')
                                ->numeric()
                                ->required()
                                ->rules([
                                    fn($get) => function (string $attribute, $value, Closure $fail) use ($get) {
                                        $weekday = (int) $get('pricingCalendars.weekday_price');
                                        $peak = (int) $value;

                                        if ($peak < 10000) {
                                            $fail('قیمت نفر اضافه نباید کمتر از 1۰٬۰۰۰ تومان باشد.');
                                        }
                                    },
                                ]),
                            TextInput::make('count')->numeric()->label('تعداد مشابه'),
                            Textarea::make('description')->label('توضیحات'),
                            Forms\Components\Section::make(' امکانات رفاهی')
                                ->schema([
                                    Forms\Components\CheckboxList::make('facilities')
                                        ->relationship('facilities', 'name')
                                        ->options(
                                            Facility::whereIn('group_id', [1, 3])->pluck('name', 'id')
                                        )
                                        ->columns(5)
                                        ->label('')

                                ])->collapsed()->icon('heroicon-s-wifi')->iconColor('warning'),
                            Forms\Components\Section::make('امکانات ایمنی')
                                ->schema([
                                    Forms\Components\CheckboxList::make('facilities')
                                        ->relationship('facilities', 'name')
                                        ->options(
                                            Facility::whereIn('group_id', [7, 5])->pluck('name', 'id')
                                        )
                                        ->columns(5)
                                        ->label('')

                                ])->collapsed()->icon('heroicon-s-fire')->iconColor('primary'),
                            Forms\Components\Section::make('امکانات بهداشتی')
                                ->schema([
                                    Forms\Components\CheckboxList::make('facilities')
                                        ->relationship('facilities', 'name')
                                        ->options(
                                            Facility::where('group_id', 2)->pluck('name', 'id')
                                        )
                                        ->columns(4)
                                        ->label('')

                                ])->collapsed()->icon('heroicon-s-shield-exclamation')->iconColor('primary'),
                                Forms\Components\Actions::make([
                                Forms\Components\Actions\Action::make('copy_spring_prices')
                                    ->label('کپی قیمت‌های بهار به سایر فصول')
                                    ->icon('heroicon-o-document-duplicate')
                                    ->color('success')
                                    ->action(function ($set, $get) {
                                        $pricingCalendars = $get('pricingCalendars') ?? [];
                                        
                                        // پیدا کردن قیمت‌های فصل بهار (اولین آیتم)
                                        $springPrices = null;
                                        foreach ($pricingCalendars as $calendar) {
                                            if ($calendar['season_name'] === 'spring') {
                                                $springPrices = $calendar;
                                                break;
                                            }
                                        }
                                        
                                        if ($springPrices && !empty($springPrices['weekday_price'])) {
                                            // اعمال قیمت‌های بهار به سایر فصول
                                            $updatedCalendars = [];
                                            foreach ($pricingCalendars as $calendar) {
                                                if ($calendar['season_name'] !== 'spring') {
                                                    $calendar['weekday_price'] = $springPrices['weekday_price'];
                                                    $calendar['weekend_price'] = $springPrices['weekend_price'];
                                                    $calendar['peak_price'] = $springPrices['peak_price'];
                                                }
                                                $updatedCalendars[] = $calendar;
                                            }
                                            $set('pricingCalendars', $updatedCalendars);
                                        }
                                    })
                                    ->requiresConfirmation()
                                    ->modalHeading('کپی قیمت‌های بهار')
                                    ->modalDescription('آیا مطمئن هستید که می‌خواهید قیمت‌های فصل بهار را به سایر فصول کپی کنید؟')
                                    ->modalSubmitActionLabel('بله، کپی کن')
                                    ->modalCancelActionLabel('انصراف')
                            ]),
                            Repeater::make('images')->columnSpanFull()->grid(4)->schema([
                                FileUpload::make('image_path')->required()->label('عکس‌های اتاق')->directory('rooms/images')->image(),
                            ])->relationship('images')->minItems(1),
                            Repeater::make('pricingCalendars')
                                ->label('فصول')
                                ->schema([
                                    Section::make(function ($get) {
                                        $season = $get('season_name');
                                        $seasons = [
                                            'spring' => 'بهار',
                                            'summer' => 'تابستان',
                                            'autumn' => 'پاییز',
                                            'winter' => 'زمستان',
                                        ];
                                        return $seasons[$season] ?? 'فصل ناشناخته';
                                    })
                                        ->columns(3)
                                        ->collapsible()
                                        ->schema([
                                            Hidden::make('season_name'),
                                            TextInput::make('weekday_price')
                                                ->label('قیمت وسط هفته (تومان)')
                                                ->numeric()
                                                ->required()
                                                ->rules([
                                                    fn($get) => function (string $attribute, $state, Closure $fail) {
                                                        if ($state < 10000) {
                                                            $fail('پایین تر از حد مجاز');
                                                        }
                                                    },
                                                ]),
                                            TextInput::make('weekend_price')
                                                ->label('قیمت آخر هفته (تومان)')
                                                ->numeric()
                                                ->required()
                                                ->rules([
                                                    fn($get) => function (string $attribute, $state, Closure $fail) {
                                                        if ($state < 10000) {
                                                            $fail('پایین تر از حد مجاز');
                                                        }
                                                    },
                                                ]),
                                            TextInput::make('peak_price')
                                                ->label('قیمت ایام پیک (تومان)')
                                                ->numeric()
                                                ->required()
                                                ->rules([
                                                    fn($get) => function (string $attribute, $value, Closure $fail) use ($get) {
                                                        if ($value < 10000) {
                                                            $fail('پایین تر از حد مجاز');
                                                        }
                                                    },
                                                ])
                                        ]),
                                ])
                                ->relationship('pricingCalendars')
                                ->columnSpanFull()
                                ->addable(false)
                                ->deletable(false)
                                ->reorderable(false)
                                ->itemLabel(
                                    fn($state) =>
                                    collect([
                                        !empty($state['weekday_price']) ? "قیمت وسط هفته: {$state['weekday_price']} تومان" : null,
                                        !empty($state['weekend_price']) ? "قیمت آخر هفته: {$state['weekend_price']} تومان" : null,
                                        !empty($state['peak_price']) ? "قیمت ایام پیک: {$state['peak_price']} تومان" : null,
                                    ])->filter()->implode(' || ')
                                )
                                ->defaultItems(4)
                                ->default([
                                    [
                                        'season_name' => 'spring',
                                        'weekday_price' => '',
                                        'weekend_price' => '',
                                        'peak_price' => '',
                                    ],
                                    [
                                        'season_name' => 'summer',
                                        'weekday_price' => '',
                                        'weekend_price' => '',
                                        'peak_price' => '',
                                    ],
                                    [
                                        'season_name' => 'autumn',
                                        'weekday_price' => '',
                                        'weekend_price' => '',
                                        'peak_price' => '',
                                    ],
                                    [
                                        'season_name' => 'winter',
                                        'weekday_price' => '',
                                        'weekend_price' => '',
                                        'peak_price' => '',
                                    ],
                                ])
                                ->columns(3)

                        ])->columnSpanFull()->minItems(1)->relationship('rooms'),
                    ])->visible(fn(Get $get) => $get('type') === 'ecolodge'),
                    Step::make('قیمت‌گذاری')
                        ->visible(fn(Get $get) => $get('type') !== 'ecolodge')
                        ->schema([
                            Forms\Components\Actions::make([
                                Forms\Components\Actions\Action::make('copy_spring_prices')
                                    ->label('کپی قیمت‌های بهار به سایر فصول')
                                    ->icon('heroicon-o-document-duplicate')
                                    ->color('success')
                                    ->action(function ($set, $get) {
                                        $pricingCalendars = $get('pricingCalendars') ?? [];
                                        
                                        // پیدا کردن قیمت‌های فصل بهار (اولین آیتم)
                                        $springPrices = null;
                                        foreach ($pricingCalendars as $calendar) {
                                            if ($calendar['season_name'] === 'spring') {
                                                $springPrices = $calendar;
                                                break;
                                            }
                                        }
                                        
                                        if ($springPrices && !empty($springPrices['weekday_price'])) {
                                            // اعمال قیمت‌های بهار به سایر فصول
                                            $updatedCalendars = [];
                                            foreach ($pricingCalendars as $calendar) {
                                                if ($calendar['season_name'] !== 'spring') {
                                                    $calendar['weekday_price'] = $springPrices['weekday_price'];
                                                    $calendar['weekend_price'] = $springPrices['weekend_price'];
                                                    $calendar['peak_price'] = $springPrices['peak_price'];
                                                }
                                                $updatedCalendars[] = $calendar;
                                            }
                                            $set('pricingCalendars', $updatedCalendars);
                                        }
                                    })
                                    ->requiresConfirmation()
                                    ->modalHeading('کپی قیمت‌های بهار')
                                    ->modalDescription('آیا مطمئن هستید که می‌خواهید قیمت‌های فصل بهار را به سایر فصول کپی کنید؟')
                                    ->modalSubmitActionLabel('بله، کپی کن')
                                    ->modalCancelActionLabel('انصراف')
                            ]),
                            Repeater::make('pricingCalendars')
                                ->label('فصول')
                                ->schema([
                                    Section::make(function ($get) {
                                        $season = $get('season_name');
                                        $seasons = [
                                            'spring' => 'بهار',
                                            'summer' => 'تابستان',
                                            'autumn' => 'پاییز',
                                            'winter' => 'زمستان',
                                        ];
                                        return $seasons[$season] ?? 'فصل ناشناخته';
                                    })
                                        ->columns(3)
                                        ->collapsible()
                                        ->schema([
                                            Hidden::make('season_name'),
                                            TextInput::make('weekday_price')
                                                ->label('قیمت وسط هفته (تومان)')
                                                ->numeric()
                                                ->required()
                                                ->rules([
                                                    fn($get) => function (string $attribute, $state, Closure $fail) {
                                                        if ($state < 10000) {
                                                            $fail('پایین تر از حد مجاز');
                                                        }
                                                    },
                                                ]),
                                            TextInput::make('weekend_price')
                                                ->label('قیمت آخر هفته (تومان)')
                                                ->numeric()
                                                ->required()
                                                ->rules([
                                                    fn($get) => function (string $attribute, $state, Closure $fail) {
                                                        if ($state < 10000) {
                                                            $fail('پایین تر از حد مجاز');
                                                        }
                                                    },
                                                ]),
                                            TextInput::make('peak_price')
                                                ->label('قیمت ایام پیک (تومان)')
                                                ->numeric()
                                                ->required()
                                                ->rules([
                                                    fn($get) => function (string $attribute, $value, Closure $fail) use ($get) {
                                                        if ($value < 10000) {
                                                            $fail('پایین تر از حد مجاز');
                                                        }
                                                    },
                                                ])
                                        ]),
                                ])
                                ->relationship('pricingCalendars')
                                ->columnSpanFull()
                                ->addable(false)
                                ->deletable(false)
                                ->reorderable(false)
                                ->itemLabel(
                                    fn($state) =>
                                    collect([
                                        !empty($state['weekday_price']) ? "قیمت وسط هفته: {$state['weekday_price']} تومان" : null,
                                        !empty($state['weekend_price']) ? "قیمت آخر هفته: {$state['weekend_price']} تومان" : null,
                                        !empty($state['peak_price']) ? "قیمت ایام پیک: {$state['peak_price']} تومان" : null,
                                    ])->filter()->implode(' || ')
                                )
                                ->defaultItems(4)
                                ->default([
                                    [
                                        'season_name' => 'spring',
                                        'weekday_price' => '',
                                        'weekend_price' => '',
                                        'peak_price' => '',
                                    ],
                                    [
                                        'season_name' => 'summer',
                                        'weekday_price' => '',
                                        'weekend_price' => '',
                                        'peak_price' => '',
                                    ],
                                    [
                                        'season_name' => 'autumn',
                                        'weekday_price' => '',
                                        'weekend_price' => '',
                                        'peak_price' => '',
                                    ],
                                    [
                                        'season_name' => 'winter',
                                        'weekday_price' => '',
                                        'weekend_price' => '',
                                        'peak_price' => '',
                                    ],
                                ])
                                ->columns(3),
                            Forms\Components\Section::make(' امکانات رفاهی')
                                ->schema([
                                    Forms\Components\CheckboxList::make('facilities')
                                        ->relationship('facilities', 'name')
                                        ->options(
                                            Facility::whereIn('group_id', [1, 3])->pluck('name', 'id')
                                        )
                                        ->columns(5)
                                        ->label('')

                                ])->collapsed()->icon('heroicon-s-wifi')->iconColor('warning'),
                            Forms\Components\Section::make('امکانات ایمنی')
                                ->schema([
                                    Forms\Components\CheckboxList::make('facilities')
                                        ->relationship('facilities', 'name')
                                        ->options(
                                            Facility::whereIn('group_id', [7, 5])->pluck('name', 'id')
                                        )
                                        ->columns(5)
                                        ->label('')

                                ])->collapsed()->icon('heroicon-s-fire')->iconColor('primary'),
                            Forms\Components\Section::make('امکانات بهداشتی')
                                ->schema([
                                    Forms\Components\CheckboxList::make('facilities')
                                        ->relationship('facilities', 'name')
                                        ->options(
                                            Facility::where('group_id', 2)->pluck('name', 'id')
                                        )
                                        ->columns(4)
                                        ->label('')

                                ])->collapsed()->icon('heroicon-s-shield-exclamation')->iconColor('primary'),
                        ]),

                    Step::make('قوانین و تخفیف‌ها')->schema([
                        Repeater::make('rules')
                            ->relationship('rules')
                            ->label('قوانین و تخفیف‌ها')
                            ->schema([
                                Select::make('rule_key')
                                    ->label('نوع قانون')
                                    ->options([
                                        'party_music_rule' => 'برگزاری جشن و پخش موزیک',
                                        'smoking_rule' => 'استعمال دخانیات',
                                        'home_responsibility_rule' => 'همراه داشتن حیوان خانگی',
                                    ])
                                    ->required(),

                                ToggleButtons::make('value')
                                    ->label('')
                                    ->options([
                                        'forbidden' => 'ممنوع',
                                        'allowed' => 'مجاز',
                                    ])
                                    ->inline(),
                            ])
                            ->default([
                                ['rule_key' => 'party_music_rule', 'value' => 'forbidden'],
                                ['rule_key' => 'smoking_rule', 'value' => 'allowed'],
                                ['rule_key' => 'home_responsibility_rule', 'value' => 'allowed'],
                            ])
                            ->columnSpanFull()
                            ->grid(3)
                            ->addable(false)
                            ->reorderable(false)
                            ->deletable(false),


                        Repeater::make('discount_rules')
                            ->label('قوانین تخفیف')
                            ->relationship('discountRules')
                            ->schema([
                                Hidden::make('title'),
                                TextInput::make('min_days')
                                    ->label('رزرو از')
                                    ->numeric()
                                    ->suffix('شب و بیشتر')
                                    ->required(),
                                Select::make('discount_percent')
                                    ->label('تخفیف')
                                    ->options([
                                        0 => 'بدون تخفیف',
                                        5 => '۵',
                                        10 => '۱۰',
                                        15 => '۱۵',
                                        20 => '۲۰',
                                    ])
                                    ->suffix('درصد')
                                    ->required(),
                            ])
                            ->columns(2)
                            ->reorderable(false)
                            ->addable(false)
                            ->default([
                                ['title' => 'short', 'min_days' => 6, 'discount_percent' => 0],
                                ['title' => 'long', 'min_days' => 10, 'discount_percent' => 0],
                            ])
                            ->grid(2)
                            ->columnSpanFull()
                            ->deletable(false)
                            ->itemLabel(fn($state): string => $state['title'] === 'short' ? 'تخفیف رزرو کوتاه‌مدت' : 'تخفیف رزرو بلندمدت'),
                        Radio::make('cancel_policy')
                            ->label('سیاست لغو')
                            ->required()
                            ->options([
                                'mild' => 'سیاست سهل‌گیرانه',
                                'moderate' => 'سیاست متعادل (توصیه‌شده)',
                                'strict' => 'سیاست سخت‌گیرانه (موجب کاهش رزرو می‌شود)',
                            ])
                            ->descriptions([
                                'mild' => 'در صورتی که رزرو حداقل ۲۴ ساعت قبل از تاریخ ورود لغو گردد، هزینه‌ای دریافت نمی‌شود. در صورت لغو کمتر از ۲۴ ساعت مانده به ورود، اجاره شب اول پرداخت می‌شود.',
                                'moderate' => 'در صورتی که رزرو حداقل ۳ روز کامل قبل از تاریخ ورود لغو گردد، هزینه‌ای دریافت نمی‌شود. در صورت لغو کمتر از ۳ روز مانده به ورود، اجاره شب اول پرداخت می‌شود.',
                                'strict' => 'در صورتی که رزرو حداقل ۵ روز قبل از تاریخ ورود لغو گردد، ۱۰٪ صورتحساب به میزبان پرداخت می‌شود. در صورت لغو کمتر از ۵ روز مانده به ورود، اجاره شب اول + ۵۰٪ از شب‌های باقی‌مانده به میزبان پرداخت می‌شود.',
                            ])
                            ->columnSpanFull(),
                    ])->columnSpanFull(),
                    Step::make('تنظیمات نهایی ')->schema([

                        Grid::make('')->columns(2)->schema([
                            ToggleButtons::make('requires_approval')
                                ->label('نیاز به تایید مدیر اقامتگاه برای رزرو دارد؟')
                                ->options([
                                    true => 'بله',
                                    false => 'خیر',
                                ])
                                ->inline()
                                ->default(false)
                                ->required(),
                            Grid::make('')->columns(2)->schema([
                                Toggle::make('terms_accepted')
                                    ->label('تایید قوانین عمومی')
                                    ->required()
                                    ->rules(['accepted'])
                                    ->validationMessages([
                                        'accepted' => 'لطفاً قوانین عمومی را مطالعه و تایید کنید.',
                                    ])
                                    ->helperText('با انتخاب این گزینه، تمامی قوانین و مقررات را مطالعه کرده و می‌پذیرم.'),

                                Actions::make([
                                    \Filament\Forms\Components\Actions\Action::make('show_terms')
                                        ->label('مشاهده قوانین')
                                        ->icon('heroicon-m-document-text')
                                        ->size(ActionSize::Small)
                                        ->color('info')
                                        ->modalHeading('قوانین و مقررات')
                                        ->modalDescription(new HtmlString('
                                                <div class="space-y-4 text-right">
                                                    <h3 class="text-lg font-bold">قوانین عمومی اقامتگاه‌ها</h3>
                                                    
                                                    <div class="space-y-2">
                                                        <h4 class="font-semibold">1. قوانین رزرو</h4>
                                                        <ul class="list-disc list-inside space-y-1 pr-4">
                                                            <li>ساعت ورود از 14:00 و ساعت خروج تا 12:00 ظهر می‌باشد.</li>
                                                            <li>رعایت ظرفیت استاندارد اقامتگاه الزامی است.</li>
                                                            <li>مسئولیت نگهداری از اموال شخصی بر عهده مهمان است.</li>
                                                        </ul>
                                                    </div>
    
                                                    <div class="space-y-2">
                                                        <h4 class="font-semibold">2. قوانین لغو رزرو</h4>
                                                        <ul class="list-disc list-inside space-y-1 pr-4">
                                                            <li>لغو رزرو تا 48 ساعت قبل از زمان ورود با کسر 10% مبلغ امکان‌پذیر است.</li>
                                                            <li>لغو رزرو کمتر از 48 ساعت مانده به زمان ورود با کسر 30% مبلغ امکان‌پذیر است.</li>
                                                        </ul>
                                                    </div>
    
                                                    <div class="space-y-2">
                                                        <h4 class="font-semibold">3. مقررات اقامت</h4>
                                                        <ul class="list-disc list-inside space-y-1 pr-4">
                                                            <li>رعایت شئونات اسلامی و اخلاقی الزامی است.</li>
                                                            <li>مسئولیت هرگونه خسارت به اموال اقامتگاه بر عهده مهمان است.</li>
                                                            <li>استعمال دخانیات در فضای داخلی اقامتگاه ممنوع است.</li>
                                                            <li>برگزاری هرگونه مهمانی نیاز به هماهنگی قبلی دارد.</li>
                                                        </ul>
                                                    </div>
    
                                                    <div class="space-y-2">
                                                        <h4 class="font-semibold">4. تعهدات میزبان</h4>
                                                        <ul class="list-disc list-inside space-y-1 pr-4">
                                                            <li>ارائه اقامتگاه مطابق با مشخصات اعلام شده</li>
                                                            <li>تحویل اقامتگاه تمیز و مرتب</li>
                                                            <li>پاسخگویی به مشکلات احتمالی در طول مدت اقامت</li>
                                                        </ul>
                                                    </div>
                                                </div>
                                            '))
                                        ->modalWidth('xl')

                                ]),
                            ])

                        ]),
                    ])


                ]) ->skippable(true)->startOnStep(1)->columns(2)->columnSpanFull()->submitAction(new HtmlString('<button type="submit">ثبت اقامتگاه</button>'))
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->recordUrl(
                function () {}
            )
            ->columns([
                ImageColumn::make('static_image')
                    ->label('')
                    ->alignCenter()
                    ->height('30px')
                    ->width('30px')
                    ->extraImgAttributes(['class' => 'rounded-full'])
                    ->defaultImageUrl(asset('storage/images/house.gif')),
                ToggleColumn::make('status')
                    ->label('وضعیت')
                    ->verticallyAlignCenter(),
                ImageColumn::make('main_images')
                    ->circular()
                    ->stacked()
                    ->size(40)
                    ->label('تصویر اصلی'),
                TextColumn::make('name')
                    ->label('نام')
                    ->badge()
                    ->color('primary')
                    ->searchable(),


                TextColumn::make('location')
                    ->label('موقعیت')
                    ->icon('heroicon-o-map-pin')
                    ->color('gray')
                    ->getStateUsing(function ($record) {
                        $province = $record->province->name ?? null;
                        $city = $record->city->name ?? null;
                        $village = $record->village->name ?? null;

                        $parts = [];
                        if ($province) $parts[] = $province;
                        if ($city) $parts[] = $city;
                        if ($village) $parts[] = $village;

                        return count($parts) ? implode(' - ', $parts) : '';
                    }),
                TextColumn::make('price')
                    ->label('قیمت')
                    ->size('lg')
                    ->getStateUsing(function ($record) {
                        if ($record->type === 'ecolodge') {
                            $room = $record->rooms->first();
                            if ($room && $room->pricingCalendars->isNotEmpty()) {
                                return $room->pricingCalendars->first()->weekday_price;
                            }
                        } else {
                            if ($record->pricingCalendars->isNotEmpty()) {
                                return $record->pricingCalendars->first()->weekday_price;
                            }
                        }

                        return null;
                    })
                    ->formatStateUsing(fn($state) => $state ? number_format($state) . ' تومان' : '—')
                    ->html(),

                TextColumn::make('boombaan.full_name')
                    ->label('نام بومبان')
                    ->color('gray')
                    ->icon('heroicon-o-user'),
                TextColumn::make('status_step')
                    ->label('وضعیت تایید')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'pending_approval' => 'warning',
                        'published' => 'success',
                        'rejected' => 'danger',
                        'draft' => 'gray',
                        'incomplete' => 'info',
                        default => 'gray',
                    })
                    ->formatStateUsing(fn (string $state): string => match ($state) {
                        'pending_approval' => 'در انتظار تایید',
                        'published' => 'تایید شده',
                        'rejected' => 'رد شده',
                        'draft' => 'در حال ساخت',
                        'incomplete' => 'تکمیل نشده',
                        default => 'نامشخص',
                    }),


                TextColumn::make('approved_at')
                    ->label('تاریخ تایید')
                    ->dateTime('Y/m/d H:i')
                    ->sortable()
                    ->jalaliDateTime()
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('approvedBy.name')
                    ->label('تایید کننده')
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('rejected_at')
                    ->label('تاریخ رد')
                    ->dateTime('Y/m/d H:i')
                    ->sortable()
                    ->jalaliDateTime()
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('rejectedBy.name')
                    ->label('رد کننده')
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('rejection_reason')
                    ->label('دلیل رد')
                    ->limit(50)
                    ->tooltip(function (TextColumn $column): ?string {
                        $state = $column->getState();
                        return strlen($state) > 50 ? $state : null;
                    })
                    ->toggleable(isToggledHiddenByDefault: true),


                TextColumn::make('type')
                    ->color('gray')
                    ->formatStateUsing(function ($state) {
                        $types = AccommodationEnums::TYPE;
                        return $types[$state] ?? 'نامشخص';
                    })
                    ->label('نوع اقامتگاه')
                    ->icon('heroicon-o-home'),
                TextColumn::make('rate')
                    ->label('امتیاز')
                    ->getStateUsing(fn($record) => round($record->comments_avg_rate, 2) ?: '0.0' . '/10')
                    ->icon('heroicon-o-user')->color('success'),
                TextColumn::make('address')
                    ->label('آدرس')
                    ->toggleable(isToggledHiddenByDefault: true)
                    ->icon('heroicon-o-magnifying-glass-plus')
                    ->extraAttributes(['class' => 'text-truncate']),
                ImageColumn::make('images.image')
                    ->circular()
                    ->stacked()
                    ->size(40)
                    ->toggleable(isToggledHiddenByDefault: true)
                    ->label('تصاویر اقامتگاه'),
                TextColumn::make('created_at')
                    ->label('تاریخ ثبت')
                    ->sortable(),

            ])
            ->filters([
                SelectFilter::make('status_step')
                    ->label('وضعیت تایید')
                    ->options([
                        'pending_approval' => 'در انتظار تایید',
                        'published' => 'تایید شده',
                        'rejected' => 'رد شده',
                    ]),
            
                SelectFilter::make('province_id')
                    ->label('استان')
                    ->options(fn () => 
                        Province::query()
                            ->whereNotNull('name')
                            ->orderBy('name')
                            ->pluck('name', 'id')
                            ->filter(fn ($label) => filled($label))
                            ->toArray()
                    )
                    ->searchable()
                    ->preload(),
            
                SelectFilter::make('city_id')
                    ->label('شهرستان')
                    ->options(fn () => 
                        City::query()
                            ->whereNotNull('name')
                            ->orderBy('name')
                            ->pluck('name', 'id')
                            ->filter(fn ($label) => filled($label))
                            ->toArray()
                    )
                    ->searchable()
                    ->preload(),
            
                SelectFilter::make('type')
                    ->label('نوع اقامتگاه')
                    ->options(fn () => 
                        collect(\App\Enums\AccommodationEnums::TYPE)
                            ->filter(fn ($label) => filled($label))
                            ->toArray()
                    )
                    ->searchable(),
            
                SelectFilter::make('boombaan_id')
                    ->label('بومبان')
                    ->relationship(
                        name: 'boombaan',
                        titleAttribute: 'full_name',
                        modifyQueryUsing: fn ($query) => 
                            $query->whereNotNull('full_name')
                                  ->orderBy('full_name')
                    )
                    ->searchable()
                    ->preload(),
            
                SelectFilter::make('status')
                    ->label('وضعیت')
                    ->options([
                        1 => 'فعال',
                        0 => 'غیرفعال',
                    ]),
            ], layout: \Filament\Tables\Enums\FiltersLayout::AboveContentCollapsible)
            ->actions([
                  Tables\Actions\Action::make('approve')
                    ->label('تایید')
                    ->icon('heroicon-o-check-circle')
                    ->color('success')
                    ->requiresConfirmation()
                    ->modalHeading('تایید اقامتگاه')
                    ->modalDescription('آیا مطمئن هستید که می‌خواهید این اقامتگاه را تایید کنید؟')
                    ->modalSubmitActionLabel('بله، تایید کن')
                    ->modalCancelActionLabel('انصراف')
                    ->action(function ($record) {
                        $record->update([
                            'status_step' => 'published',
                            'approved_at' => now(),
                            'approved_by' => auth()->user()->id,
                        ]);
                        

                        
                        \Filament\Notifications\Notification::make()
                            ->title('اقامتگاه تایید شد')
                            ->success()
                            ->send();
                    })
                    ->visible(function ($record) {

                        $isPending = $record->status_step === 'pending_approval';
                    
                        $isStepSevenNotPublished =
                            $record->listing_step === 7
                            && $record->terms_accepted
                            && $record->status_step !== 'published';
                    
                        return $isPending || $isStepSevenNotPublished;
                    }),    

                Tables\Actions\Action::make('reject')
                    ->label('رد')
                    ->icon('heroicon-o-x-circle')
                    ->color('danger')
                    ->form([
                        \Filament\Forms\Components\Textarea::make('reason')
                            ->label('دلیل رد')
                            ->required()
                            ->maxLength(1000)
                            ->placeholder('لطفاً دلیل رد اقامتگاه را بنویسید...')
                    ])
                    ->action(function ($record, array $data) {
                        $record->update([
                            'status_step' => 'rejected',
                            'rejected_at' => now(),
                            'rejected_by' => auth()->user()->id,
                            'rejection_reason' => $data['reason'],
                        ]);
                        
                        \App\Events\ListingDeactivated::dispatch($record, $data['reason']);
                        
                        \Filament\Notifications\Notification::make()
                            ->title('اقامتگاه رد شد')
                            ->success()
                            ->send();
                    })
                    ->visible(function ($record) {

                        $isPending = $record->status_step === 'pending_approval';
                    
                        $isStepSevenNotPublished =
                            $record->listing_step === 7
                            && $record->terms_accepted
                            && $record->status_step !== 'published';
                    
                        return $isPending || $isStepSevenNotPublished;
                    }),    
                    
                Tables\Actions\Action::make('view_public_page')
                    ->label('مشاهده در سایت')
                    ->icon('heroicon-s-arrow-top-right-on-square')
                    ->color('#159d9b')
                    ->extraAttributes([
                        'class' => 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow hover:shadow-lg transition-all duration-200 text-sm font-semibold px-4 py-1 rounded',
                        'style' => '
                         color: white;
                                                ',

                    ])
                    ->url(fn($record) => 'https://boomiro.com/accommodations/' . $record->id, shouldOpenInNewTab: true)
                    ->tooltip('مشاهده این اقامتگاه در سایت')
                    ->visible(fn ($record) => $record->status_step === 'published'),
                Tables\Actions\EditAction::make()->label('ویرایش'),
                Tables\Actions\Action::make('view_reservations')
                    ->label('رزروها')
                    ->button()
                    ->icon('heroicon-o-calendar-days')
                    ->tooltip('مشاهده و ایجاد رزرو برای این اقامتگاه')
                    ->url(fn($record) => route('filament.admin.resources.accommodation-reservations.reservations', ['record' => $record]))

                    ->extraAttributes([
                        'style' => '
                         background-color: #faa72a;
                         color: white;
                         font-size:12px;
                        padding: 8px 8px;
                        position: relative;
                        ',
                    ]),
            Tables\Actions\Action::make('show_reviews')
                    ->label('نظرات')
                    ->color('warning')
                    ->icon('heroicon-o-chat-bubble-bottom-center-text')
                    ->url(fn($record) => route('filament.admin.resources.reviews.index', [
                        'tableFilters[reviewable_id][value][type]' => \App\Models\Accommodation::class,
                        'tableFilters[reviewable_id][value][id]' => $record->id,
                    ]))
                    ->openUrlInNewTab(),

            ])
            ->defaultSort('created_at', 'desc')
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListAccommodations::route('/'),
            'create' => Pages\CreateAccommodation::route('/create'),
            'edit' => Pages\EditAccommodation::route('/{record}/edit'),
        ];
    }
}
