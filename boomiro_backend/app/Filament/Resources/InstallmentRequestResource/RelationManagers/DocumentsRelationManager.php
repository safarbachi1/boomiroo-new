<?php

namespace App\Filament\Resources\InstallmentRequestResource\RelationManagers;

use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class DocumentsRelationManager extends RelationManager
{
    protected static string $relationship = 'Documents';


    public function table(Table $table): Table
    {
        return $table
        ->columns([
            TextColumn::make('type')->label('نوع مدرک'),
            TextColumn::make('path')->label('فایل')->url(fn($record) => asset('storage/' . $record->path), true),
            TextColumn::make('created_at')->label('تاریخ')->date(),
        ])
        ->actions([
            Tables\Actions\DeleteAction::make(),
        ]);
    }
}
