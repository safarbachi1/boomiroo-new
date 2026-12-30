<?php

namespace App\Filament\Resources;

use App\Filament\Resources\GiftCodeUsageResource\Pages;
use App\Models\GiftCodeUsage;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\BadgeColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\Filter;
use Filament\Forms\Components\DatePicker;
use Illuminate\Database\Eloquent\Builder;

class GiftCodeUsageResource extends Resource
{
    protected static ?string $model = GiftCodeUsage::class;

    protected static ?string $navigationIcon = 'heroicon-o-credit-card';

    protected static ?string $navigationLabel = 'استفاده از کدهای هدیه';

    protected static ?string $modelLabel = 'استفاده کد هدیه';

    protected static ?string $pluralModelLabel = 'استفاده از کدهای هدیه';

    protected static ?string $navigationGroup = 'مدیریت مالی';

    protected static ?int $navigationSort = 4;

    protected static ?string $recordTitleAttribute = 'gift_code';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                // فرم فقط برای نمایش - قابل ویرایش نیست
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('giftCode.code')
                    ->label('کد هدیه')
                    ->searchable()
                    ->sortable()
                    ->copyable()
                    ->weight('bold'),

                TextColumn::make('passenger.full_name')
                    ->label('کاربر')
                    ->searchable()
                    ->sortable()
                    ->limit(30),

                TextColumn::make('passenger.mobile')
                    ->label('موبایل')
                    ->searchable()
                    ->sortable()
                    ->copyable(),

                BadgeColumn::make('passenger.type')
                    ->label('نوع کاربر')
                    ->formatStateUsing(fn ($state) => match($state) {
                        1 => 'مسافر',
                        2 => 'بومبان', 
                        3 => 'تور لیدر',
                        default => 'نامشخص'
                    })
                    ->colors([
                        'primary' => 1,
                        'success' => 2,
                        'warning' => 3,
                    ]),

                TextColumn::make('amount')
                    ->label('مبلغ')
                    ->formatStateUsing(fn ($state) => number_format($state) . ' ریال')
                    ->sortable()
                    ->color('success')
                    ->weight('bold'),

                TextColumn::make('giftCode.description')
                    ->label('توضیحات کد')
                    ->limit(50)
                    ->tooltip(function (TextColumn $column): ?string {
                        $state = $column->getState();
                        return strlen($state) > 50 ? $state : null;
                    }),

                TextColumn::make('used_at')
                    ->label('زمان استفاده')
                    ->dateTime('Y/m/d H:i')
                    ->sortable()
                    ->color('info'),

                TextColumn::make('used_at_persian')
                    ->label('زمان استفاده (شمسی)')
                    ->getStateUsing(fn ($record) => verta($record->used_at)->format('Y/m/d H:i'))
                    ->sortable(),

                TextColumn::make('created_at')
                    ->label('تاریخ ثبت')
                    ->dateTime('Y/m/d H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('passenger_type')
                    ->label('نوع کاربر')
                    ->relationship('passenger', 'type')
                    ->options([
                        1 => 'مسافر',
                        2 => 'بومبان',
                        3 => 'تور لیدر',
                    ]),

                Filter::make('used_at')
                    ->form([
                        DatePicker::make('used_from')
                            ->label('از تاریخ'),
                        DatePicker::make('used_until')
                            ->label('تا تاریخ'),
                    ])
                    ->query(function (Builder $query, array $data): Builder {
                        return $query
                            ->when(
                                $data['used_from'],
                                fn (Builder $query, $date): Builder => $query->whereDate('used_at', '>=', $date),
                            )
                            ->when(
                                $data['used_until'],
                                fn (Builder $query, $date): Builder => $query->whereDate('used_at', '<=', $date),
                            );
                    }),

                SelectFilter::make('gift_code')
                    ->label('کد هدیه')
                    ->relationship('giftCode', 'code')
                    ->searchable()
                    ->preload(),
            ])
            ->actions([
                // فقط نمایش - قابل ویرایش نیست
            ])
            ->bulkActions([
                // بدون عملیات bulk
            ])
            ->defaultSort('used_at', 'desc');
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListGiftCodeUsages::route('/'),
        ];
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()
            ->with(['giftCode', 'passenger']);
    }

    public static function canCreate(): bool
    {
        return false; // استفاده‌ها فقط از طریق API ایجاد می‌شوند
    }

    public static function canEdit($record): bool
    {
        return false; // استفاده‌ها قابل ویرایش نیستند
    }

    public static function canDelete($record): bool
    {
        return false; // استفاده‌ها قابل حذف نیستند
    }
}
