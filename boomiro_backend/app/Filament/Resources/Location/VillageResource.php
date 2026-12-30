<?php

namespace App\Filament\Resources\Location;

use App\Filament\Resources\Location\VillageResource\Pages;
use App\Models\Location\Village;
use BezhanSalleh\FilamentShield\Contracts\HasShieldPermissions;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables\Table;
use Filament\Forms;
use Filament\Tables;

class VillageResource extends Resource implements HasShieldPermissions
{
    use \App\Traits\HasShieldPermissions;

    protected static ?string $model          = Village::class;
    protected static ?int    $navigationSort = 5;

    public static function getNavigationGroup(): ?string
    {
        return __('Organizational information');
    }

    public static function getNavigationLabel(): string
    {
        return __('Villages');
    }

    public static function getPluralModelLabel(): string
    {
        return __('Villages');
    }

    public static function getModelLabel(): string
    {
        return __('Village');
    }

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\TextInput::make('title')->label(__('Title'))->required(),
                Forms\Components\Select::make('province_id')
                    ->label(__('Province'))
                    ->relationship('province', 'name')
                    ->required(),
                Forms\Components\Select::make('city_id')
                    ->label(__('City'))
                    ->relationship('city', 'name')
                    ->required(),
                Forms\Components\TextInput::make('lat')->label(__('Latitude')),
                Forms\Components\TextInput::make('lon')->label(__('Longitude')),
            ])->columns(3);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('title')->label(__('Title')),
                Tables\Columns\TextColumn::make('province.name')->label(__('Province')),
                Tables\Columns\TextColumn::make('city.name')->label(__('City')),
                Tables\Columns\TextColumn::make('lat')->label(__('Latitude'))->searchable(),
                Tables\Columns\TextColumn::make('lon')->label(__('Longitude'))->searchable(),
                Tables\Columns\TextColumn::make('created_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\TextColumn::make('updated_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListVillages::route('/'),
            // 'create' => Pages\CreateProvince::route('/create'),
            // 'edit'   => Pages\EditProvince::route('/{record}/edit'),
        ];
    }
}
