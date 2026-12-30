<?php

namespace App\Filament\Resources;

use App\Filament\BaseResource;
use App\Filament\Resources\ReservationOnlinePaymentResource\Pages;
use App\Models\AccommodationReservation;
use App\Models\PassengerWalletTransactions;
use App\Models\ReservationOnlinePayment;
use App\Models\TourReservation;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class ReservationOnlinePaymentResource extends BaseResource
{
    protected static ?string $model = ReservationOnlinePayment::class;

    protected static ?string $navigationIcon = 'heroicon-o-credit-card';
    protected static ?string $navigationGroup = 'تراکنش ها';
    protected static ?string $navigationLabel = 'پیگیری پرداخت‌های آنلاین';
    protected static ?string $pluralModelLabel = 'پیگیری پرداخت‌های آنلاین';
    protected static ?string $modelLabel = 'پرداخت آنلاین';
    protected static ?int $navigationSort = 3;

    public static function form(Form $form): Form
    {
        return $form->schema([]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->columns([
                Tables\Columns\TextColumn::make('id')
                    ->label('شناسه')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\TextColumn::make('reservationable_type')
                    ->label('نوع رزرو')
                    ->formatStateUsing(fn (?string $state): string => self::resolveReservationTypeLabel($state))
                    ->sortable()
                    ->searchable()
                    ->placeholder('-'),
                Tables\Columns\TextColumn::make('reservationable.tracking_code')
                    ->label('کد پیگیری رزرو / تراکنش')
                    ->state(fn (ReservationOnlinePayment $record): string => self::resolveReservationIdentifier($record))
                    ->searchable(query: function (Builder $query, string $search): Builder {
                        return $query->where(function (Builder $query) use ($search): void {
                            $query->where('ref_id', 'like', "%{$search}%")
                                ->orWhere('sale_order_id', 'like', "%{$search}%")
                                ->orWhere('sale_reference_id', 'like', "%{$search}%")
                                ->orWhereHasMorph(
                                    'reservationable',
                                    [AccommodationReservation::class, TourReservation::class],
                                    fn (Builder $query) => $query->where('tracking_code', 'like', "%{$search}%")
                                );
                        });
                    })
                    ->sortable()
                    ->placeholder('-'),
                Tables\Columns\TextColumn::make('passenger.full_name')
                    ->label('مسافر')
                    ->state(fn (ReservationOnlinePayment $record): string => self::resolvePassengerName($record))
                    ->searchable(query: function (Builder $query, string $search): Builder {
                        return $query->whereHasMorph(
                            'reservationable',
                            [AccommodationReservation::class, TourReservation::class, PassengerWalletTransactions::class],
                            function (Builder $query) use ($search): void {
                                $query->whereHas('passenger', function (Builder $query) use ($search): void {
                                    $query->where('full_name', 'like', "%{$search}%")
                                        ->orWhere('name', 'like', "%{$search}%");
                                });
                            }
                        );
                    })
                    ->placeholder('-'),
                Tables\Columns\TextColumn::make('gateway')
                    ->label('درگاه پرداخت')
                    ->badge()
                    ->formatStateUsing(fn (?string $state): string => self::resolveGatewayLabel($state))
                    ->placeholder('-'),
                Tables\Columns\TextColumn::make('amount')
                    ->label('مبلغ (تومان)')
                    ->sortable()
                    ->formatStateUsing(fn (?int $state): string => number_format($state ?? 0)),
                Tables\Columns\TextColumn::make('state')
                    ->label('وضعیت تراکنش')
                    ->badge()
                    ->color(fn (?string $state): string => self::resolveStateColor($state))
                    ->formatStateUsing(fn (?string $state): string => self::resolveStateLabel($state))
                    ->placeholder('-'),
                Tables\Columns\IconColumn::make('complete')
                    ->label('تکمیل شده؟')
                    ->tooltip(fn (ReservationOnlinePayment $record): ?string => is_string($record->compeleted_at) ? $record->compeleted_at : $record->compeleted_at?->format('Y-m-d H:i'))
                    ->boolean(),
                Tables\Columns\IconColumn::make('verify')
                    ->label('تایید شده؟')
                    ->tooltip(fn (ReservationOnlinePayment $record): ?string => is_string($record->verified_at) ? $record->verified_at : $record->verified_at?->format('Y-m-d H:i'))
                    ->boolean(),
                Tables\Columns\IconColumn::make('settled')
                    ->label('تسویه شده؟')
                    ->tooltip(fn (ReservationOnlinePayment $record): ?string => $record->settled_at?->format('Y-m-d H:i'))
                    ->boolean(),
                Tables\Columns\TextColumn::make('ref_id')
                    ->label('کد مرجع بانک')
                    ->toggleable(isToggledHiddenByDefault: true)
                    ->searchable(),
                Tables\Columns\TextColumn::make('sale_reference_id')
                    ->label('شماره ارجاع')
                    ->toggleable(isToggledHiddenByDefault: true)
                    ->searchable(),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('تاریخ ثبت')
                    ->jalaliDateTime()
                    ->sortable(),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('reservationable_type')
                    ->label('نوع رزرو')
                    ->options(self::reservationTypeFilterOptions()),
                Tables\Filters\SelectFilter::make('state')
                    ->label('وضعیت تراکنش')
                    ->options(ReservationOnlinePayment::STATES),
                Tables\Filters\SelectFilter::make('gateway')
                    ->label('درگاه پرداخت')
                    ->options(fn (): array => ReservationOnlinePayment::query()
                        ->select('gateway')
                        ->whereNotNull('gateway')
                        ->distinct()
                        ->pluck('gateway', 'gateway')
                        ->toArray()),
                Tables\Filters\TernaryFilter::make('complete')
                    ->label('تکمیل تراکنش'),
                Tables\Filters\TernaryFilter::make('verify')
                    ->label('تایید تراکنش'),
                Tables\Filters\TernaryFilter::make('settled')
                    ->label('تسویه تراکنش'),
            ])
            ->actions([
                Tables\Actions\ViewAction::make()
                    ->label('جزئیات')
                    ->modalHeading('جزئیات پرداخت آنلاین')
                    ->modalWidth('lg')
                    ->form([
                        Forms\Components\Grid::make(2)->schema([
                            Forms\Components\Placeholder::make('reservation_type')
                                ->label('نوع رزرو')
                                ->content(fn (ReservationOnlinePayment $record): string => self::resolveReservationTypeLabel($record->reservationable_type)),
                            Forms\Components\Placeholder::make('reservation_identifier')
                                ->label('شناسه رزرو / پیگیری')
                                ->content(fn (ReservationOnlinePayment $record): string => self::resolveReservationIdentifier($record)),
                            Forms\Components\Placeholder::make('passenger')
                                ->label('مسافر')
                                ->content(fn (ReservationOnlinePayment $record): string => self::resolvePassengerName($record)),
                            Forms\Components\Placeholder::make('gateway')
                                ->label('درگاه پرداخت')
                                ->content(fn (ReservationOnlinePayment $record): string => self::resolveGatewayLabel($record->gateway)),
                            Forms\Components\Placeholder::make('amount')
                                ->label('مبلغ (تومان)')
                                ->content(fn (ReservationOnlinePayment $record): string => number_format($record->amount ?? 0)),
                            Forms\Components\Placeholder::make('state')
                                ->label('وضعیت تراکنش')
                                ->content(fn (ReservationOnlinePayment $record): string => self::resolveStateLabel($record->state)),
                            Forms\Components\Placeholder::make('ref_id')
                                ->label('کد مرجع بانک')
                                ->content(fn (ReservationOnlinePayment $record): string => $record->ref_id ?? '-'),
                            Forms\Components\Placeholder::make('sale_reference_id')
                                ->label('شماره ارجاع')
                                ->content(fn (ReservationOnlinePayment $record): string => (string) ($record->sale_reference_id ?? '-')),
                            Forms\Components\Placeholder::make('sale_order_id')
                                ->label('شماره سفارش')
                                ->content(fn (ReservationOnlinePayment $record): string => (string) ($record->sale_order_id ?? '-')),
                            Forms\Components\Placeholder::make('settle_response_code')
                                ->label('کد پاسخ تسویه')
                                ->content(fn (ReservationOnlinePayment $record): string => $record->settle_response_code ?? '-'),
                        ]),
                        Forms\Components\Textarea::make('additional_data')
                            ->label('اطلاعات تکمیلی درگاه')
                            ->disabled()
                            ->dehydrated(false)
                            ->rows(4)
                            ->default(fn (ReservationOnlinePayment $record): string => self::resolveAdditionalData($record))
                            ->columnSpanFull(),
                    ]),
            ])
            ->bulkActions([]);
    }

    public static function getRelations(): array
    {
        return [];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListReservationOnlinePayments::route('/'),
        ];
    }


    private static function reservationTypeFilterOptions(): array
    {
        return [
            AccommodationReservation::class => 'رزرو اقامتگاه',
            TourReservation::class => 'رزرو تور',
            PassengerWalletTransactions::class => 'تراکنش کیف پول',
        ];
    }

    private static function resolveReservationTypeLabel(?string $type): string
    {
        return self::reservationTypeFilterOptions()[$type] ?? ($type ? class_basename($type) : '-');
    }

    private static function resolvePassengerName(ReservationOnlinePayment $record): string
    {
        $reservationable = $record->reservationable;

        $passenger = $reservationable?->passenger ?? null;

        if (! $passenger && $reservationable instanceof PassengerWalletTransactions) {
            $passenger = $reservationable->passenger;
        }

        $name = $passenger?->full_name ?? $passenger?->name;

        if ($name) {
            return $name;
        }

        if ($record->payer_id) {
            return 'شناسه پرداخت‌کننده: ' . $record->payer_id;
        }

        return 'نامشخص';
    }

    private static function resolveReservationIdentifier(ReservationOnlinePayment $record): string
    {
        $reservationable = $record->reservationable;

        return $reservationable?->tracking_code
            ?? (string) ($record->ref_id ?? $record->sale_reference_id ?? $record->sale_order_id ?? $record->id);
    }

    private static function resolveStateLabel(?string $state): string
    {
        return ReservationOnlinePayment::STATES[$state] ?? ($state ?? '-');
    }
     private static function resolveStateColor(?string $state): string
    {
        return match ($state) {
            '100' => 'success',
            '-100' => 'danger',
            '1' => 'info',
            '2' => 'warning',
        };
    }
    private static function resolveGatewayLabel(?string $gateway): string
    {
        return match ($gateway) {
            'mellat', 'MELLAT' => 'ملت',
            null => '-',
            default => $gateway,
        };
    }

    private static function resolveAdditionalData(ReservationOnlinePayment $record): string
    {
        $additionalData = $record->additional_data;

        if (is_array($additionalData)) {
            return json_encode($additionalData, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        }

        if (is_string($additionalData)) {
            $decoded = json_decode($additionalData, true);

            if (json_last_error() === JSON_ERROR_NONE) {
                return json_encode($decoded, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
            }

            return $additionalData;
        }

        return '---';
    }
}
