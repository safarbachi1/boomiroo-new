<?php

namespace App\Filament\Resources;

use App\Enums\AccommodationEnums;
use App\Filament\Resources\PublishedAccommodationResource\Pages;
use App\Models\Accommodation;
use App\Models\Location\City;
use App\Models\Location\Province;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;

class PublishedAccommodationResource extends Resource
{
    protected static ?string $model = Accommodation::class;
    protected static ?string $navigationLabel = 'اقامتگاه‌های تایید شده';
    protected static ?string $label = 'اقامتگاه تایید شده';
    protected static ?int $sort = 2;
    protected static ?string $navigationGroup = 'مدیریت اقامتگاه ها';
    protected static ?string $pluralLabel = 'اقامتگاه‌های تایید شده';
    protected static ?string $navigationIcon = 'heroicon-o-check-circle';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                // فرم ساده برای نمایش اطلاعات
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(function (Builder $query) {
                // نمایش اقامتگاه‌های تایید شده
                return $query->where('status_step', 'published');
            })
            ->columns([
                ImageColumn::make('static_image')
                    ->label('')
                    ->alignCenter()
                    ->height('30px')
                    ->width('30px')
                    ->extraImgAttributes(['class' => 'rounded-full'])
                    ->defaultImageUrl(asset('storage/images/house.gif')),

                ImageColumn::make('main_images')
                    ->circular()
                    ->stacked()
                    ->size(40)
                    ->label('تصویر اصلی'),

                TextColumn::make('name')
                    ->label('نام')
                    ->badge()
                    ->color('success')
                    ->searchable(),

                TextColumn::make('location')
                    ->label('موقعیت')
                    ->icon('heroicon-o-map-pin')
                    ->color('gray')
                    ->getStateUsing(function ($record) {
                        $province = $record->province->name ?? null;
                        $city = $record->city->name ?? null;
                        $village = $record->village->name ?? null;

                        $parts = [];
                        if ($province) $parts[] = $province;
                        if ($city) $parts[] = $city;
                        if ($village) $parts[] = $village;

                        return count($parts) ? implode(' - ', $parts) : '';
                    }),

                TextColumn::make('price')
                    ->label('قیمت')
                    ->size('lg')
                    ->getStateUsing(function ($record) {
                        if ($record->type === 'ecolodge') {
                            $room = $record->rooms->first();
                            if ($room && $room->pricingCalendars->isNotEmpty()) {
                                return $room->pricingCalendars->first()->weekday_price;
                            }
                        } else {
                            if ($record->pricingCalendars->isNotEmpty()) {
                                return $record->pricingCalendars->first()->weekday_price;
                            }
                        }

                        return null;
                    })
                    ->formatStateUsing(fn($state) => $state ? number_format($state) . ' تومان' : '—')
                    ->html(),

                TextColumn::make('boombaan.full_name')
                    ->label('نام بومبان')
                    ->color('gray')
                    ->icon('heroicon-o-user'),

                TextColumn::make('status_step')
                    ->label('وضعیت')
                    ->formatStateUsing(function ($state) {
                        return $state === 'published' ? 'تایید شده' : 'نامشخص';
                    })->badge()
                    ->color(fn($state) => $state === 'published' ? 'success' : 'gray'),

                TextColumn::make('type')
                    ->color('gray')
                    ->formatStateUsing(function ($state) {
                        $types = AccommodationEnums::TYPE;
                        return $types[$state] ?? 'نامشخص';
                    })
                    ->label('نوع اقامتگاه')
                    ->icon('heroicon-o-home'),

                TextColumn::make('rate')
                    ->label('امتیاز')
                    ->getStateUsing(fn($record) => round($record->comments_avg_rate, 2) ?: '0.0' . '/10')
                    ->icon('heroicon-o-star')
                    ->color('success'),

                TextColumn::make('approved_at')
                    ->label('تاریخ تایید')
                    ->dateTime('Y-m-d H:i')
                    ->sortable(),

                TextColumn::make('created_at')
                    ->label('تاریخ ثبت')
                    ->sortable(),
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

                SelectFilter::make('type')
                    ->label('نوع اقامتگاه')
                    ->options(AccommodationEnums::TYPE)
                    ->searchable(),

                SelectFilter::make('boombaan_id')
                    ->label('بومبان')
                    ->relationship('boombaan', 'full_name')
                    ->searchable()
                    ->preload(),
            ])
            ->actions([
                Tables\Actions\Action::make('view_public_page')
                    ->label('مشاهده در سایت')
                    ->icon('heroicon-s-arrow-top-right-on-square')
                    ->color('#159d9b')
                    ->url(fn($record) => 'http://safarro.ir/accommodations/' . $record->id, shouldOpenInNewTab: true)
                    ->tooltip('مشاهده این اقامتگاه در سایت'),

                Tables\Actions\Action::make('view_reservations')
                    ->label('رزروها')
                    ->button()
                    ->icon('heroicon-o-calendar-days')
                    ->tooltip('مشاهده و ایجاد رزرو برای این اقامتگاه')
                    ->url(fn($record) => route('filament.admin.resources.accommodation-reservations.reservations', ['record' => $record]))
                    ->extraAttributes([
                        'style' => '
                         background-color: #faa72a;
                         color: white;
                         font-size:12px;
                        padding: 8px 8px;
                        ',
                    ]),

                Tables\Actions\Action::make('show_reviews')
                    ->label('نظرات')
                    ->color('warning')
                    ->icon('heroicon-o-chat-bubble-bottom-center-text')
                    ->url(fn($record) => route('filament.admin.resources.reviews.index', [
                        'tableFilters[reviewable_id][value][type]' => \App\Models\Accommodation::class,
                        'tableFilters[reviewable_id][value][id]' => $record->id,
                    ]))
                    ->openUrlInNewTab(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    // حذف bulk action برای اقامتگاه‌های تایید شده
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListPublishedAccommodations::route('/'),
        ];
    }
}
