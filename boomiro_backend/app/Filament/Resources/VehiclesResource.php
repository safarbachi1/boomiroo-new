<?php

namespace App\Filament\Resources;

use App\Filament\Resources\VehiclesResource\Pages;
use App\Filament\Resources\VehiclesResource\RelationManagers;
use App\Models\Vehicles;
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
use Morilog\Jalali\Jalalian;

class VehiclesResource extends Resource
{
    protected static ?string $model = Vehicles::class;
    protected static ?string $pluralLabel = 'وسایل نقلیه';
    protected static ?string $label = 'وسیله نقلیه';
    protected static ?string $navigationGroup = 'اطلاعات پایه';
    protected static ?int $sort = 4;
    protected static ?string $navigationLabel = 'وسایل نقلیه';
    protected static ?string $navigationIcon = 'heroicon-o-truck';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                TextInput::make('title')
                    ->required()
                    ->label('عنوان'),
                TextInput::make('title_en')
                    ->required()
                    ->label('عنوان انگلیسی'),
                Textarea::make('description'),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('title')
                    ->label('عنوان'),
                TextColumn::make('title_en')
                    ->label('عنوان انگلیسی'),
                TextColumn::make('description')
                    ->label('توضیحات'),
                TextColumn::make('created_at')
                    ->label('تاریخ ثبت'),
            ])
            ->filters([
                //
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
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
            'index' => Pages\ListVehicles::route('/'),
            'edit' => Pages\EditVehicles::route('/{record}/edit'),
        ];
    }
}
