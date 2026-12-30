<?php

namespace App\Filament\Resources\HeadCommissionResource\Pages;

use App\Filament\Resources\HeadCommissionResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListHeadCommissions extends ListRecords
{
    protected static string $resource = HeadCommissionResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\Action::make('export_xlsx')
                ->label('خروجی اکسل (.xlsx)')
                ->icon('heroicon-o-document-arrow-down')
                ->color('success')
                ->action(function () {
                    $records = $this->getFilteredTableQuery()->with(['head', 'province'])->get();
                    return HeadCommissionResource::exportXlsxResponse($records);
                }),

            Actions\Action::make('export_all')
                ->label('خروجی اکسل (CSV)')
                ->icon('heroicon-o-arrow-down-tray')
                ->color('gray')
                ->action(function () {
                    $records = $this->getFilteredTableQuery()->with(['head', 'province'])->get();
                    return HeadCommissionResource::exportCsvResponse($records);
                }),

            Actions\CreateAction::make()
                ->label('ثبت پورسانت جدید')
                ->visible(fn () => HeadCommissionResource::isSuperAdmin()),
        ];
    }
}
