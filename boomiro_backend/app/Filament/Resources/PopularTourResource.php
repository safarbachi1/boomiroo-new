<?php

namespace App\Filament\Resources;

use App\Filament\Resources\PopularTourResource\Pages;
use App\Filament\Resources\PopularTourResource\RelationManagers;
use App\Models\PopularTour;
use Filament\Forms;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class PopularTourResource extends Resource
{
    protected static ?string $model = PopularTour::class;

    protected static ?string $navigationIcon = 'heroicon-o-bookmark';
    protected static ?string $navigationLabel = 'ثبت محبوب ترین تور ';
    protected static ?string $label = 'مقصد پرطرفدار جدید';
    protected static ?int $sort = 1;
    protected static ?string $navigationGroup='محتوا';

    protected static ?string $pluralLabel = 'پرطرفدار ترین مقاصد';
    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Select::make('city_id')
                    ->relationship('city', 'name')
                    ->searchable()
                    ->required()
                    ->label('شهر مقصد'),

                FileUpload::make('image')
                    ->image()
                    ->directory('popular-destinations-tour')
                    ->label('تصویر شهر')
                    ->required(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                ImageColumn::make('image')->label('تصویر')->square(),
                TextColumn::make('city.name')->label('شهر'),
                TextColumn::make('tours_count')
                    ->label('تعداد تورها')
                    ->badge()
                    ->color('primary')
                    ->getStateUsing(function ($record) {
                        return \App\Models\Tour::whereJsonContains('destination_city_id', (string) $record->city_id)->count();
                    }),
                TextColumn::make('min_price')->label('شروع قیمت')
                    ->getStateUsing(fn($record) => number_format($record->minTourPrice()) . ' تومان'),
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
            'index' => Pages\ListPopularTours::route('/'),
            'create' => Pages\CreatePopularTour::route('/create'),
            'edit' => Pages\EditPopularTour::route('/{record}/edit'),
        ];
    }
}
