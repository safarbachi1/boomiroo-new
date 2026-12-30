<?php

namespace App\Filament\Resources;

use App\Enums\AccommodationEnums;
use App\Filament\Resources\TourResource\Pages;
use App\Filament\Resources\TourResource\RelationManagers;
use App\Models\Accommodation;
use App\Models\Location\City;
use App\Models\Location\Province;
use App\Models\Passenger;
use App\Enums\TourDifficultyLevel;
use App\Models\Tour;
use Dotswan\MapPicker\Fields\Map;
use App\Models\Vehicles;
use Filament\Forms;
use App\Filament\BaseResource;
use Filament\Forms\Components\Actions\Action;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\Hidden;
use Filament\Forms\Components\Radio;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Tabs;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\ToggleButtons;
use Filament\Forms\Components\Wizard;
use Filament\Forms\Components\Wizard\Step;
use Filament\Forms\Form;
use Filament\Forms\Set;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\Column;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;
use Hekmatinasser\Verta\Facades\Verta;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;
use Illuminate\Support\Facades\App;
use HusamTariq\FilamentTimePicker\Forms\Components\TimePickerField;
use Illuminate\Database\Eloquent\Model;



class TourResource extends BaseResource
{
    protected static ?string $model = Tour::class;

    protected static ?string $navigationIcon = 'heroicon-s-building-office';
    protected static ?string $navigationLabel = 'ثبت تور ';
    protected static ?string $label = 'تور جدید';
    protected static ?int $sort = 1;
    protected static ?string $navigationGroup = 'مدیریت تورها';

    protected static ?string $pluralLabel = ' تورها';
    public static function getGlobalSearchResultTitle(Model $record): string
    {
        return $record->title;
    }
    
    public static function getGloballySearchableAttributes(): array
    {
        return ['title']; 
    }
    
    public static function canGloballySearch(): bool
    {
        return true;
    }
    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                static::organizationalStructureField(),
                Wizard::make([

                    Step::make('اطلاعات کلی')
                        ->schema([
                            TextInput::make('title')
                                ->required(),
                            Select::make('tour_leader_id')
                                ->label('تور لیدر')
                                ->required()
                                ->relationship(
                                    'tourLeader',
                                    'full_name',
                                    fn($query) => $query->where('type', Passenger::TYPE_TOUR_LEADER)
                                )
                                ->searchable()
                                ->preload()
                                ->createOptionForm(TourLeaderResource::schema())
                                ->createOptionAction(function (Action $action) {
                                    return $action
                                        ->modalHeading('افزودن تور لیدر جدید')
                                        ->modalButton('ثبت تور لیدر');
                                }),
                            TextInput::make('adult_price')
                                ->label('قیمت بزرگسال')
                                ->numeric()
                                ->required()
                                ->suffix('تومان'),
                            TextInput::make('child_price')
                                ->label('قیمت خردسال (زیر ۶ سال)')
                                ->numeric()
                                ->required()
                                ->suffix('تومان'),
                            Select::make('tour_class_id')
                                ->label('کلاس تور')
                                ->relationship('class', 'name')
                                ->createOptionForm([
                                    TextInput::make('name')
                                        ->label('نام کلاس')
                                        ->required(),
                                    Textarea::make('description')
                                        ->label('توضیحات')

                                ])
                                ->createOptionAction(function (Action $action) {
                                    return $action
                                        ->modalHeading('افزودن کلاس جدید')
                                        ->modalButton('ثبت کلاس');
                                })
                                ->required(),
                            Select::make('categories')
                                ->label('دسته‌بندی‌ها')
                                ->multiple()
                                ->createOptionForm([
                                    TextInput::make('name')
                                        ->label('نام دسته بندی')
                                        ->required(),

                                ])
                                ->createOptionAction(function (Action $action) {
                                    return $action
                                        ->modalHeading('افزودن دسته بندی جدید')
                                        ->modalButton('ثبت دسته بندی');
                                })
                                ->relationship('categories', 'name'),
                            ToggleButtons::make('trip_type')
                                ->inline()
                                ->required()
                                ->default('domestic')
                                ->label('نوع تور')
                                ->options(Tour::TripTypes),
                            Textarea::make('description')->required()->columnSpanFull(),


                        ])->columns(3),

                    Step::make('زمان و حمل‌ونقل')
                        ->schema([
                            Select::make('origin_city_id')
                                ->label('مبدا')
                                ->createOptionForm([
                                    TextInput::make('name')
                                        ->required()
                                        ->label('نام شهرستان'),

                                    Select::make('province_id')
                                        ->options(Province::all()->pluck('name', 'id')->toArray())
                                        ->searchable()
                                        ->required()
                                        ->label('استان'),
                                    Hidden::make('branch_type')
                                        ->label('نوع')
                                        ->required()
                                        ->default(6),
                                    Hidden::make('status')
                                        ->label(__('وضعیت'))
                                        ->required()
                                        ->default(1),
                                    Hidden::make('latitude'),
                                    Hidden::make('longitude'),

                                    Map::make('location')
                                        ->label('مکان روی نقشه')
                                        ->columnSpanFull()
                                        ->default([
                                            'lat' => 35.6892, // تهران
                                            'lng' => 51.3890
                                        ])
                                        ->afterStateUpdated(function ($state, callable $set) {
                                            if (is_array($state)) {
                                                $set('latitude', $state['lat']);
                                                $set('longitude', $state['lng']);
                                            }
                                        })
                                        ->liveLocation()
                                        ->markerColor('#FFA200')
                                        ->tilesUrl('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&key=' . env('GOOGLE_MAPS_API_KEY'))
                                        ->showZoomControl()
                                        ->draggable()
                                        ->detectRetina(),
                                ])
                                ->createOptionUsing(function (array $data) {
                                    return City::create($data)->id;
                                })
                                ->options(fn() => City::all()->pluck('name', 'id')->toArray())
                                ->required()
                                ->placeholder('-- مبدا خود را انتخاب کنید --')
                                ->searchable(),

                            Select::make('destination_city_id')
                                ->label('مقصد')
                                ->options(fn() => City::all()->pluck('name', 'id')->toArray())
                                ->required()
                                ->multiple()
                                ->reactive()
                                ->searchable()
                                ->placeholder('-- مقصد خود را انتخاب کنید --')
                                ->createOptionForm([
                                    TextInput::make('name')
                                        ->required()
                                        ->label('نام مقصد'),

                                    Select::make('province_id')
                                        ->options(fn() => Province::whereNotNull('name')->pluck('name', 'id')->toArray())
                                        ->required()
                                        ->searchable()
                                        ->label('استان'),

                                    Hidden::make('branch_type')
                                        ->default(7),

                                    Hidden::make('status')
                                        ->default(1),

                                    Hidden::make('latitude'),
                                    Hidden::make('longitude'),

                                    Map::make('location')
                                        ->label('مکان روی نقشه')
                                        ->columnSpanFull()
                                        ->default([
                                            'lat' => 35.6892, // تهران
                                            'lng' => 51.3890
                                        ])
                                        ->afterStateUpdated(function ($state, callable $set) {
                                            if (is_array($state)) {
                                                $set('latitude', $state['lat']);
                                                $set('longitude', $state['lng']);
                                            }
                                        })
                                        ->liveLocation()
                                        ->markerColor('#FFA200')
                                        ->tilesUrl('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&key=' . env('GOOGLE_MAPS_API_KEY'))
                                        ->showZoomControl()
                                        ->draggable()
                                        ->detectRetina(),
                                ])
                                ->createOptionUsing(function (array $data) {
                                    return City::create([
                                        'name' => $data['name'],
                                        'province_id' => $data['province_id'],
                                        'branch_type' => $data['branch_type'],
                                        'status' => $data['status'],
                                        'latitude' => $data['latitude'] ?? null,
                                        'longitude' => $data['longitude'] ?? null,
                                    ])->id;
                                }),
                            DateTimePicker::make('departure_at')->jalali()->required()->label('تاریخ و زمان رفت'),
                            DateTimePicker::make('return_at')->jalali()->required()->label('تاریخ  و زمان برگشت'),
                            TextInput::make('duration_days')->numeric()->required()->label('تعداد روزها')->reactive(),
                            TextInput::make('nights')->numeric()->required()->label('تعداد شب'),

                            Forms\Components\Select::make('transport_type')
                                ->label('نوع حمل‌ونقل')->required()
                                ->options(Vehicles::all()->pluck('title', 'id')->toArray()),
                            TextInput::make('transport_detail')->label('جزئیات وسیله نقلیه'),
                        ]),

                    Step::make('اقامت و ظرفیت')
                        ->schema([
                            Grid::make()->columns(3)->schema([
                               Select::make('accommodation_type')
                                    ->label('نوع اقامتگاه')
                                    ->options(AccommodationEnums::TYPE)
                                    ->reactive(),
                                Select::make('accommodation_id')
                                    ->label('اقامتگاه')
                                    ->multiple()
                                    ->options(function (callable $get) {
                                        $type = $get('accommodation_type');
                                        $cityIds = $get('destination_city_id');

                                        if (!$type || empty($cityIds)) {
                                            return [];
                                        }

                                        $provinceIds = City::whereIn('id', $cityIds)->pluck('province_id')->unique();

                                        return \App\Models\Accommodation::where('type', $type)
                                            ->whereIn('province_id', $provinceIds)
                                            ->pluck('name', 'id')
                                            ->toArray();
                                    })
                                    ->searchable()
                                    ->placeholder('اقامتگاه‌ها را انتخاب کنید')
                                    ->reactive(),
                                TextInput::make('capacity')->numeric()->label('ظرفیت')->required(),
                            ]),
                            Section::make('تنظیمات پیشرفته تور')
                                ->description('تنظیمات مربوط به محدودیت سنی، نمایش ویژه، و مجوز رزرو گروهی.')
                                ->icon('heroicon-o-adjustments-horizontal')
                                ->schema([
                                    Toggle::make('adults_only')
                                        ->label('فقط بزرگسال؟')
                                        ->helperText('در صورت فعال بودن، فقط افراد بالای ۵ سال مجاز به ثبت‌نام در تور هستند.'),

                                    Toggle::make('is_featured')
                                        ->label('تور ویژه؟')
                                        ->helperText('تور در لیست تورهای ویژه صفحه اول نمایش داده می‌شود.'),

                                    Toggle::make('is_group_allowed')
                                        ->label('رزرو گروهی مجاز؟')
                                        ->helperText('در صورت فعال بودن، امکان ثبت‌نام به‌صورت گروهی فراهم است.'),
                                ])
                                ->columns(3),
                        ]),


                    Step::make('آپشن و قوانین')
                        ->schema([
                            Grid::make('')
                                ->columns(3)
                                ->schema([
                                    TextInput::make('min_age')->numeric()->required()->label('حداقل سن'),
                                    TextInput::make('max_age')->numeric()->required()->label('حداکثر سن'),
                                    Select::make('difficulty_level')
                                        ->label('درجه سختی')
                                        ->options(
                                            collect(TourDifficultyLevel::cases())->mapWithKeys(fn($case) => [$case->value => (string) $case->value])
                                        )
                                        ->hint(fn($state) => $state ? TourDifficultyLevel::Descriptions[$state] : null)
                                        ->live()
                                        ->required(),
                                ]),
                            TagsInput::make('included_services')->hint('پس از وارد کردن  خدمت، از کلید enter استفاده کنید')->placeholder('خدمت(مثلا: راهنمای گردشگری، بیمه مسافرتی، ...)')->label('خدمات شامل'),
                            TagsInput::make('excluded_services')->hint('پس از وارد کردن  خدمت، از کلید enter استفاده کنید')->placeholder('خدمت(مثلا:شام روزآخر، ...) ')->label('خدمات غیرشامل'),
                            TagsInput::make('required_documents')->hint('پس از وارد کردن  نوع مدرک، از کلید enter استفاده کنید')->placeholder('مدارک(مثلا: گواهینامه، شناسنامه، ...)')->label('مدارک مورد نیاز'),



                            Textarea::make('rules')->required()->label('مقررات تور'),
                            Radio::make('cancellation_policy')
                                ->label('شرایط کنسلی')
                                ->columnSpanFull()
                                ->options([
                                    'partial_refund_until_48h' => 'از زمان ثبت نام تا 48 ساعت قبل از حرکت تور شامل 70 درصد جریمه می‌شود. از 48 ساعت قبل از سفر تا زمان حرکت تور وجهی عودت داده نمی‌شود*',
                                    'non_refundable_charter' => 'تور در تمامی ایام به‌صورت چارتر بوده و غیر قابل کنسلی است.*',
                                ])
                                ->inline()
                                ->required(),

                        ]),
                    Step::make('برنامه روزانه')
                        ->schema([
                            Repeater::make('itineraries')
                                ->label('برنامه روزانه')
                                ->relationship('itineraries')
                                ->schema([
                                    Grid::make('')
                                        ->schema([
                                            TextInput::make('day')
                                                ->numeric()
                                                ->label('روز')
                                                ->required(),

                                            TimePickerField::make('time')->label('زمان')->okLabel("تایید")->cancelLabel("لغو")->required(),
                                        ])
                                        ->columns(2),
                                    TextInput::make('title')->label('عنوان')->required(),
                                    Textarea::make('description')->label('توضیحات'),
                                    Section::make('وعده‌های غذایی روز')
                                        ->description('وعده‌هایی که در این روز به شرکت‌کنندگان ارائه می‌شود را مشخص کنید.')
                                        ->icon('heroicon-o-clipboard-document-check') // یا مثلاً 'heroicon-o-sparkles'
                                        ->schema([
                                            Toggle::make('breakfast')->label('صبحانه'),
                                            Toggle::make('lunch')->label('ناهار'),
                                            Toggle::make('dinner')->label('شام'),
                                            Toggle::make('snack')->label('میان‌وعده'),
                                        ])
                                        ->columns(2),
                                ])
                                ->minItems(1)
                                ->maxItems(30)
                                ->collapsible()
                                ->grid(3)
                                ->columnSpanFull()
                                ->itemLabel(fn(array $state): ?string => "روز " . ($state['day'] ?? 'جدید'))
                        ]),
                    Step::make('گالری')
                        ->schema([

                            Grid::make()->columns(2)->schema([
                                FileUpload::make('main_images')
                                    ->label('عکس اصلی')
                                    ->required()
                                    ->disk('public')
                                    ->maxSize(2048)
                                    ->acceptedFileTypes(['image/jpeg', 'image/png'])
                                    ->directory('tours/main'),
                                Repeater::make('images')
                                    ->label('گالری عکس')
                                    ->relationship('images')
                                    ->schema([
                                        TextInput::make('title')
                                            ->label('عنوان تصویر'),
                                        FileUpload::make('image_path')
                                            ->label('تصویر')
                                            ->directory('tours/gallery')
                                            ->image()
                                            ->imagePreviewHeight('200')
                                            ->required()
                                            ->maxSize(1024)
                                            ->preserveFilenames()
                                            ->acceptedFileTypes(['image/jpeg', 'image/png']),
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

                ])->columns(2)->columnSpanFull()->skippable()->startOnStep(1),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                ImageColumn::make('static_image')
                    ->label('')
                    ->alignCenter()
                    ->height('30px')
                    ->width('30px')
                    ->extraImgAttributes(['class' => 'rounded-full'])
                    ->defaultImageUrl(asset('storage/images/tour.gif')),
                ToggleColumn::make('status')
                    ->label('وضعیت')
                    ->verticallyAlignCenter()
                    ->updateStateUsing(function (Tour $record, $state) {
                        /*
                         * Filament converts false to null before this callback.
                         * Persist an explicit 0/1 status in the database.
                         */
                        $active = (bool) $state;

                        $record->status = $active ? 1 : 0;
                        $record->save();

                        return $active;
                    })
                    ->afterStateUpdated(function (Tour $record, $state) {
                        /*
                         * Only deactivation triggers ListingDeactivated.
                         * Re-activating a tour must not send a deactivation SMS.
                         */
                        if ((bool) $state) {
                            return;
                        }

                        try {
                            \App\Events\ListingDeactivated::dispatch($record);
                        } catch (\Throwable $notificationException) {
                            \Illuminate\Support\Facades\Log::error(
                                'ListingDeactivated notification dispatch failed for tour',
                                [
                                    'tour_id' => $record->id,
                                    'error' => $notificationException->getMessage(),
                                ]
                            );
                        }
                    }),
                ImageColumn::make('main_images')
                    ->circular()
                    ->stacked()
                    ->size(40)
                    ->label('تصویر اصلی'),
                TextColumn::make('title')
                    ->label('نام')
                    ->searchable(),
                TextColumn::make('origin_city.name')
                    ->label('شهر مبدا')
                    ->iconColor('primary')
                    ->icon('heroicon-o-map')
                    ->extraAttributes(['class' => 'text-truncate']),
                TextColumn::make('destination_city_id')
                    ->label('مقاصد')
                    ->getStateUsing(function ($record) {
                        $cities = City::whereIn('id', $record->destination_city_id ?? [])->pluck('name');
                        return $cities->map(fn($name) => '🏙️ ' . $name)->implode('<br>');
                    })
                    ->html()
                    ->searchable()
                    ->limit(50),


                TextColumn::make('base_price')
                    ->sortable()
                    ->label('قیمت تور برای هر نفر')
                    ->size('lg')
                    ->formatStateUsing(fn($state) => $state ? number_format($state) . ' تومان' : '—'),

                TextColumn::make('tourLeader.full_name')
                    ->label('نام تور لیدر')
                    ->color('gray')
                    ->icon('heroicon-o-user'),

                TextColumn::make('capacity')
                    ->color('gray')
                    ->sortable()
                    ->label('ظرفیت')
                    ->icon('heroicon-o-cube'),

                TextColumn::make('description')
                    ->label('توضیحات تور')
                    ->toggleable(isToggledHiddenByDefault: true)
                    ->icon('heroicon-o-document-text')
                    ->limit(50),
                TextColumn::make('departure_at')
                    ->label('زمان رفت و برگشت')
                    ->getStateUsing(function ($record) {
                        return
                            '<span style="font-size: 16px; color: #007bff;">🟢 رفت: ' . Verta::instance($record->departure_at)->format('Y/m/d H:i') . '</span><br>' .
                            '<span style="font-size: 16px; color: #dc3545;">🔴 برگشت: ' . Verta::instance($record->return_at)->format('Y/m/d H:i') . '</span>';
                    })
                    ->html(),
                ImageColumn::make('images.image_path')
                    ->circular()
                    ->stacked()
                    ->size(40)
                    ->toggleable(isToggledHiddenByDefault: true)
                    ->label('تصاویر تور'),
                TextColumn::make('created_at')
                    ->label('تاریخ ثبت')
                    ->sortable(),
                TextColumn::make('accommodations')
                    ->label('اقامتگاه‌های تور')
                    ->toggleable(isToggledHiddenByDefault: true)
                    ->getStateUsing(function ($record) {
                        $accommodations = $record->accommodations();
                        if ($accommodations->isEmpty()) {
                            return '<span style="color: #6c757d;">بدون اقامتگاه</span>';
                        }

                        $types = AccommodationEnums::TYPE;
                        $html = '';
                        foreach ($accommodations as $accommodation) {
                            $typeKey = $accommodation->type;
                            $html .=
                                '<div style="margin-bottom: 10px; padding: 8px; border-bottom: 1px solid #e0e0e0;">' .
                                '<span style="font-size: 15px; color: #333;">🏠 ' . $accommodation->name . '</span><br>' .
                                '<span style="font-size: 13px; color: #6c757d;">نوع: ' .
                                ($types[$typeKey] ?? 'نامشخص') .
                                '</span><br>' .
                                '<span style="font-size: 11px; color: #004085;">آدرس: ' . ($accommodation->address ?? '—') . '</span>' .
                                '</div>';
                        }
                        return $html;
                    })
                    ->html(),
                ImageColumn::make('accommodation_images.image')
                    ->label('عکس های اقامتگاه‌های تور')
                    ->circular()
                    ->stacked()
                    ->size(40)
                    ->toggleable(isToggledHiddenByDefault: true)
                    ->getStateUsing(function ($record) {
                        $accommodations = $record->accommodations();
                        $images = collect();
                        foreach ($accommodations as $accommodation) {
                            if ($accommodation->images) {
                                $images = $images->merge($accommodation->images);
                            }
                        }
                        return $images->pluck('image')->toArray();
                    }),
            ])
            ->filters([
                //
            ])
            ->actions([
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
                    ->url(fn($record) => 'https://boomiro.com/tours/' . $record->id, shouldOpenInNewTab: true)
                    ->tooltip('مشاهده این تور در سایت'),
                    Tables\Actions\Action::make('view_reservations')
                    ->label('رزروها')
                    ->button()
                    ->icon('heroicon-o-calendar-days')
                    ->tooltip('مشاهده و ایجاد رزرو برای این تور')
                    ->url(fn($record) => route('filament.admin.resources.tour-reservations.reservations', ['record' => $record]))
                    ->extraAttributes([
                        'style' => '
                         background-color: #159d9b;
                         color: white;
                         font-size:12px;
                        padding: 8px 8px;
                        position: relative;
                        ',
                    ]),
                Tables\Actions\ActionGroup::make([
                    Tables\Actions\EditAction::make(),
                    Tables\Actions\ViewAction::make(),

                    Tables\Actions\ActionGroup::make([
                        Tables\Actions\DeleteAction::make(),
                        Tables\Actions\ForceDeleteAction::make(),
                    ])->dropdown(false)
                ])
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListTours::route('/'),
            'create' => Pages\CreateTour::route('/create'),
            'edit' => Pages\EditTour::route('/{record}/edit'),
        ];
    }
}
