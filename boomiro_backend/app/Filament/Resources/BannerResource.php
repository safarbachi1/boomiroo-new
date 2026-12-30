<?php

namespace App\Filament\Resources;

use App\Filament\Resources\BannerResource\Pages;
use App\Filament\Resources\BannerResource\RelationManagers;
use App\Models\Banner;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class BannerResource extends Resource
{
    protected static ?string $model = Banner::class;

    protected static ?string $navigationIcon = 'heroicon-o-rectangle-stack';
    protected static ?string $pluralLabel = 'بنرها';
    protected static ?string $label = 'بنر';
    protected static ?string $navigationGroup = 'محتوا';
    protected static ?string $navigationLabel = 'بنرها';
    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\TextInput::make('title'),
                Forms\Components\Textarea::make('description'),

                Forms\Components\FileUpload::make('image_desktop')->image()->label('تصویر دسکتاپ')->required(),
                Forms\Components\FileUpload::make('image_mobile')->image()->label('تصویر موبایل'),

                Forms\Components\ToggleButtons::make('type')
                    ->reactive()
                    ->inline()
                    ->options([
                        'accommodation' => 'اقامتگاه',
                        'tour' => 'تور',
                        'boomigram' => 'بومیگرام',
                        "home" =>'صفحه اصلی',
                        'about'=>'درباره ما',
                        'registration'=>'ثبت نام'

                    ]),

                Forms\Components\Select::make('position')
                    ->label('محل نمایش')
                    ->live()
                    ->options([
                        'homepage' => 'صفحه اصلی',
                        'listing_top' => 'بالای لیست',
                        'landing' => 'لندینگ',
                        'advertisements' => 'آگهی تبلیغاتی',
                    ]),
                    
                Forms\Components\TextInput::make('link')
                    ->label('لینک هدایت')
                    ->url()
                    ->placeholder('https://example.com')
                    ->visible(fn(callable $get) => $get('position') === 'advertisements')
                    ->required(fn(callable $get) => $get('position') === 'advertisements'),
                    
                Forms\Components\Toggle::make('is_active')->label('وضعیت')->default(true),
                Forms\Components\Select::make('trip_type')
                    ->label('نوع تور')
                    ->options([
                        'domestic' => 'داخلی',
                        'international' => 'خارجی',
                    ])
                    ->visible(fn(callable $get) => $get('type') === 'tour')
                    ->required(fn(callable $get) => $get('type') === 'tour'),
                Forms\Components\Repeater::make('targets')
                    ->label('مقاصد بنر')
                    ->relationship('targets')
                    ->schema([
                        Forms\Components\Select::make('targetable_type')
                            ->label('نوع مقصد')
                            ->options([
                                'App\Models\Location\Province' => 'استان',
                                'App\Models\Location\City' => 'شهرستان',
                            ])
                            ->reactive()
                            ->required(),

                        Forms\Components\Select::make('targetable_id')
                            ->label('مقدار')
                            ->required()
                            ->options(function (callable $get) {
                                $model = $get('targetable_type');
                                if (! class_exists($model)) return [];
                                return $model::pluck('name', 'id')->toArray();
                            })
                            ->searchable(),
                    ])
                    ->columns(2)
                    ->label('اتصال بنر به مکان‌ها یا مقصد‌ها')
                    ->default([])
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                \Filament\Tables\Columns\Layout\Stack::make([
                    TextColumn::make('type')
                        ->badge()
                        ->color('primary')
                        ->formatStateUsing(fn($state) => match ($state) {
                            'accommodation' => 'اقامتگاه',
                            'tour' => 'تور',
                            'about'=>'درباره ما',
                            'boomigram' => 'بومیگرام',
                            default => 'نامشخص',
                        }),

                    \Filament\Tables\Columns\Layout\Stack::make([
                        ImageColumn::make('image_desktop')
                            ->label('عکس')
                            ->disk('public')
                            ->alignCenter()
                            ->height('100px')
                            ->width('250px'),
                    ])->alignCenter(),
                    \Filament\Tables\Columns\Layout\Stack::make([
                        TextColumn::make('title')
                            ->label('عنوان')
                            ->searchable()
                            ->alignCenter()
                            ->color('primary')
                            ->sortable(),
                        TextColumn::make('created_at')
                            ->label('تاریخ ایجاد')
                            ->icon('heroicon-o-calendar')
                            ->color('gray')
                    ]),
                ])
            ])
            ->contentGrid([
                'md' => 2,
                'xl' => 3,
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
            'index' => Pages\ListBanners::route('/'),
            'create' => Pages\CreateBanner::route('/create'),
            'edit' => Pages\EditBanner::route('/{record}/edit'),
        ];
    }
}
