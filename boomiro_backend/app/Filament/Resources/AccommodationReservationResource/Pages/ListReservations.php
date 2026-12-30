<?php

namespace App\Filament\Resources\AccommodationReservationResource\Pages;

use App\Models\AccommodationReservation;
use Filament\Resources\Pages\Page;
use Filament\Tables;
use Filament\Tables\Contracts\HasTable;
use Filament\Actions\Action;
use Illuminate\Contracts\View\View;
use Illuminate\Database\Eloquent\Builder;
use Filament\Resources\Pages\Concerns\InteractsWithRecord;
use Filament\Resources\Pages\Concerns\HasWizard;
use App\Filament\Resources\AccommodationReservationResource;
use Filament\Actions\CreateAction as ActionsCreateAction;
use Filament\Tables\Actions\Action as ActionsAction;
use Filament\Tables\Actions\CreateAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Tables\Concerns\InteractsWithTable;

class ListReservations extends Page implements HasTable
{
    use InteractsWithTable;

    protected static string $resource = AccommodationReservationResource::class;

    protected static string $view = 'filament.resources.accommodation-reservation-resource.pages.list-reservations';

    public $record;

    public function mount($record): void
    {
        $this->record = $record;
    }

    protected function getTableQuery(): Builder
    {
        return AccommodationReservation::query()->where('accommodation_id', $this->record);
    }

    protected function getTableColumns(): array
    {
        return [
            Tables\Columns\TextColumn::make('accommodation.name')->label('نام اقامتگاه'),
            Tables\Columns\TextColumn::make('created_at')->label('تاریخ شروع '),
        ];
    }

    protected function getHeaderActions(): array
{
    return [
        Action::make('createReservation')
            ->label('افزودن رزرو جدید')
            ->url(
                route('filament.admin.resources.accommodation-reservations.create', ['record' => $this->record])
            )
            ->icon('heroicon-m-plus'),

        Action::make('goBack')
            ->label('بازگشت به اقامتگاه‌ها')
            ->color('gray')
            ->url(route('filament.admin.resources.accommodations.index'))
            ->icon('heroicon-m-arrow-left'),
    ];
}

    protected function getTableActions(): array
    {
        return [
            Tables\Actions\EditAction::make()
                ->url(fn ($record) => route('filament.admin.resources.accommodation-reservations.edit', [
                    'record' => $record->id,
                ])),
        ];
    }

    protected function getTableBulkActions(): array
    {
        return [
            Tables\Actions\DeleteBulkAction::make(),
        ];
    }
}

