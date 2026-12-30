<?php

namespace App\Filament\Resources;

use App\Filament\Resources\PassengerWalletTransactionsResource\Pages;
use App\Filament\Resources\PassengerWalletTransactionsResource\RelationManagers;
use App\Models\PassengerWalletTransactions;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;
use Morilog\Jalali\Jalalian;

class PassengerWalletTransactionsResource extends \App\Filament\BaseResource
{
    protected static ?string $model = PassengerWalletTransactions::class;
    protected static ?string $pluralLabel = 'تراکنش های کیف پول کاربران';
    protected static ?int $sort =2;
    protected static ?string $navigationGroup='تراکنش ها';

    protected static ?string $navigationLabel = 'تراکنش های کیف پول کاربران';
    protected static ?string $navigationIcon = 'heroicon-o-banknotes';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                //
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('type')
                ->label(__('نوع تراکنش'))
                ->formatStateUsing(fn ($state) => $state == 1 ? "شارژ" : "کسر"),

            TextColumn::make('state')
                ->label(__('وضعیت'))
                ->formatStateUsing(function ($state) {
                    $states = PassengerWalletTransactions::STATES;
                    return $state && array_key_exists($state, $states) ? $states[$state] : '';
                }),

            TextColumn::make('section')
                ->label(__('موضوع تراکنش'))
                ->formatStateUsing(function ($state) {
                    $sections = PassengerWalletTransactions::SECTIONS;
                    return $state && array_key_exists($state, $sections) ? $sections[$state] : '';
                }),

            TextColumn::make('before_wallet')
                ->label(__('موجودی قبل از تراکنش'))
                ->getStateUsing(fn ($record) => $record->before_wallet ?? 0)
                ->formatStateUsing(fn ($state) => number_format($state) . " تومان"),

            TextColumn::make('after_wallet')
                ->label(__('موجودی بعد از تراکنش'))
                ->getStateUsing(fn ($record) => $record->after_wallet ?? 0)
                ->formatStateUsing(fn ($state) => number_format($state) . " تومان"),

            TextColumn::make('amount')
                ->label(__('مبلغ تراکنش'))
                ->formatStateUsing(fn ($state) => number_format($state) . " تومان"),

            TextColumn::make('passenger.full_name')
                ->label(__('نام مسافر')),

            TextColumn::make('description')
                ->label(__('توضیحات')),

                TextColumn::make('created_at')
                ->label('تاریخ ایجاد')
                ->sortable()
            ])
            ->filters([
                //
            ])
            ->actions([
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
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
            'index' => Pages\ListPassengerWalletTransactions::route('/'),
        ];
    }
}
