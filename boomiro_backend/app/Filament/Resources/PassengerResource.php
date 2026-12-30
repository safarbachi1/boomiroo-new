<?php

namespace App\Filament\Resources;

use App\Filament\BaseResource;
use App\Filament\Resources\PassengerResource\Pages;
use App\Filament\Resources\PassengerResource\RelationManagers;
use App\Models\Passenger;
use Filament\Forms;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Tabs;
use Filament\Forms\Components\Tabs\Tab;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\Layout\Grid;
use Filament\Tables\Columns\Layout\Stack;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class PassengerResource extends \App\Filament\BaseResource
{
    protected static ?string $model = Passenger::class;

    public static function getNavigationLabel(): string
    {
        return 'مسافران';
    }
    protected static ?string $pluralLabel = 'مسافران';
    protected static ?string $label = 'مسافر';
    public static function getNavigationIcon(): string
    {
        return 'heroicon-o-user-group';
    }
    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->traveler();
    }

    public static function form(Form $form): Form
    {
        return $form->schema(static::schema());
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

                TextColumn::make('gender')
                    ->label(__('جنسیت'))
                    ->badge()
                    ->color('warning')
                    ->formatStateUsing(function ($state) {
                        $types = Passenger::gender;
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
                TextColumn::make('location')
                    ->label('موقعیت')
                    ->icon('heroicon-o-map-pin')
                    ->color('gray')
                    ->getStateUsing(function ($record) {
                        $province = $record->province ? $record->province->name : 'نامشخص';
                        $city = $record->city ? $record->city->name : 'نامشخص';
                        return $province . ' - ' . $city;
                    }),
                TextColumn::make('passport_code')
                    ->label(__(''))
                    ->formatStateUsing(fn($state) => "شماره پاسپورت  : {$state}")
                    ->icon('heroicon-o-identification'),

                TextColumn::make('type')
                    ->label('نقش کاربر')
                    ->badge()
                    ->color(fn(int $state): string => match ($state) {
                        0 => 'gray',      // مسافر
                        1 => 'success',   // بومبان
                        2 => 'warning',   // تور لیدر
                        3 => 'danger',    // ادمین
                        default => 'gray',
                    })
                    ->formatStateUsing(fn(int $state): string => match ($state) {
                        0 => 'مسافر',
                        1 => 'بومبان',
                        2 => 'تور لیدر',
                        3 => 'بومبان + تور لیدر',
                        default => 'نامشخص',
                    }),
            ])
            ->filters([
                \Filament\Tables\Filters\SelectFilter::make('type')
                    ->label('نقش کاربر')
                    ->options([
                        0 => 'مسافر',
                        1 => 'بومبان',
                        2 => 'تور لیدر',
                        3 => 'بومبان + تور لیدر',
                    ])
                    ->multiple(),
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

    public static function schema(): array
    {
        return [
            Tabs::make('Passenger Form')
                ->tabs([
                    Tab::make('اطلاعات کاربری')
                        ->icon('heroicon-m-user')
                        ->schema([
                            Section::make()
                                ->columns(2)
                                ->schema([
                                    TextInput::make('full_name')
                                        ->label('نام و نام خانوادگی')
                                        ->required()
                                        ->maxLength(255),
                                    TextInput::make('mobile')
                                        ->label('موبایل')
                                        ->tel()
                                        ->required()
                                        ->maxLength(20),
                                    TextInput::make('email')
                                        ->label('ایمیل')
                                        ->email()
                                        ->maxLength(255),
                                    Select::make('gender')
                                        ->label('جنسیت')
                                        ->options(Passenger::gender)
                                        ->nullable()
                                        ->native(false),
                                    DatePicker::make('birth_date')
                                        ->label('تاریخ تولد'),
                                    Select::make('type')
                                        ->label('نقش کاربر')
                                        ->options(Passenger::TYPES)
                                        ->required(),
                                    TextInput::make('national_code')
                                        ->label('کد ملی')
                                        ->maxLength(10)
                                        ->extraInputAttributes(['dir' => 'ltr']),
                                    TextInput::make('passport_code')
                                        ->label('شماره پاسپورت')
                                        ->maxLength(50)
                                        ->extraInputAttributes(['dir' => 'ltr']),
                                    static::makePasswordField(),
                                ]),
                        ]),
                    Tab::make('اطلاعات تماس')
                        ->icon('heroicon-m-map')
                        ->schema([
                            Section::make()
                                ->columns(2)
                                ->schema([
                                    Select::make('province_id')
                                        ->label('استان')
                                        ->relationship('province', 'name')
                                        ->searchable(),
                                    Select::make('city_id')
                                        ->label('شهر')
                                        ->relationship('city', 'name')
                                        ->searchable(),
                                    TextInput::make('address')
                                        ->label('آدرس')
                                        ->columnSpanFull()
                                        ->maxLength(500),
                                    TextInput::make('postal_code')
                                        ->label('کد پستی')
                                        ->maxLength(20)
                                        ->extraInputAttributes(['dir' => 'ltr']),
                                    TextInput::make('landline')
                                        ->label('تلفن ثابت')
                                        ->tel()
                                        ->maxLength(20),
                                ]),
                        ]),
                    Tab::make('اطلاعات مالی')
                        ->icon('heroicon-m-credit-card')
                        ->schema([
                            Section::make()
                                ->columns(2)
                                ->schema([
                                    TextInput::make('wallet_amount')
                                        ->label('موجودی کیف پول')
                                        ->numeric()
                                        ->default(0),
                                    TextInput::make('card_number')
                                        ->label('شماره کارت')
                                        ->numeric()
                                        ->minLength(16)
                                        ->maxLength(16)
                                        ->extraInputAttributes(['dir' => 'ltr']),
                                    TextInput::make('sheba_number')
                                        ->label('شماره شبا')
                                        ->maxLength(24)
                                        ->extraInputAttributes(['dir' => 'ltr', 'placeholder' => 'IRxxxxxxxxxxxxxxxxxxxxxxxxxx']),
                                ]),
                        ]),
                    Tab::make('سایر')
                        ->icon('heroicon-m-document-text')
                        ->schema([
                            Section::make()
                                ->schema([
                                    FileUpload::make('avatar')
                                        ->label('تصویر پروفایل')
                                        ->image()
                                        ->disk('public')
                                        ->directory('passengers/avatars'),
                                    Textarea::make('biography')
                                        ->label('بیوگرافی')
                                        ->rows(5)
                                        ->maxLength(2000),
                                ]),
                        ]),
                ])
                ->columnSpanFull(),
        ];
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
            'index' => Pages\ListPassengers::route('/'),
            'create' => Pages\CreatePassenger::route('/create'),
            'edit' => Pages\EditPassenger::route('/{record}/edit'),
        ];
    }
}
