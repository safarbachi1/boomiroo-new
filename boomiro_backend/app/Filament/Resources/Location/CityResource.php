<?php

namespace App\Filament\Resources\Location;

use App\Filament\Resources\Location\CityResource\Pages;
use App\Models\Location\City;
use BezhanSalleh\FilamentShield\Contracts\HasShieldPermissions;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables\Table;
use Filament\Forms;
use Filament\Forms\Components\Section;
use Filament\Tables;

class CityResource extends Resource implements HasShieldPermissions
{
    use \App\Traits\HasShieldPermissions;

    protected static ?string $model          = City::class;
    protected static ?int    $navigationSort = 6;

    public static function getNavigationGroup(): ?string
    {
        return __('Organizational information');
    }

    public static function getNavigationLabel(): string
    {
        return __('Cities');
    }

    public static function getModelLabel(): string
    {
        return __('City');
    }

    public static function getPluralModelLabel(): string
    {
        return __('Cities');
    }

    public static function form(Form $form): Form
    {
        return $form->schema([
            Section::make('Location Information')
                ->label(__('Location Information'))
                ->schema([
                    Forms\Components\TextInput::make('name')
                        ->label(__('Name'))
                        ->required(),

                    Forms\Components\Select::make('province_id')
                        ->relationship('province', 'name')
                        ->label(__('Province'))
                        ->required()
                        ->searchable()
                        ->preload(),
                ])->columns(2),

            Section::make('Coordinates')
                ->label(__('Coordinates'))
                ->schema([
                    Forms\Components\TextInput::make('latitude')
                        ->label(__('Latitude')),

                    Forms\Components\TextInput::make('longitude')
                        ->label(__('Longitude')),
                ])->columns(2),

            Forms\Components\Toggle::make('status')
                ->label(__('Status'))
                ->inline(false)
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('name')->searchable(),
                Tables\Columns\TextColumn::make('province.name')->searchable(),
                Tables\Columns\TextColumn::make('status')->badge(),
                Tables\Columns\TextColumn::make('latitude')->searchable()->searchable(),
                Tables\Columns\TextColumn::make('longitude')->searchable()->searchable(),
                Tables\Columns\TextColumn::make('created_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\TextColumn::make('updated_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\TextColumn::make('deleted_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListCities::route('/'),
            // 'create' => Pages\CreateCity::route('/create'),
            // 'edit'   => Pages\EditCity::route('/{record}/edit'),
        ];
    }
}
