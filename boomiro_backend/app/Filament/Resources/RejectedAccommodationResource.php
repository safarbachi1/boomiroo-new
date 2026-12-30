<?php

namespace App\Filament\Resources;

use App\Enums\AccommodationEnums;
use App\Filament\Resources\RejectedAccommodationResource\Pages;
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

class RejectedAccommodationResource extends Resource
{
    protected static ?string $model = Accommodation::class;
    protected static ?string $navigationLabel = 'اقامتگاه‌های رد شده';
    protected static ?string $label = 'اقامتگاه رد شده';
    protected static ?int $sort = 3;
    protected static ?string $navigationGroup = 'مدیریت اقامتگاه ها';
    protected static ?string $pluralLabel = 'اقامتگاه‌های رد شده';
    protected static ?string $navigationIcon = 'heroicon-o-x-circle';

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
                // نمایش اقامتگاه‌های رد شده
                return $query->where('status_step', 'rejected');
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
                    ->color('danger')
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

                TextColumn::make('boombaan.full_name')
                    ->label('نام بومبان')
                    ->color('gray')
                    ->icon('heroicon-o-user'),

                TextColumn::make('status_step')
                    ->label('وضعیت')
                    ->formatStateUsing(function ($state) {
                        return $state === 'rejected' ? 'رد شده' : 'نامشخص';
                    })->badge()
                    ->color(fn($state) => $state === 'rejected' ? 'danger' : 'gray'),

                TextColumn::make('rejection_reason')
                    ->label('دلیل رد')
                    ->limit(50)
                    ->tooltip(function (TextColumn $column): ?string {
                        $state = $column->getState();
                        return strlen($state) > 50 ? $state : null;
                    }),

                TextColumn::make('type')
                    ->color('gray')
                    ->formatStateUsing(function ($state) {
                        $types = AccommodationEnums::TYPE;
                        return $types[$state] ?? 'نامشخص';
                    })
                    ->label('نوع اقامتگاه')
                    ->icon('heroicon-o-home'),

                TextColumn::make('rejected_at')
                    ->label('تاریخ رد')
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
                Tables\Actions\Action::make('reapprove')
                    ->label('تایید مجدد')
                    ->icon('heroicon-o-check-circle')
                    ->color('success')
                    ->requiresConfirmation()
                    ->modalHeading('تایید مجدد اقامتگاه')
                    ->modalDescription('آیا مطمئن هستید که می‌خواهید این اقامتگاه را مجدداً تایید کنید؟')
                    ->modalSubmitActionLabel('بله، تایید کن')
                    ->modalCancelActionLabel('انصراف')
                    ->action(function ($record) {
                        $record->update([
                            'status_step' => 'published',
                            'approved_at' => now(),
                            'approved_by' => auth()->id(),
                            'rejected_at' => null,
                            'rejected_by' => null,
                            'rejection_reason' => null,
                        ]);
                        
                        // ارسال نوتیفیکیشن به بومبان
                        \App\Models\Notification::create([
                            'user_id' => $record->boombaan_id,
                            'title' => 'تایید مجدد اقامتگاه',
                            'message' => "اقامتگاه '{$record->name}' شما مجدداً تایید شد و منتشر گردید.",
                            'type' => 'accommodation_approval',
                            'data' => [
                                'accommodation_id' => $record->id,
                                'action' => 'reapproved',
                            ],
                            'is_read' => false,
                        ]);
                        
                        \Filament\Notifications\Notification::make()
                            ->title('اقامتگاه تایید مجدد شد')
                            ->success()
                            ->send();
                    }),

                Tables\Actions\Action::make('view_details')
                    ->label('جزئیات')
                    ->icon('heroicon-o-eye')
                    ->color('info')
                    ->modalHeading('جزئیات اقامتگاه رد شده')
                    ->modalContent(function ($record) {
                        return view('filament.modals.rejected-accommodation-details', [
                            'accommodation' => $record
                        ]);
                    })
                    ->modalWidth('4xl'),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    // حذف bulk action برای اقامتگاه‌های رد شده
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListRejectedAccommodations::route('/'),
        ];
    }
}
