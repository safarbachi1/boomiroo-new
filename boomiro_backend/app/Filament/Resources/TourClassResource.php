<?php

namespace App\Filament\Resources;

use App\Filament\Resources\TourClassResource\Pages;
use App\Filament\Resources\TourClassResource\RelationManagers;
use App\Models\TourClass;
use Filament\Forms;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class TourClassResource extends Resource
{
    protected static ?string $model = TourClass::class;
    protected static ?string $navigationLabel = 'ثبت کلاس تور ';
    protected static ?string $label = 'کلاس تور جدید';
    protected static ?int $sort = 1;
    protected static ?string $navigationGroup = 'مدیریت تورها';

    protected static ?string $pluralLabel = ' کلاس تورها';
    protected static ?string $navigationIcon = '';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                TextInput::make('name')
                    ->label('نام کلاس')
                    ->required(),
                Textarea::make('description')
                ->label('توضیحات')

            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('name')
                ->badge()
                ->label('نام کلاس تور'),
                TextColumn::make('description')
                ->label('توضیحات'),
            ])
            ->filters([
                //
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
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
            'index' => Pages\ListTourClasses::route('/'),
            // 'create' => Pages\CreateTourClass::route('/create'),
            'edit' => Pages\EditTourClass::route('/{record}/edit'),
        ];
    }
}
