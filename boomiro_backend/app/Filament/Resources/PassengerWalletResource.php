<?php

namespace App\Filament\Resources;

use App\Filament\Resources\PassengerWalletResource\Pages;
use App\Filament\Resources\PassengerWalletResource\RelationManagers;
use App\Models\Passenger;
use App\Models\PassengerWalletTransaction;
use Filament\Tables\Actions\Action;
use Illuminate\Support\Facades\Gate;
use Filament\Forms;
use Filament\Forms\Components\Card;
use Filament\Forms\Components\Hidden;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ButtonColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;
use Filament\Tables\Columns\Layout\Grid;
use Filament\Tables\Columns\Layout\Stack;

class PassengerWalletResource extends \App\Filament\BaseResource
{
    protected static ?string $model = Passenger::class;
    protected static ?string $pluralLabel = 'کیف پول کاربران';
    protected static ?int $sort =2;
    protected static ?string $navigationGroup='تراکنش ها';
    protected static ?string $label = 'تراکنش جدید';
    protected static ?string $navigationIcon = 'heroicon-o-wallet';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Section::make('مشخصات کاربر')
                    ->schema([
                        Forms\Components\TextInput::make('full_name')
                            ->label('')
                            ->prefix('نام و نام خانوداگی')
                            ->suffixIcon('heroicon-o-user')
                            ->suffixIconColor('primary')
                            ->default(fn ($state, $record) => $record ? $record->name . ' ' . $record->family : '')
                            ->readonly()
                            ->extraInputAttributes([
                                'class' => 'bg-gray-100 text-gray-700 placeholder-gray-500 border border-gray-300 focus:ring-gray-500 focus:border-gray-500'
                            ]),
                        Forms\Components\TextInput::make('wallet_amount')
                            ->label(' ')
                            ->prefix(__('موجودی فعلی'))
                            ->suffixIcon('heroicon-o-currency-dollar')
                            ->suffixIconColor('primary')
                            ->disabled()
                            ])->columns(3),

                Forms\Components\Select::make('type')
                    ->label(__('نوع تراکنش'))
                    ->options([
                        1 => 'شارژ',
                        2 => 'کسر',
                    ])
                    ->required()
                    ->default(old('type')),

                Forms\Components\TextInput::make('amount')
                    ->label(__('مبلغ'))
                    ->type('number')
                    ->suffix('تومان')
                    ->required()
                    ->default(old('amount')),

                Forms\Components\TextInput::make('description')
                    ->label(__('توضیحات'))
                    ->default(old('description'))
                    ->columnSpan([
                        'sm' => 1,
                        'xl' => 2,
                        '2xl' => 2,
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
           ->columns([
                TextColumn::make('full_name')
                    ->label(__('نام و نام خانوادگی'))
                    ->color('primary')
                    ->searchable()
                    ->icon('heroicon-o-user')
                    ->size('lg'),

                TextColumn::make('type')
                    ->label(__('نوع کاربر'))
                    ->badge()
                    ->color('warning')
                    ->formatStateUsing(function ($state) {
                        $types = Passenger::TYPES;
                        return $types[$state] ?? 'نامشخص';
                    }),

                TextColumn::make('mobile')
                    ->label(__('موبایل'))
                    ->searchable()
                    ->icon('heroicon-o-phone'),
                TextColumn::make('wallet_amount')
                    ->label(__('موجودی'))
                    ->formatStateUsing(
                        fn($state) =>
                        '<h4 style="font-size: 20px; margin: 0;">' .
                            '<span style="font-size: 14px; color: gray;">موجودی فعلی: </span>' .
                            number_format($state) .
                            '<span style="font-size: 14px; color: gray;"> تومان</span>' .
                            '</h4>'
                    )
                    ->html(),
            ])
            ->filters([
                //
            ])
            ->actions([
                Tables\Actions\EditAction::make()
                ->icon('heroicon-o-currency-dollar')
                ->color('info')
                ->tooltip(__('تراکنش جدید'))
                ->label(__('تراکنش جدید')),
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
            'index' => Pages\ListPassengerWallets::route('/'),
            'create' => Pages\CreatePassengerWallet::route('/create'),
            'edit' => Pages\EditPassengerWallet::route('/{record}/edit'),
        ];
    }
}
