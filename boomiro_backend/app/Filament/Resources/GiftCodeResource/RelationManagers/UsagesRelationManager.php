<?php

namespace App\Filament\Resources\GiftCodeResource\RelationManagers;

use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\BadgeColumn;
use Filament\Tables\Filters\SelectFilter;
use Illuminate\Database\Eloquent\Builder;

class UsagesRelationManager extends RelationManager
{
    protected static string $relationship = 'usages';

    protected static ?string $title = 'استفاده‌ها';

    protected static ?string $modelLabel = 'استفاده';

    protected static ?string $pluralModelLabel = 'استفاده‌ها';

    public function form(Form $form): Form
    {
        return $form
            ->schema([
                // فقط نمایش - قابل ویرایش نیست
            ]);
    }

    public function table(Table $table): Table
    {
        return $table
            ->columns([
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

                TextColumn::make('used_at')
                    ->label('زمان استفاده')
                    ->dateTime('Y/m/d H:i')
                    ->sortable()
                    ->color('info'),

                TextColumn::make('used_at_persian')
                    ->label('زمان استفاده (شمسی)')
                    ->getStateUsing(fn ($record) => verta($record->used_at)->format('Y/m/d H:i'))
                    ->sortable(),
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
            ])
            ->headerActions([
                // بدون عملیات ایجاد
            ])
            ->actions([
                // فقط نمایش - قابل ویرایش نیست
            ])
            ->bulkActions([
                // بدون عملیات bulk
            ])
            ->defaultSort('used_at', 'desc')
            ->emptyStateHeading('هیچ استفاده‌ای ثبت نشده')
            ->emptyStateDescription('هنوز هیچ کاربری از این کد هدیه استفاده نکرده است.');
    }
}
