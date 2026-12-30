<?php

namespace App\Filament\Resources;

use App\Filament\BaseResource;
use App\Filament\Resources\BoombaanResource\Pages;
use App\Filament\Resources\BoombaanResource\RelationManagers;
use App\Models\Location\City;
use App\Models\Location\Province;
use App\Models\Passenger;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\Layout\Stack;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;
use Filament\Forms\Components\{Tabs, Grid, Section, Select, TextInput, FileUpload, DatePicker, Hidden, Textarea, ToggleButtons};
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Filters\SelectFilter;

class BoombaanResource extends BaseResource
{
    protected static ?string $model = Passenger::class;

    protected static ?string $navigationIcon = 'heroicon-s-user-group';
    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->boombaan();
    }
    public static function getModelLabel(): string
    {
        return 'بوم‌بان';
    }

    public static function getPluralModelLabel(): string
    {
        return 'بوم‌بان‌ها';
    }
    public static function form(Form $form): Form
    {
        return $form
            ->schema(self::schema());
    }

    public static function table(Table $table): Table
    {
        return $table
        
            ->columns([
                ImageColumn::make('avatar')
                    ->label('پروفایل')
                    ->circular()
                    ->toggleable(),
                TextColumn::make('full_name')
                    ->label('نام کامل')
                    ->searchable()
                    ->sortable(),

                TextColumn::make('national_code')
                    ->label('کد ملی')
                    ->searchable(),

                TextColumn::make('mobile')
                    ->label('موبایل')
                    ->formatStateUsing(fn(string $state) => '<a href="tel:' . $state . '" class="text-primary underline">' . $state . '</a>')
                    ->html()
                    ->openUrlInNewTab(false) // مهم: در همان تب باز شود برای موبایل
                    ->copyable()
                    ->copyMessage('شماره کپی شد')
                    ->copyMessageDuration(1500),

                TextColumn::make('email')
                    ->label('ایمیل')

                    ->icon('heroicon-o-envelope')
                    ->iconPosition('before')
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('gender')
                    ->label('جنسیت')
                    ->badge()
                    ->formatStateUsing(fn($state) => Passenger::gender[$state] ?? '-')
                    ->color(fn($state) => match ($state) {
                        0 => 'warning',
                        1 => 'info',
                        default => 'gray',
                    }),

                TextColumn::make('birth_date')
                    ->label('تاریخ تولد')
                    ->date('Y/m/d')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('marital_status')
                    ->label('تاهل')
                    ->badge()
                    ->formatStateUsing(fn($state) => Passenger::marital[$state] ?? '-')
                    ->color(fn($state) => match ($state) {
                        'single' => 'gray',
                        'married' => 'success',
                        default => 'secondary',
                    })
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('province.name')
                    ->label('استان')
                    ->searchable()
                    ->sortable()
                    ->toggleable(),

                TextColumn::make('city.name')
                    ->label('شهر')
                    ->searchable()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('wallet_amount')
                    ->label('کیف پول')
                    ->money('IRR', true)
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('province_id')
                    ->label('استان')
                    ->options(Province::pluck('name', 'id'))
                    ->searchable(),

                SelectFilter::make('city_id')
                    ->label('شهرستان')
                    ->options(fn() => City::pluck('name', 'id'))
                    ->searchable(),
                SelectFilter::make('gender')
                    ->label('جنسیت')
                    ->options([
                        1 => 'مرد',
                        0 => 'زن',
                    ]),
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
            'index' => Pages\ListBoombaans::route('/'),
            'create' => Pages\CreateBoombaan::route('/create'),
            'edit' => Pages\EditBoombaan::route('/{record}/edit'),
        ];
    }
    public static function schema(): array
    {
        return [
            static::organizationalStructureField(),
            Tabs::make('Tour Leader Form')
                ->tabs([
                    Tabs\Tab::make('اطلاعات شخصی')
                        ->icon('heroicon-m-user-circle')
                        ->schema([
                            Grid::make(2)->schema([
                                TextInput::make('full_name')->required(),
                                TextInput::make('father_name'),

                                DatePicker::make('birth_date')->required(),
                                TextInput::make('national_code')->label('کد ملی')->required()->maxLength(10)->minLength(10)->rule('regex:/^\d{10}$/')
                                    ->rule(function () {
                                        return function (string $attribute, $value, \Closure $fail) {
                                            if (! TourLeaderResource::isValidIranianNationalCode($value)) {
                                                $fail('کد ملی وارد شده معتبر نیست.');
                                            }
                                        };
                                    })
                                    ->helperText('کد ملی باید دقیقاً ۱۰ رقم عددی و معتبر باشد.')
                                    ->extraInputAttributes(['dir' => 'ltr', 'placeholder' => 'مثال: 0012345678']),
                                TextInput::make('passport_code')->label('شماره پاسپورت'),
                                TextInput::make('branch_head_id')
                                    ->label('سرشاخه')
                                    ->numeric()
                                    ->nullable()
                                    ->helperText('در صورت نیاز، کد شعبه مربوطه را وارد کنید'),
                            static::makePasswordField(),
                                ToggleButtons::make('gender')
                                    ->inline()
                                    ->options(Passenger::gender)
                                    ->required(),
                                ToggleButtons::make('marital_status')
                                    ->inline()
                                    ->options([
                                        'single' => 'مجرد',
                                        'married' => 'متاهل',
                                    ]),
                            ]),
                            Grid::make(4)->schema([
                                TextInput::make('nationality'),

                                Select::make('religion_id')
                                    ->relationship('religion', 'name')
                                    ->searchable()
                                    ->label('دین'),
                                Select::make('mazhab_id')
                                    ->relationship('mazhab', 'name')
                                    ->searchable()
                                    ->label('مذهب'),
                                Select::make('education_id')
                                    ->relationship('education', 'name')
                                    ->searchable()
                                    ->label('مدرک تحصیلی'),

                            ]),
                            Textarea::make('biography')
                                ->label('بیوگرافی')
                                ->rows(5)
                                ->maxLength(2000)
                                ->columnSpanFull(),
                        ]),

                    Tabs\Tab::make('اطلاعات تماس و موقعیت')
                        ->icon('heroicon-m-phone')
                        ->schema([
                            Grid::make(2)->schema([
                                TextInput::make('mobile')->required(),
                                TextInput::make('landline')->label('شماره ثابت'),
                                TextInput::make('email')->email(),
                                TextInput::make('postal_code'),
                            ]),
                            Grid::make(2)->schema([
                                Select::make('province_id')
                                    ->relationship('province', 'name')
                                    ->searchable()->required(),
                                Select::make('city_id')
                                    ->relationship('city', 'name')
                                    ->searchable(),
                            ]),
                            TextInput::make('address')->required(),
                        ]),

                    Tabs\Tab::make('بانک و کیف پول')
                        ->icon('heroicon-m-credit-card')
                        ->schema([
                            Grid::make(2)
                                ->schema([
                                    TextInput::make('wallet_amount')
                                        ->label('موجودی کیف پول')
                                        ->numeric()
                                        ->default(0),

                                    Select::make('bank_type_id')
                                        ->label('بانک')
                                        ->relationship(
                                            name: 'bankType',
                                            titleAttribute: 'name',
                                            modifyQueryUsing: fn($query) => $query->active()
                                        )
                                        ->searchable()
                                        ->required(),
                                ]),
                            TextInput::make('card_number')
                                ->label('شماره کارت')
                                ->numeric()
                                ->minLength(16)
                                ->maxLength(16)
                                ->regex('/^\d{16}$/')
                                ->placeholder('مثلاً 6037991234567890')
                                ->helperText('شماره کارت باید ۱۶ رقم و فقط شامل اعداد باشد'),
                            TextInput::make('sheba_number')
                                ->label('شماره شبا')
                                ->required()
                                ->numeric()
                                ->rules([
                                    'required',
                                    'regex:/^[0-9]{24}$/',
                                ])
                                ->suffix('IR')
                                ->helperText('مثال: IR820540102680020817909002')
                                ->maxLength(24)
                                ->minLength(24)
                                ->extraInputAttributes([
                                    'dir' => 'ltr', // برای نمایش درست شماره شبا
                                    'placeholder' => 'IRxxxxxxxxxxxxxxxxxxxxxxxxxx'
                                ]),
                        ]),

                    Tabs\Tab::make('مدارک و تصاویر')
                        ->icon('heroicon-m-photo')
                        ->schema([
                            FileUpload::make('avatar')
                                ->label('تصویر پروفایل')
                                ->image()
                                ->avatar()
                                ->disk('public')
                                ->directory('passengers/avatars/tour-leader')
                                ->getUploadedFileNameForStorageUsing(
                                    fn($file, $livewire) =>
                                    uniqid() . '-' . time() . '.' . $file->getClientOriginalExtension()
                                ),

                            FileUpload::make('national_card_image')
                                ->label('کارت ملی')
                                ->image()
                                ->disk('public')
                                ->directory('passengers/national-cards')
                                ->getUploadedFileNameForStorageUsing(
                                    fn($file, $livewire) =>
                                    uniqid() . '-' . time() . '.' . $file->getClientOriginalExtension()
                                ),

                            FileUpload::make('birth_certificate_image')
                                ->label('شناسنامه')
                                ->image()
                                ->disk('public')
                                ->directory('passengers/birth-certificates')
                                ->getUploadedFileNameForStorageUsing(
                                    fn($file, $livewire) =>
                                    uniqid() . '-' . time() . '.' . $file->getClientOriginalExtension()
                                ),
                        ]),
                ])->columnSpanFull(),

            Hidden::make('type')->default(Passenger::TYPE_BOOMBAAN),
        ];
    }
}
