<?php

namespace App\Filament\Resources;

use App\Filament\Resources\InstallmentVerificationResource\Pages;
use App\Filament\Resources\InstallmentVerificationResource\RelationManagers;
use App\Models\InstallmentVerification;
use App\Models\Passenger;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class InstallmentVerificationResource extends Resource
{
    protected static ?string $model = InstallmentVerification::class;

    protected static ?string $navigationIcon = 'heroicon-o-check-circle';
    protected static ?string $navigationLabel = 'احراز اقساطی';
    protected static ?string $pluralModelLabel = 'احرازهای اقساطی';
    protected static ?string $modelLabel = 'احراز اقساطی';
    protected static ?string $navigationGroup = 'مدیریت اقساط';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Select::make('passenger_id')
                    ->label('انتخاب مسافر')
                    ->options(Passenger::query()->pluck('full_name', 'id'))
                    ->searchable()
                    ->reactive()
                    ->afterStateUpdated(function ($state, callable $set, callable $get) {
                        $passenger = Passenger::find($state);

                        if ($passenger?->national_code) {
                            // اگر Passenger کدملی داشت → پر کن
                            $set('national_code', $passenger->national_code);
                        } else {
                            // اگر Passenger کدملی نداشت → خالی بذار و پیام بده
                            $set('national_code', null);

                            \Filament\Notifications\Notification::make()
                                ->title('کدملی یافت نشد')
                                ->body('این مسافر کدملی ثبت نکرده، لطفا دستی وارد کنید.')
                                ->warning()
                                ->send();
                        }
                    }),

                Forms\Components\TextInput::make('national_code')
                    ->label('کدملی')
                    ->maxLength(10)
                    ->required()
                    ->helperText('اگر مسافر انتخاب شد کدملی پر می‌شود، در غیر این صورت باید دستی وارد شود.'),

                Forms\Components\Toggle::make('is_verified')
                    ->label('تایید شده')
                    ->default(true),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('passenger.full_name')->label('مسافر'),
                Tables\Columns\TextColumn::make('national_code')->label('کدملی'),
                Tables\Columns\IconColumn::make('is_verified')->boolean()->label('وضعیت تایید'),
                Tables\Columns\TextColumn::make('created_at')->label('تاریخ ثبت'),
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
            'index' => Pages\ListInstallmentVerifications::route('/'),
            'create' => Pages\CreateInstallmentVerification::route('/create'),
            'edit' => Pages\EditInstallmentVerification::route('/{record}/edit'),
        ];
    }
}
