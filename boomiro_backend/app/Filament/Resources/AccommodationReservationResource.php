<?php

namespace App\Filament\Resources;

use App\Enums\AccommodationEnums;
use App\Filament\Filters\BetweenDateFilter;
use App\Filament\Resources\AccommodationReservationResource\Pages;
use App\Filament\Resources\AccommodationReservationResource\RelationManagers;
use App\Models\Accommodation;
use App\Models\AccommodationReservation;
use App\Models\Passenger;
use Filament\Actions\CreateAction;
use Filament\Forms;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\Hidden;
use Filament\Forms\Components\Placeholder;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\ToggleButtons;
use Filament\Forms\Form;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Actions\Action;
use Filament\Tables\Actions\CreateAction as ActionsCreateAction;
use Filament\Tables\Columns\BadgeColumn;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Enums\FiltersLayout;
use Filament\Tables\Table;
use Hekmatinasser\Verta\Facades\Verta;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;
use Illuminate\Support\Facades\Log;
use Kavenegar\Laravel\Facade as Kavenegar;


class AccommodationReservationResource extends Resource
{
    protected static ?string $model = AccommodationReservation::class;
    public $AccommodationId;

    /**
     * Mount the page with the team ID.
     *
     * @param int|string $record
     * @return void
     */
    // public function mount(int|string $record): void
    // {
    //     $this->AccommodationId = (int) $record;
    // }
    protected static ?string $navigationIcon = 'heroicon-o-rectangle-stack';

    protected static ?string $modelLabel = 'رزرو اقامتگاه';
    protected static ?string $navigationGroup = 'رزرواسیون';
    protected static ?string $pluralModelLabel = 'رزرو اقامتگاه';

    protected static ?string $navigationLabel = 'مدیریت رزرو اقامتگاه‌ها';

    protected static ?int $navigationSort = 1; // اگر می‌خوای ترتیب نمایش منو رو کنترل کنی
    /**
     * Mount the page with the team ID.
     *
     * @param int|string $record
     * @return void
     */

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Grid::make(3)
                    ->schema([
                        Forms\Components\DatePicker::make('checkin')
                            ->label('تاریخ شروع رزرو')
                            ->reactive()
                            ->afterStateUpdated(fn($state, callable $set, callable $get) => AccommodationReservationResource::calculatePrice($set, $get))
                            ->required(),

                        Forms\Components\DatePicker::make('checkout')
                            ->label('تاریخ پایان رزرو')
                            ->required()
                            ->after('checkin')
                            ->reactive()
                            ->afterStateUpdated(fn($state, callable $set, callable $get) => AccommodationReservationResource::calculatePrice($set, $get))

                            ->after('checkin'),

                        Forms\Components\Select::make('passenger_id')
                            ->label('انتخاب کاربر')
                            ->options(\App\Models\Passenger::where('type', Passenger::TYPE_TRAVELER)->pluck('full_name', 'id'))
                            ->searchable()
                            ->required(),
                    ]),
                Forms\Components\Select::make('room_id')
                    ->label('اتاق')
                    ->reactive()
                    ->afterStateUpdated(fn($state, callable $set, callable $get) => AccommodationReservationResource::calculatePrice($set, $get))
                    ->options(function (callable $get) {
                        $accommodationId = $get('accommodation_id') ?? request('record');

                        $accommodation = \App\Models\Accommodation::find($accommodationId);

                        return $accommodation && $accommodation->type === 'ecolodge'
                            ? \App\Models\Room::where('accommodation_id', $accommodation->id)->pluck('name', 'id')
                            : [];
                    })
                    ->visible(function (callable $get) {
                        $accommodationId = $get('accommodation_id') ?? request('record');

                        $accommodation = \App\Models\Accommodation::find($accommodationId);

                        return $accommodation && $accommodation->type === 'ecolodge';
                    })
                    ->requiredIf('type', 'ecolodge'),
                Repeater::make('guests')

                    ->label('لیست مهمانان')
                    ->relationship('guests')
                    ->schema([
                        Forms\Components\TextInput::make('full_name')
                            ->label('نام و نام خانوادگی')
                            ->required(),
                        Forms\Components\TextInput::make('national_code')
                            ->label('کد ملی')
                            ->minLength(10)
                            ->maxLength(10)
                            ->required(),
                        ToggleButtons::make('gender')
                            ->label('جنسیت')
                            ->inline()
                            ->options(Passenger::gender)
                            ->required(),

                        Forms\Components\DatePicker::make('birth_date')
                            ->label('تاریخ تولد')
                            ->before('today')
                            ->reactive()
                            ->required(),
                    ])
                    ->afterStateUpdated(function ($state, callable $set, callable $get) {
                        $adultCount = 0;
                        $hasDiscountedChild = false;

                        foreach ($state as $guest) {
                            if (isset($guest['birth_date'])) {
                                $age = \Carbon\Carbon::parse($guest['birth_date'])->age;
                                if ($age < 6) {
                                    if (! $hasDiscountedChild) {
                                        $hasDiscountedChild = true;
                                        continue;
                                    }
                                }
                            }
                            $adultCount++;
                        }

                        $set('guests_count', $adultCount);
                        AccommodationReservationResource::calculatePrice($set, $get);
                    })
                    ->reactive()
                    ->columns(4)
                    ->minItems(1)
                    ->collapsed()

                    ->columnSpanFull()
                    ->itemLabel(function ($state) {
                        $birthDate = $state['birth_date'] ?? null;
                        $name = $state['full_name'] ?? 'مهمان';

                        if ($birthDate) {
                            $age = \Carbon\Carbon::parse($birthDate)->age;
                            $ageLabel = $age < 6 ? 'خردسال' : 'بزرگسال';
                            return "{$name} - {$ageLabel} ({$age} سال)";
                        }

                        return $name;
                    })

                    ->defaultItems(1),
                Grid::make(3)
                    ->schema([
                        // TextInput::make('discount')
                        //     ->label('تخفیف (درصدی)')
                        //     ->numeric()
                        //     ->minValue(0)
                        //     ->maxValue(100)
                        //     ->default(0)
                        //     ->reactive()
                        //     ->afterStateUpdated(fn($state, callable $set, callable $get) => AccommodationReservationResource::calculatePrice($set, $get)),

                        Placeholder::make('final_price')
                            ->label('قیمت نهایی (تومان)')
                            ->content(fn(callable $get) => number_format($get('final_price') ?? 0)),
                    ]),
                Hidden::make('final_price'),
                Hidden::make('base_price'),


                Hidden::make('guests_count')
                    ->afterStateUpdated(function ($state, callable $set, callable $get) {
                        $basePrice = $get('base_price') ?? 0;
                        $totalGuests = (int) $state + 1;
                        $set('final_price', $basePrice * $totalGuests);
                    }),
                Hidden::make('tracking_code')
                    ->default(fn() => static::generateBomiroTrackingCode()),
                Hidden::make('accommodation_id')
                    ->default(fn() => request('record')),
                Hidden::make('is_instant')
                    ->default(1),

            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('id')
                    ->label(__('شماره رزرو'))
                    ->formatStateUsing(fn($state) => $state + 1000),
                ImageColumn::make('static_image')
                    ->label('')
                    ->alignCenter()
                    ->height('30px')
                    ->width('30px')
                    ->extraImgAttributes(['class' => 'rounded-full'])
                    ->defaultImageUrl(asset('storage/images/reserve-accomadation.gif')),
                TextColumn::make('passenger.full_name')
                    ->label(__('نام سرپرست')),

                TextColumn::make('passenger.mobile')
                    ->color('primary')
                    ->copyable()
                    ->label(__('شماره موبایل')),
                TextColumn::make('tracking_code')
                    ->label(__('کد پیگیری')),
                TextColumn::make('accommodation.name')
                    ->label('اطلاعات اقامتگاه')
                    ->getStateUsing(function ($record) {
                        $types = AccommodationEnums::TYPE;
                        $typeKey = optional($record->accommodation)->type;
                        return
                            '<span style="font-size: 15px; color: #333;">🏠 ' . optional($record->accommodation)->name . '(' . '</span>' .
                            ($types[$typeKey] ?? 'نامشخص') . ')' .
                            '</span><br>' . '<span style="font-size: 11px; color: #004085;"> بومبان : ' . (optional(optional($record->accommodation)->boombaan)->full_name ?? 'نامشخص') . '</span>' .
                            '<span style="font-size: 11px; color: #004085;">شماره موبایل: ' . (optional(optional($record->accommodation)->boombaan)->mobile ?? 'نامشخص') . '</span>';
                    })
                    ->html(),
                ImageColumn::make('accommodation.images.image')
                    ->label('عکس های اقامتگاه تور')
                    ->circular()
                    ->stacked()
                    ->size(40)
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('final_price')
                    ->label(__('قیمت نهایی'))
                    ->formatStateUsing(fn($state) => number_format($state) . ' تومان'),
                TextColumn::make('room.name')
                    ->label(__('نام اتاق')),




                TextColumn::make('guests_count')
                    ->label(__('تعداد مهمان')),

                TextColumn::make('accommodation.standard_capacity')
                    ->label(__('ظرفیت استاندارد'))
                    ->toggleable(isToggledHiddenByDefault: true),



                TextColumn::make('discount.code')
                    ->label(__('کد تخفیف')),
                TextColumn::make('departure_at')
                    ->label('زمان ورود  و خروج')
                    ->getStateUsing(function ($record) {
                        return
                            '<span style="font-size: 14px; color: #007bff;">🟢 ورود: ' . Verta::instance($record->checkin)->format('Y/m/d') . '</span><br>' .
                            '<span style="font-size: 14px; color: #dc3545;">🔴 خروج: ' . Verta::instance($record->checkout)->format('Y/m/d') . '</span>';
                    })
                    ->html(),
                TextColumn::make('status')
                    ->badge()
                    ->formatStateUsing(function ($state) {
                        $states = AccommodationReservation::STATUSES;
                        return $states[$state] ?? '';
                    })
                    ->color(fn(string $state) => match ($state) {
                        'draft'             => 'gray',
                        'request_sent'      => 'info',
                        'awaiting_host'     => 'info',
                        'awaiting_payment'  => 'warning',
                        'rejected'          => 'danger',
                        'paid'              => 'success',
                        'in_progress'       => 'primary',
                        'completed'         => 'success',
                        'cancelled'         => 'danger',
                        'expired'           => 'gray',
                        'refunded'          => 'warning',
                        'confirmed'         => 'success',
                        'awaiting_installment_approval' => 'warning',
                    })
                    ->label(__('وضعیت رزرو')),
                IconColumn::make('is_instant')
                    ->label(__('رزرو فوری؟'))
                    ->boolean()
                    ->colors(['success' => 1, 'secondary' => 0]),



                TextColumn::make('created_at')
                    ->label(__('تاریخ ثبت رزرو'))
                    ->jalaliDateTime(),

                TextColumn::make('approved_at')
                    ->label(__('تاریخ تایید'))
                    ->toggleable(isToggledHiddenByDefault: true)
                    ->jalaliDate(),

                TextColumn::make('cancelled_at')
                    ->label(__('تاریخ کنسلی'))
                    ->toggleable(isToggledHiddenByDefault: true)
                    ->jalaliDate(),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('status')
                    ->label('وضعیت رزرو')
                    ->options(AccommodationReservation::STATUSES)
                    ->multiple(),

                Tables\Filters\SelectFilter::make('payment_type')
                    ->label('نوع پرداخت')
                    ->options(AccommodationReservation::PAYMENT_TYPES)
                    ->multiple(),

                Tables\Filters\TernaryFilter::make('is_instant')
                    ->label('رزرو فوری')
                    ->placeholder('همه')
                    ->trueLabel('فقط رزروهای فوری')
                    ->falseLabel('فقط رزروهای عادی'),

                Tables\Filters\SelectFilter::make('accommodation_id')
                    ->label('اقامتگاه')
                    ->relationship('accommodation', 'name')
                    ->searchable()
                    ->preload(),

                
                BetweenDateFilter::make('checkin', 'تاریخ ورود'),
                BetweenDateFilter::make('checkout', 'تاریخ خروج'),
                BetweenDateFilter::make('created_at', 'تاریخ ثبت'),

                Tables\Filters\Filter::make('final_price')
                    ->label('محدوده قیمت')
                    ->form([
                        Forms\Components\TextInput::make('price_from')
                            ->label('از قیمت (تومان)')
                            ->numeric(),
                        Forms\Components\TextInput::make('price_until')
                            ->label('تا قیمت (تومان)')
                            ->numeric(),
                    ])
                    ->query(function (Builder $query, array $data): Builder {
                        return $query
                            ->when(
                                $data['price_from'],
                                fn(Builder $query, $price): Builder => $query->where('final_price', '>=', $price),
                            )
                            ->when(
                                $data['price_until'],
                                fn(Builder $query, $price): Builder => $query->where('final_price', '<=', $price),
                            );
                    }),
                    Tables\Filters\SelectFilter::make('passenger_id')
                    ->label('کاربر')
                    ->relationship('passenger', 'full_name')
                    ->searchable()
                    ->preload(),
                    Tables\Filters\SelectFilter::make('province_id')
                    ->label('استان')
                    ->relationship('accommodation.province', 'name')
                    ->searchable()
                    ->preload(),

                Tables\Filters\SelectFilter::make('city_id')
                    ->label('شهر')
                    ->relationship('accommodation.city', 'name')
                    ->searchable()
                    ->preload(),
            ], layout: FiltersLayout::AboveContentCollapsible)
            ->filtersFormColumns(4)


            ->actions([
                Tables\Actions\EditAction::make()
                    ->icon('heroicon-s-pencil')
                    ->tooltip(__('ویرایش رزرو'))
                    ->label(''),

                Tables\Actions\Action::make('approve')
                    ->icon('heroicon-o-check')
                    ->tooltip(__('تایید رزرو'))
                    ->label('')
                    ->color('success')
                    ->requiresConfirmation()
                    ->modalHeading('آیا از تایید این رزرو مطمئن هستید؟')
                    ->modalDescription('با تایید این رزرو، مراحل بعدی آغاز خواهد شد.')
                    ->modalIcon('heroicon-s-check')
                    ->action(function (AccommodationReservation $record) {
                        $now = now();
                        $paymentExpire = $now->copy()->addHours(1); // یا هر بازه‌ای که شما برای پرداخت در نظر دارید

                        $record->update([
                            'status' => 'awaiting_payment',
                            'confirm_date_time' => $now,
                            'sent_payment_date_time' => $now,
                            'expire_payment_date_time' => $paymentExpire,
                        ]);
                        // try {
                        //     $sender = "2000100030050";
                        //     $receptor = $record->passenger->mobile;
                        //     $message = "کاربر گرامی {$record->passenger->name}، رزرو شما با کد پیگیری {$record->tracking_code} توسط میزبان تایید شد. لطفاً تا یک ساعت آینده مبلغ را پرداخت نمایید. بومیرو";
                        //     Kavenegar::Send($sender, $receptor, $message);
                        // } catch (\Kavenegar\Exceptions\ApiException | \Kavenegar\Exceptions\HttpException $e) {
                        //     Log::error('خطا در ارسال پیامک تایید رزرو: ' . $e->getMessage());
                        // }
                        
                        try {
                              $record->refresh();

                              \App\Events\ReservationApproved::dispatch($record);

                          } catch (\Throwable $notificationException) {

                              \Illuminate\Support\Facades\Log::error(
                                  'ReservationApproved dispatch failed from AccommodationReservationResource',
                                  [
                                      'reservation_id' => $record->id,
                                      'error' => $notificationException->getMessage(),
                                  ]
                              );
                          }
                        
                        Notification::make()
                            ->title(__('رزرو با موفقیت تایید شد.'))
                            ->success()
                            ->send();
                    })

                    ->visible(fn(AccommodationReservation $record) => $record->status === 'awaiting_host'),

                Tables\Actions\Action::make('reject')
                    ->icon('heroicon-o-x-mark')
                    ->tooltip(__('رد رزرو'))
                    ->label('')
                    ->color('danger')
                    ->requiresConfirmation()
                    ->modalHeading('آیا از رد این رزرو مطمئن هستید؟')
                    ->modalDescription('با رد این رزرو، کاربر مطلع خواهد شد و امکان ادامه رزرو وجود نخواهد داشت.')
                    ->modalIcon('heroicon-s-x-mark')
                    ->action(function (AccommodationReservation $record) {
                        $record->update(['status' => 'rejected']);
                        \App\Events\ReservationRejected::dispatch($record);
                        Notification::make()
                            ->title(__('رزرو با موفقیت رد شد.'))
                            ->danger()
                            ->send();
                    })
                    ->visible(fn(AccommodationReservation $record) => $record->status === 'awaiting_host'),
            ])
            ->actionsAlignment('center')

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
            'index' => Pages\ListAccommodationReservations::route('/'),
            'create' => Pages\CreateAccommodationReservation::route('/create'),
            'edit' => Pages\EditAccommodationReservation::route('/{record}/edit'),
            'reservations' => Pages\ListReservations::route('/{record}/reservations'), // صفحه اختصاصی برای رزروهای یک اقامتگاه خاص
        ];
    }
    // public static function getPages(): array
    // {
    //     return [
    //         'index' => Pages\ListAccommodationReservations::route('/'), // صفحه اصلی لیست رزروها
    //         'create' => Pages\CreateAccommodationReservation::route('/{record}/reservations/create'),
    //         'edit' => Pages\EditAccommodationReservation::route('/{record}/reservations/{reservation}/edit'),
    //     ];
    // }


    public static function  generateBomiroTrackingCode(): string
    {
        do {
            $random = str_pad(rand(0, pow(10, 13) - 1), 13, '0', STR_PAD_LEFT);
            $code = 'boomiro-' . $random;
        } while (AccommodationReservation::where('tracking_code', $code)->exists());

        return $code;
    }
    public static function calculatePrice(callable $set, callable $get)
    {
        $checkin = $get('checkin');
        $checkout = $get('checkout');
        $discount = (float) $get('discount');
        $accommodationId = $get('accommodation_id');
        $guestsCount = $get('guests_count');
        $roomId = $get('room_id');
        if (!$checkin || !$checkout) {
            dd($checkout);
            return;
        }

        $nights = \Carbon\Carbon::parse($checkout)->diffInDays(\Carbon\Carbon::parse($checkin), false);
        $nights = (int) trim((string) $nights, '-');


        $accommodation = \App\Models\Accommodation::find($accommodationId);
        $basePrice = 0;

        if ($accommodation) {
            if ($accommodation->type === 'ecolodge') {
                $room = \App\Models\Room::find($roomId);
                if ($room && $room->pricingCalendars->isNotEmpty()) {
                    $basePrice = $room->pricingCalendars->first()->weekday_price;
                }
            } else {
                if ($accommodation->pricingCalendars->isNotEmpty()) {
                    $basePrice = $accommodation->pricingCalendars->first()->weekday_price;
                }
            }
        }
        $totalGuests = $guestsCount + 1;
        // dd($totalGuests);
        $priceCount = $basePrice * $totalGuests;
        $price = $priceCount * $nights;



        $set('final_price', intval($price));
    }
}
