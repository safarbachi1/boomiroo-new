<?php

namespace App\Filament\Resources\InstallmentRequestResource\RelationManagers;

use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables;
use Filament\Tables\Columns\BooleanColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class PaymentsRelationManager extends RelationManager
{
    protected static string $relationship = 'Payments';

    public function table(Table $table): Table
    {
        return $table
        ->columns([
            TextColumn::make('installment_number')->label('شماره قسط'),
            TextColumn::make('amount')->label('مبلغ')->formatStateUsing(fn ($state) => number_format($state) . ' تومان'),
            TextColumn::make('due_date')->label('سررسید')->jalaliDate(),
            BooleanColumn::make('is_paid')->label('پرداخت شده'),
            TextColumn::make('paid_at')->label('زمان پرداخت')->dateTime()->since(),
        ])
        ->actions([]);
    }
}
