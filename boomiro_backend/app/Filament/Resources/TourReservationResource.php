<?php

namespace App\Filament\Resources;

use App\Filament\Resources\TourReservationResource\Pages;
use App\Filament\Resources\TourReservationResource\RelationManagers;
use App\Models\Passenger;
use App\Models\Tour;
use App\Models\TourReservation;
use Filament\Forms;
use Filament\Forms\Components\Fieldset;
use Filament\Forms\Components\Hidden;
use Filament\Forms\Components\Placeholder;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\ToggleButtons;
use Filament\Forms\Form;
use Filament\Infolists\Infolist;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\BadgeColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Enums\FiltersLayout;
use Filament\Tables\Table;
use Hekmatinasser\Verta\Facades\Verta;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;
use Illuminate\Support\Facades\Log;


class TourReservationResource extends Resource
{
    protected static ?string $model = TourReservation::class;

    protected static ?string $navigationIcon = 'heroicon-o-calendar';
    protected static ?string $pluralLabel = 'رزرواسیون تور ها';
    protected static ?string $label = 'رزرو جدید';
    protected static ?int $sort = 2;
    protected static ?string $navigationGroup = 'رزرواسیون';

    protected static ?string $navigationLabel = 'مدیریت رزرو تور';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Select::make('passenger_id')
                    ->label('کاربر')
                    ->options(Passenger::pluck('full_name', 'id'))
                    ->searchable()
                    ->required(),

                Select::make('tour_id')
                    ->label('تور')
                    ->options(Tour::pluck('title', 'id'))
                    ->required()
                    ->reactive()
                    ->afterStateUpdated(fn($state, callable $set) => static::calculatePrice($set, fn() => $state)),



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
                        TourReservationResource::calculatePrice($set, $get);
                    })
                    ->reactive()
                    ->columns(4)
                    ->grid(2)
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

                    ->defaultItems(1)
                    ->collapsed(),
                Fieldset::make()
                    ->label('پرداخت')
                    ->schema([
                        Placeholder::make('final_price')
                            ->inlineLabel()
                            ->label('قیمت نهایی (تومان)')
                            ->content(fn(callable $get) => number_format($get('final_price') ?? 0)),
                        ToggleButtons::make('payment_type')
                            ->label('نوع پرداخت')
                            ->inlineLabel()
                            ->options(TourReservation::PAYMENT_TYPES)
                            ->default(1)
                            ->inline()
                            ->required(),
                    ]),

                Hidden::make('final_price'),
                Hidden::make('guests_count')
                    ->afterStateUpdated(function ($state, callable $set, callable $get) {
                        $basePrice = $get('base_price') ?? 0;
                        $totalGuests = (int) $state + 1;
                        $set('final_price', $basePrice * $totalGuests);
                    }),
                Hidden::make('tracking_code')->default(fn() => static::generateTrackingCode()),

            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query->with('tour'))
            ->columns([
                TextColumn::make('id')->label('شناسه')->sortable(),
                TextColumn::make('tracking_code')->label('کد پیگیری')->sortable()->searchable(),
                TextColumn::make('passenger.full_name')->label('سرپرست')->sortable()->searchable(),
                TextColumn::make('tour.title')->label('تور')->sortable()->limit(30)->searchable()->tooltip(function (TextColumn $column): ?string {
                    $state = $column->getState();
                    return strlen($state) > 30 ? $state : null;
                }),
                TextColumn::make('final_price')->label('قیمت نهایی')->formatStateUsing(fn($state) => number_format($state) . ' تومان')->sortable(),
                TextColumn::make('tour.departure_at')
                    ->label('تاریخ رفت و برگشت')
                    ->html() // برای نمایش HTML
                    ->getStateUsing(function ($record) {
                        if (!$record->tour) {
                            return '<span style="color: #999;">برنامه‌ای ثبت نشده</span>';
                        }
                
                        return
                            '<span style="font-size: 14px; color: #007bff;">🟢 رفت: ' . Verta::instance($record->tour->departure_at)->format('Y/m/d') . '</span><br>' .
                            '<span style="font-size: 14px; color: #dc3545;">🔴 برگشت: ' . Verta::instance($record->tour->return_at)->format('Y/m/d') . '</span>';
                    }),

                TextColumn::make('status')
                    ->badge()
                    ->formatStateUsing(function ($state) {
                        $states = TourReservation::STATUSES;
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
                        'awaiting_installment_approval' => 'warning',
                        default             => 'gray',
                    })
                    ->label(__('وضعیت رزرو')),
                TextColumn::make('payment_type')->badge()->label('نوع پرداخت')->formatStateUsing(fn($state) => TourReservation::PAYMENT_TYPES[$state] ??'نامشخص'),
                TextColumn::make('created_at')->label('تاریخ ثبت'),
            ])
            
            ->filters([
                Tables\Filters\SelectFilter::make('status')
                    ->label('وضعیت رزرو')
                    ->options(TourReservation::STATUSES)
                    ->multiple(),

                Tables\Filters\SelectFilter::make('payment_type')
                    ->label('نوع پرداخت')
                    ->options(TourReservation::PAYMENT_TYPES)
                    ->multiple(),

                Tables\Filters\SelectFilter::make('tour_id')
                    ->label('تور')
                    ->relationship('tour', 'title')
                    ->searchable()
                    ->preload(),

                Tables\Filters\SelectFilter::make('passenger_id')
                    ->label('کاربر')
                    ->relationship('passenger', 'full_name' )
                    ->searchable()
                    ->preload(),

                Tables\Filters\Filter::make('created_at')
                    ->label('تاریخ ثبت')
                    ->form([
                        Forms\Components\DatePicker::make('created_from')
                            ->label(' ثبت رزرو از تاریخ')
                            ->default(null)
                            ->jalali(),
                        Forms\Components\DatePicker::make('created_until')
                            ->label(' ثبت رزرو تا تاریخ')
                            ->default(null)
                            ->jalali(),
                    ])
                    ->query(function (Builder $query, array $data): Builder {
                        return $query
                            ->when(
                                $data['created_from'],
                                fn (Builder $query, $date): Builder => $query->whereDate('created_at', '>=', $date),
                            )
                            ->when(
                                $data['created_until'],
                                fn (Builder $query, $date): Builder => $query->whereDate('created_at', '<=', $date),
                            );
                    }),

                Tables\Filters\Filter::make('departure_at')
                    ->label('تاریخ رفت تور')
                    ->form([
                        Forms\Components\DatePicker::make('departure_from')
                            ->label('رفت تور از تاریخ تاریخ')
                            ->default(null)
                            ->jalali(),
                        Forms\Components\DatePicker::make('departure_until')
                            ->label('رفت تور تا تاریخ')
                            ->jalali()
                            ->default(null),
                    ])
                    ->query(function (Builder $query, array $data): Builder {
                        return $query
                            ->when(
                                $data['departure_from'],
                                fn (Builder $query, $date): Builder => $query->whereHas('tour', fn ($q) => $q->whereDate('departure_at', '>=', $date)),
                            )
                            ->when(
                                $data['departure_until'],
                                fn (Builder $query, $date): Builder => $query->whereHas('tour', fn ($q) => $q->whereDate('departure_at', '<=', $date)),
                            );
                    }),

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
                                fn (Builder $query, $price): Builder => $query->where('final_price', '>=', $price),
                            )
                            ->when(
                                $data['price_until'],
                                fn (Builder $query, $price): Builder => $query->where('final_price', '<=', $price),
                            );
                    }),
            ], layout: FiltersLayout::AboveContentCollapsible)
            ->filtersFormColumns(4)
            ->actions([
                Tables\Actions\Action::make('approve')
                    ->label('تایید رزرو')
                    ->icon('heroicon-o-check')
                    ->color('success')
                    ->requiresConfirmation()
                    ->visible(fn(TourReservation $record) => $record->status === 'awaiting_host')
                    ->action(function (TourReservation $record) {
                        $now = now();
                        $paymentExpire = $now->copy()->addHours(1); // یا هر بازه‌ای که شما برای پرداخت در نظر دارید

                        $record->update([
                            'status' => 'awaiting_payment',
                            'confirm_date_time' => $now,
                            'sent_payment_date_time' => $now,
                            'expire_payment_date_time' => $paymentExpire,
                        ]);
                        try {
                            \App\Events\ReservationApproved::dispatch($record);
                        } catch (\Throwable $notificationException) {
                            Log::error(
                                'ReservationApproved notification dispatch failed from Filament',
                                [
                                    'reservation_id' => $record->id,
                                    'error' => $notificationException->getMessage(),
                                ]
                            );
                        }

                        Notification::make()
                            ->title('رزرو تایید شد')
                            ->success()
                            ->send();
                    }),
                Tables\Actions\Action::make('reject')
                    ->label('رد رزرو')
                    ->icon('heroicon-o-x-mark')
                    ->color('danger')
                    ->requiresConfirmation()
                    ->visible(fn(TourReservation $record) => $record->status === 'awaiting_host')
                    ->action(function (TourReservation $record) {
                        $record->update([
                            'status' => 'rejected',
                        ]);

                        try {
                            \App\Events\ReservationRejected::dispatch($record);
                        } catch (\Throwable $notificationException) {
                            Log::error(
                                'ReservationRejected notification dispatch failed from Filament',
                                [
                                    'reservation_id' => $record->id,
                                    'error' => $notificationException->getMessage(),
                                ]
                            );
                        }

                        Notification::make()
                            ->title('رزرو رد شد')
                            ->danger()
                            ->send();
                    }),
                Tables\Actions\EditAction::make()->label('ویرایش'),
                Tables\Actions\DeleteAction::make()->label('حذف'),
            ])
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
            'index' => Pages\ListTourReservations::route('/'),
            'create' => Pages\CreateTourReservation::route('/create'),
            'edit' => Pages\EditTourReservation::route('/{record}/edit'),
            'reservations' => Pages\ListReservations::route('/{record}/reservations'), // صفحه اختصاصی برای رزروهای یک تور خاص
        ];
    }
    public static function generateTrackingCode(): string
    {
        do {
            $code = 'tour-' . str_pad(rand(0, pow(10, 10) - 1), 10, '0', STR_PAD_LEFT);
        } while (TourReservation::where('tracking_code', $code)->exists());

        return $code;
    }

    public static function calculatePrice(callable $set, callable $get): void
    {
        $tourId = $get('tour_id');
        $guests = $get('guests') ?? [];
        if (!$tourId) {
            $set('final_price', 0);
            return;
        }
        $tour = Tour::find($tourId);
        if (!$tour) {
            $set('final_price', 0);
            return;
        }
        $nights = $tour->nights ?? 1;
        $basePrice = $tour->base_price ?? 0;
        $guestsCount = $get('guests_count');
        $price = $basePrice * $guestsCount * $nights;
        $set('final_price', intval($price));
    }
}
