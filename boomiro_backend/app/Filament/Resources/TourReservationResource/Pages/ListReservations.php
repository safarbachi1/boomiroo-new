<?php

namespace App\Filament\Resources\TourReservationResource\Pages;

use App\Models\TourReservation;
use Filament\Resources\Pages\Page;
use Filament\Tables;
use Filament\Tables\Contracts\HasTable;
use Filament\Actions\Action;
use Illuminate\Database\Eloquent\Builder;
use App\Filament\Resources\TourReservationResource;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Tables\Concerns\InteractsWithTable;
use Hekmatinasser\Verta\Facades\Verta;

class ListReservations extends Page implements HasTable
{
    use InteractsWithTable;

    protected static string $resource = TourReservationResource::class;
    protected static ?string $title = 'رزروهای تور';
    protected static ?string $subtitle = 'رزروهای تور';
    protected static ?string $description = 'رزروهای تور';
    protected static string $view = 'filament.resources.tour-reservation-resource.pages.list-reservations';

    public $record;

    public function mount($record): void
    {
        $this->record = $record;
    }

    protected function getTableQuery(): Builder
    {
        return TourReservation::query()->where('tour_id', $this->record);
    }

    protected function getTableColumns(): array
    {
        return [
            TextColumn::make('id')
                ->label('شناسه')
                ->sortable(),
            TextColumn::make('tracking_code')
                ->label('کد پیگیری')
                ->sortable()
                ->searchable(),
            TextColumn::make('passenger.full_name')
                ->label('سرپرست')
                ->sortable()
                ->searchable(),
            TextColumn::make('final_price')
                ->label('قیمت نهایی')
                ->formatStateUsing(fn($state) => number_format($state) . ' تومان')
                ->sortable(),
            TextColumn::make('departure_at')
                ->label('تاریخ رفت و برگشت')
                ->getStateUsing(function ($record) {
                    return
                        '<span style="font-size: 14px; color: #007bff;">🟢 رفت: ' . Verta::instance($record->tour->departure_at)->format('Y/m/d') . '</span><br>' .
                        '<span style="font-size: 14px; color: #dc3545;">🔴 برگشت: ' . Verta::instance($record->tour->return_at)->format('Y/m/d') . '</span>';
                })
                ->html(),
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
                ->label('وضعیت رزرو'),
            TextColumn::make('payment_type')
                ->label('نوع پرداخت')
                ->formatStateUsing(fn($state) => TourReservation::PAYMENT_TYPES[$state] ?? $state),
            TextColumn::make('created_at')
                ->label('تاریخ ثبت')
                ->jalaliDateTime(),
        ];
    }

    protected function getHeaderActions(): array
    {
        return [
            Action::make('createReservation')
                ->label('افزودن رزرو جدید')
                ->url(
                    route('filament.admin.resources.tour-reservations.create', ['tour_id' => $this->record])
                )
                ->icon('heroicon-m-plus')
                ->color('success')
                ->extraAttributes([
                    'style' => 'background-color: #159d9b; color: white;',
                ]),

            Action::make('goBack')
                ->label('بازگشت به تورها')
                ->color('gray')
                ->url(route('filament.admin.resources.tours.index'))
                ->icon('heroicon-m-arrow-left'),
        ];
    }

    protected function getTableActions(): array
    {
        return [
            Tables\Actions\EditAction::make()
                ->url(fn ($record) => route('filament.admin.resources.tour-reservations.edit', [
                    'record' => $record->id,
                ])),
            Tables\Actions\Action::make('approve')
                ->label('تایید رزرو')
                ->icon('heroicon-o-check')
                ->color('success')
                ->requiresConfirmation()
                ->visible(fn(TourReservation $record) => $record->status === 'awaiting_host')
                ->action(function (TourReservation $record) {
                    $now = now();
                    $paymentExpire = $now->copy()->addHours(1);

                    $record->update([
                        'status' => 'awaiting_payment',
                        'confirm_date_time' => $now,
                        'sent_payment_date_time' => $now,
                        'expire_payment_date_time' => $paymentExpire,
                    ]);
                    \Filament\Notifications\Notification::make()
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
                    $record->update(['status' => 'rejected']);
                    \Filament\Notifications\Notification::make()
                        ->title('رزرو رد شد')
                        ->danger()
                        ->send();
                }),
        ];
    }

    protected function getTableBulkActions(): array
    {
        return [
            Tables\Actions\DeleteBulkAction::make(),
        ];
    }
}

