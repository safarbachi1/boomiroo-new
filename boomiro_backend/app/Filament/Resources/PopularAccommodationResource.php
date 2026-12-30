<?php

namespace App\Filament\Resources;

use App\Filament\Resources\PopularAccommodationResource\Pages;
use App\Filament\Resources\PopularAccommodationResource\RelationManagers;
use App\Models\Location\City;
use App\Models\PopularAccommodation;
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

class PopularAccommodationResource extends Resource
{
    protected static ?string $model = PopularAccommodation::class;

    protected static ?string $navigationIcon = 'heroicon-s-bookmark';
    protected static ?string $navigationLabel = 'ثبت محبوب ترین اقامتگاه ';
    protected static ?string $label = 'مقصد پرطرفدار جدید';
    protected static ?int $sort = 1;
    protected static ?string $navigationGroup = 'محتوا';

    protected static ?string $pluralLabel = 'پرطرفدار ترین مقاصد';
    public static function form(Form $form): Form
    {
        return $form
            ->schema([

                Select::make('city_id')
                    ->label('مکان پرطرفدار')
                    ->options(function () {
                        return City::whereHas('accommodations')
                            ->pluck('name', 'id');
                    })
                    ->searchable()
                    ->required(),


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
                    ->label('تعداد اقامتگاه‌ها')
                    ->badge()
                    ->color('primary')
                    ->getStateUsing(function ($record) {
                        return \App\Models\Accommodation::where('city_id', (string) $record->city_id)->count();
                    }),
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
            'index' => Pages\ListPopularAccommodations::route('/'),
            // 'create' => Pages\CreatePopularAccommodation::route('/create'),
            // 'edit' => Pages\EditPopularAccommodation::route('/{record}/edit'),
        ];
    }
}
