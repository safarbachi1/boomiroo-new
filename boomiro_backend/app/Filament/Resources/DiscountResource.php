<?php

namespace App\Filament\Resources;

use App\Filament\Resources\DiscountResource\Pages;
use App\Models\Discount;
use App\Models\Accommodation;
use App\Models\Tour;
use App\Models\Passenger;
use Filament\Forms;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\ToggleButtons;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Tables\Columns\Layout\Grid;
use Filament\Tables\Columns\Layout\Stack;
use Filament\Tables\Columns\ImageColumn;

class DiscountResource extends Resource
{
    protected static ?string $model = Discount::class;
    protected static ?string $navigationIcon = 'heroicon-o-tag';
    protected static ?string $navigationLabel = 'تخفیف‌ها';
    protected static ?string $label = 'تخفیف';
    protected static ?string $pluralLabel = 'تخفیف‌ها';

    public static function form(Forms\Form $form): Forms\Form
    {
        return $form
            ->schema([
                Section::make('اطلاعات پایه تخفیف')
                    ->description('نوع و مشخصات اصلی تخفیف را تعیین کنید')
                    ->schema([
                        ToggleButtons::make('type')
                            ->label('نوع تخفیف')
                            ->reactive()
                            ->inline()
                            ->default('code')
                            ->colors([
                                'code' => 'primary',
                                'last_minute' => 'warning',
                                'percent' => 'info',
                                'amount' => 'success',
                            ])
                            ->options([
                                'code' => 'کد تخفیف',
                                'last_minute' => 'لحظه آخری',
                                'percent' => 'درصدی',
                                'amount' => 'مبلغی',
                            ])
                            ->required()
                            ->columnSpanFull(),

                        TextInput::make('code')
                            ->label('کد تخفیف')
                            ->placeholder('مثال: off100')
                            ->visible(fn($get) => $get('type') === 'code')
                            ->nullable()
                            ->unique(ignoreRecord: true),

                        TextInput::make('percent')
                            ->label('درصد تخفیف')
                            ->placeholder('مثال: 5')
                            ->numeric()
                            ->suffix('%')
                            ->rule(function (callable $get) {
                                return function ($attribute, $value, $fail) use ($get) {
                                    if ($get('type') === 'code') {
                                        if (!$get('amount') && !$get('percent')) {
                                            $fail('برای کد تخفیف، حداقل یکی از فیلدهای مبلغ یا درصد الزامی است.');
                                        }
                                    }
                                };
                            })
                            ->visible(fn($get) => in_array($get('type'), ['percent', 'code']))
                            ->nullable(),

                        TextInput::make('amount')
                            ->label('مبلغ تخفیف')
                            ->placeholder('مثال: 50000')
                            ->numeric()
                            ->suffix('تومان')
                            ->rule(function (callable $get) {
                                return function ($attribute, $value, $fail) use ($get) {
                                    if ($get('type') === 'code') {
                                        if (!$get('amount') && !$get('percent')) {
                                            $fail('برای کد تخفیف، حداقل یکی از فیلدهای مبلغ یا درصد الزامی است.');
                                        }
                                    }
                                };
                            })
                            ->visible(fn($get) => in_array($get('type'), ['amount', 'code']))
                            ->nullable(),

                        TextInput::make('max_discount_amount')
                            ->label('حداکثر مبلغ تخفیف')
                            ->placeholder('مثال: 100000')
                            ->helperText('برای کدهای تخفیف درصدی، حداکثر مبلغی که می‌تواند تخفیف داده شود')
                            ->numeric()
                            ->suffix('تومان')
                            ->visible(fn($get) => in_array($get('type'), ['percent', 'code']))
                            ->nullable(),
                    ])
                    ->columns(2)
                    ->collapsible(),

                Section::make('بازه زمانی')
                    ->description('زمان شروع و پایان اعتبار تخفیف')
                    ->schema([
                        DateTimePicker::make('start_at')
                            ->label('تاریخ شروع')
                            ->required()
                            ->jalali()
                            ->displayFormat('d/m/Y H:i')
                            ->columnSpan(1),

                        DateTimePicker::make('end_at')
                            ->label('تاریخ پایان')
                            ->required()
                            ->jalali()
                            ->displayFormat('d/m/Y H:i')
                            ->columnSpan(1),
                    ])
                    ->columns(2)
                    ->collapsible(),

                Section::make('محدوده اعمال تخفیف')
                    ->description('تعیین کنید تخفیف بر چه مواردی اعمال شود')
                    ->columns(2)
                    ->schema([
                        ToggleButtons::make('plan_type')
                            ->label('نوع برنامه')
                            ->options([
                                'accommodation' => 'اقامتگاه',
                                'tour' => 'تور',
                            ])
                            ->colors([
                                'accommodation' => 'primary',
                                'tour' => 'warning',
                            ])
                            ->inline()
                            ->columnSpan(1)
                            ->default('accommodation')
                            ->required()
                            ->reactive(),

                        ToggleButtons::make('applies_to')
                            ->label('اعمال بر')
                            ->inline()
                            ->columnSpan(1)
                            ->reactive()
                            ->colors(function ($get) {
                                $planType = $get('plan_type') ?? 'accommodation';
                                // برای رنگ گزینه‌ها طبق نوع برنامه
                                return $planType === 'accommodation'
                                    ? [
                                        'all_accommodations' => 'primary',
                                        'accommodation' => 'primary',
                                    ]
                                    : [
                                        'all_tours' => 'warning',
                                        'tour' => 'warning',
                                    ];
                            })
                            ->options(function ($get) {
                                $planType = $get('plan_type');

                                if ($planType === 'accommodation') {
                                    return [
                                        'all_accommodations' => 'همه اقامتگاه‌ها',
                                        'accommodation' => 'یک اقامتگاه',
                                    ];
                                } elseif ($planType === 'tour') {
                                    return [
                                        'all_tours' => 'همه تورها',
                                        'tour' => 'یک تور',
                                    ];
                                }

                                // اگر هیچکدام انتخاب نشده بود
                                return [];
                            })
                            ->required(),

                        Select::make('accommodation_id')
                            ->label('انتخاب اقامتگاه')
                            ->options(function () {
                                return Accommodation::where('status', 1)
                                    ->where('status_step', 'published')
                                    ->with('province')
                                    ->get()
                                    ->mapWithKeys(function ($accommodation) {
                                        $provinceName = $accommodation->province?->name;
                                        $label = $accommodation->name;
                                        if ($provinceName) {
                                            $label .= ' - ' . $provinceName;
                                        }
                                        return [$accommodation->id => $label];
                                    })
                                    ->toArray();
                            })
                            ->searchable()
                            ->preload()
                            ->visible(fn($get) => $get('applies_to') === 'accommodation')
                            ->required(fn($get) => $get('applies_to') === 'accommodation')
                            ->nullable()
                            ->columnSpanFull(),

                        Select::make('tour_id')
                            ->label('انتخاب تور')
                            ->options(
                                Tour::with('destination_city')->get()->mapWithKeys(function ($tour) {
                                    $destination = $tour->destination_city;
                                    $label = $tour->title;
                                    if ($destination) {
                                        // اگر مقصد چندتایی است
                                        if ($destination instanceof \Illuminate\Support\Collection) {
                                            $cityNames = $destination->pluck('name')->filter()->implode(', ');
                                            if ($cityNames) {
                                                $label .= ' - ' . $cityNames;
                                            }
                                        } elseif (is_object($destination) && property_exists($destination, 'name')) {
                                            $label .= ' - ' . $destination->name;
                                        }
                                    }
                                    return [$tour->id => $label];
                                })->toArray()
                            )
                            ->searchable()
                            ->preload()
                            ->visible(fn($get) => $get('applies_to') === 'tour')
                            ->required(fn($get) => $get('applies_to') === 'tour')
                            ->nullable()
                            ->columnSpanFull(),


                    ])
                    ->collapsible(),

                Section::make('محدودیت کاربری')
                    ->description('تعیین کنید تخفیف برای چه کاربرانی قابل استفاده است')
                    ->schema([
                        Toggle::make('for_all_users')
                            ->label('برای همه کاربران')
                            ->default(true)
                            ->reactive()
                            ->columnSpanFull(),

                        Select::make('user_id')
                            ->label('انتخاب کاربر')
                            ->options(Passenger::pluck('full_name', 'id'))
                            ->searchable()
                            ->preload()
                            // ->multiple()
                            ->visible(fn($get) => !$get('for_all_users'))
                            ->required(fn($get) => !$get('for_all_users'))
                            ->nullable()
                            ->columnSpanFull(),
                    ])
                    ->columns(1)
                    ->collapsible(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                ImageColumn::make('static_image')
                    ->label('')
                    ->alignCenter()
                    ->height('50px')
                    ->width('50px')
                    ->extraImgAttributes(['class' => 'rounded-full'])
                    ->defaultImageUrl(asset('storage/images/discount.gif')),
                TextColumn::make('plan_type')
                    ->label('نوع برنامه')
                    ->icon('heroicon-o-tag')
                    ->color('warning')
                    ->badge()
                    ->sortable()
                    ->formatStateUsing(fn($state) => match ($state) {
                        'accommodation' => 'اقامتگاه',
                        'tour' => 'تور',
                        default => $state,
                    })
                    ->alignCenter(),
                TextColumn::make('applies_to')
                    ->label('نام اقامتگاه/تور')
                    ->icon('heroicon-o-home')
                    ->color('primary')
                    ->sortable()
                    ->alignCenter()
                    ->formatStateUsing(function ($state, $record) {
                        if ($state === 'tour' && $record->tour) {
                            return "تور: {$record->tour->title}";
                        } elseif ($state === 'accommodation' && $record->accommodation) {
                            return "اقامتگاه: {$record->accommodation->name}";
                        }
                        return 'همه';
                    })
                    ->weight('bold')
                    ->html(),


                TextColumn::make('type')
                    ->label('نوع تخفیف')
                    ->icon('heroicon-o-tag')
                    ->alignCenter()
                    ->weight('bold')
                    ->formatStateUsing(fn($state) => 'نوع: ' . match ($state) {
                        'code' => 'کد تخفیف',
                        'last_minute' => 'لحظه آخری',
                        'percent' => 'درصدی',
                        'amount' => 'مبلغی',
                        default => $state,
                    }),


                TextColumn::make('code')
                    ->label('کد تخفیف')
                    ->icon('heroicon-o-key')
                    ->alignCenter()
                    ->formatStateUsing(fn($state) => $state ? "کد: {$state}" : '')
                    ->badge()
                    ->color('primary'),
                TextColumn::make('percent')
                    ->label('درصد تخفیف')
                    ->icon('heroicon-o-currency-dollar')
                    ->alignCenter()
                    ->formatStateUsing(fn($state) => $state ? "میزان: {$state}%" : '')
                    ->badge()
                    ->color('info'),
                TextColumn::make('amount')
                    ->label('مبلغ تخفیف')
                    ->icon('heroicon-o-currency-dollar')
                    ->alignCenter()
                    ->formatStateUsing(fn($state) => $state ? "مبلغ: {$state}" : '')
                    ->badge()
                    ->color('success'),
                TextColumn::make('start_at')
                    ->label('تاریخ شروع')
                    ->icon('heroicon-o-calendar')
                    ->alignCenter()
                    ->jalaliDateTime(),
                TextColumn::make('end_at')
                    ->label('تاریخ پایان')
                    ->icon('heroicon-o-calendar')
                    ->alignCenter()
                    ->jalaliDateTime(),
                TextColumn::make('max_discount_amount')
                    ->label('حداکثر مبلغ تخفیف')
                    ->icon('heroicon-o-currency-dollar')
                    ->alignCenter()
                    ->formatStateUsing(fn($state) => $state ? "حداکثر: {$state}" : '')
                    ->badge()
                    ->toggleable(isToggledHiddenByDefault: true)
                    ->color('gray'),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListDiscounts::route('/'),
            'create' => Pages\CreateDiscount::route('/create'),
            'view' => Pages\ViewDiscount::route('/{record}'),
            'edit' => Pages\EditDiscount::route('/{record}/edit'),
        ];
    }
}
