<?php

namespace App\Filament\Resources;

use App\Filament\Resources\BoomigramPrizeLevelResource\Pages;
use App\Filament\Resources\BoomigramPrizeLevelResource\RelationManagers;
use App\Models\BoomigramPrizeLevel;
use Filament\Forms;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class BoomigramPrizeLevelResource extends Resource
{
    protected static ?string $model = BoomigramPrizeLevel::class;
    protected static ?string $pluralLabel = 'قوانین جایزه بومیگرام';
    protected static ?string $navigationGroup = 'بومیگرام';
    protected static ?string $label = 'مبلغ جایزه';
    protected static ?string $navigationLabel = 'قوانین جایزه';
    protected static ?string $navigationIcon = 'heroicon-o-currency-dollar';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Select::make('view_type')
                    ->label('نوع ویو')
                    ->options([
                        'post' => 'پست',
                        'story' => 'استوری',
                    ])
                    ->required()
                    ->disabled(), // چون ثابت هستند، غیرقابل تغییر

                TextInput::make('level_label')
                    ->label('سطح ویو')
                    ->disabled(),

                TextInput::make('prize_amount')
                    ->label('مبلغ جایزه (تومان)')
                    ->numeric()
                    ->required(),
            ])->columns(3);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('view_type')->label('نوع ویو')
                ->badge()
                ->color('info')
                    ->formatStateUsing(fn($state) => match ($state) {
                       'post' => 'پست',
                        'story' => 'استوری',
                        default => 'نامشخص',
                    }),
                TextColumn::make('level_label')->label('سطح ویو'),
                TextColumn::make('prize_amount')->label('مبلغ جایزه')->color('primary')
                ->formatStateUsing(fn ($state) => $state ? number_format($state) . ' تومان' : 'ندارد')
                ,
                TextColumn::make('updated_at')->label('آخرین تغییر'),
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
            'index' => Pages\ListBoomigramPrizeLevels::route('/'),
        ];
    }
}
