<?php

namespace App\Filament\Resources;

use App\Filament\Resources\GiftCodeResource\Pages;
use App\Models\GiftCode;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\Section;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\BooleanColumn;
use Filament\Tables\Columns\BadgeColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Actions\Action;
use Filament\Tables\Actions\BulkAction;
use Illuminate\Database\Eloquent\Builder;
use App\Filament\Resources\GiftCodeResource\RelationManagers;

class GiftCodeResource extends Resource
{
    protected static ?string $model = GiftCode::class;

    protected static ?string $navigationIcon = 'heroicon-o-gift';

    protected static ?string $navigationLabel = 'کدهای هدیه';

    protected static ?string $modelLabel = 'کد هدیه';

    protected static ?string $pluralModelLabel = 'کدهای هدیه';

    protected static ?string $navigationGroup = 'مدیریت مالی';

    protected static ?int $navigationSort = 3;

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Section::make('اطلاعات اصلی')
                    ->schema([
                        TextInput::make('code')
                            ->label('کد هدیه')
                            ->required()
                            ->unique(ignoreRecord: true)
                            ->maxLength(20)
                            ->placeholder('مثال: GIFT2024')
                            ->helperText('کد هدیه باید منحصر به فرد باشد'),

                        TextInput::make('amount')
                            ->label('مبلغ (تومان)')
                            ->required()
                            ->numeric()
                            ->minValue(1000)
                            ->placeholder('50000')
                            ->helperText('مبلغ هدیه به تومان'),

                        Textarea::make('description')
                            ->label('توضیحات')
                            ->maxLength(500)
                            ->rows(3)
                            ->placeholder('توضیحات کد هدیه...'),
                    ])
                    ->columns(2),

                Section::make('محدودیت‌ها')
                    ->schema([
                        DateTimePicker::make('expires_at')
                            ->label('تاریخ انقضا')
                            ->nullable()
                            ->jalali()
                            ->helperText('در صورت خالی بودن، کد منقضی نمی‌شود'),

                        TextInput::make('max_uses')
                            ->label('حداکثر تعداد استفاده')
                            ->numeric()
                            ->minValue(1)
                            ->nullable()
                            ->helperText('در صورت خالی بودن، تعداد استفاده نامحدود است'),

                        Select::make('user_type_restriction')
                            ->label('محدودیت نوع کاربر')
                            ->options(GiftCode::USER_TYPE_RESTRICTIONS)
                            ->default('all')
                            ->required(),

                        TextInput::make('min_wallet_amount')
                            ->label('حداقل موجودی کیف پول (تومان)')
                            ->numeric()
                            ->minValue(0)
                            ->nullable()
                            ->helperText('کاربر باید حداقل این مقدار در کیف پول داشته باشد'),

                        TextInput::make('max_wallet_amount')
                            ->label('حداکثر موجودی کیف پول (تومان)')
                            ->numeric()
                            ->minValue(0)
                            ->nullable()
                            ->helperText('کاربر نباید بیش از این مقدار در کیف پول داشته باشد'),
                    ])
                    ->columns(2),

                Section::make('وضعیت')
                    ->schema([
                        Toggle::make('is_active')
                            ->label('فعال')
                            ->default(true)
                            ->helperText('کد هدیه فعال/غیرفعال'),
                    ])
                    ->columns(2),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('code')
                    ->label('کد هدیه')
                    ->searchable()
                    ->sortable()
                    ->copyable()
                    ->weight('bold'),

                TextColumn::make('amount')
                    ->label('مبلغ')
                    ->formatStateUsing(fn ($state) => number_format($state) . ' تومان')
                    ->sortable()
                    ->color('success'),

                TextColumn::make('description')
                    ->label('توضیحات')
                    ->limit(50)
                    ->tooltip(function (TextColumn $column): ?string {
                        $state = $column->getState();
                        return strlen($state) > 50 ? $state : null;
                    }),

                BadgeColumn::make('user_type_restriction')
                    ->label('نوع کاربر')
                    ->formatStateUsing(fn ($state) => GiftCode::USER_TYPE_RESTRICTIONS[$state] ?? $state)
                    ->colors([
                        'primary' => 'all',
                        'success' => 'traveler',
                        'warning' => 'boombaan',
                        'info' => 'tour_leader',
                    ]),

                TextColumn::make('used_count')
                    ->label('استفاده شده')
                    ->sortable()
                    ->alignCenter(),

                TextColumn::make('max_uses')
                    ->label('حداکثر استفاده')
                    ->formatStateUsing(fn ($state) => $state ?: 'نامحدود')
                    ->sortable()
                    ->alignCenter(),

                TextColumn::make('remaining_uses')
                    ->label('باقی‌مانده')
                    ->formatStateUsing(fn ($record) => $record->remaining_uses ?: 'نامحدود')
                    ->alignCenter()
                    ->color(fn ($record) => $record->remaining_uses === 0 ? 'danger' : 'success'),

                TextColumn::make('expires_at')
                    ->label('انقضا')
                    ->jalaliDateTime()
                    ->sortable()
                    ->color(fn ($record) => $record->expires_at && $record->expires_at->isPast() ? 'danger' : 'success'),

                BooleanColumn::make('is_active')
                    ->label('فعال')
                    ->sortable(),

                TextColumn::make('status')
                    ->label('وضعیت')
                    ->badge()
                    ->color(fn ($record) => match($record->status) {
                        'فعال' => 'success',
                        'غیرفعال' => 'danger',
                        'منقضی شده' => 'warning',
                        'تمام شده' => 'danger',
                        default => 'gray'
                    }),
                TextColumn::make('created_by')
                    ->label('ایجادکننده')
                    ->formatStateUsing(fn ($state) => $state ? \App\Models\User::find($state)?->name : 'نامشخص')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('created_at')
                    ->label('تاریخ ایجاد')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('user_type_restriction')
                    ->label('نوع کاربر')
                    ->options(GiftCode::USER_TYPE_RESTRICTIONS),

                TernaryFilter::make('is_active')
                    ->label('فعال'),

                SelectFilter::make('status')
                    ->label('وضعیت')
                    ->options([
                        'فعال' => 'فعال',
                        'غیرفعال' => 'غیرفعال',
                        'منقضی شده' => 'منقضی شده',
                        'تمام شده' => 'تمام شده',
                    ]),
            ])
            ->actions([
                Action::make('generate_code')
                    ->label('تولید کد جدید')
                    ->icon('heroicon-o-sparkles')
                    ->color('success')
                    ->action(function (GiftCode $record) {
                        $record->update([
                            'code' => GiftCode::generateUniqueCode()
                        ]);
                    })
                    ->requiresConfirmation()
                    ->visible(fn (GiftCode $record) => $record->is_active),

                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                    
                    BulkAction::make('activate')
                        ->label('فعال کردن')
                        ->icon('heroicon-o-check-circle')
                        ->color('success')
                        ->action(fn ($records) => $records->each->update(['is_active' => true]))
                        ->requiresConfirmation(),

                    BulkAction::make('deactivate')
                        ->label('غیرفعال کردن')
                        ->icon('heroicon-o-x-circle')
                        ->color('danger')
                        ->action(fn ($records) => $records->each->update(['is_active' => false]))
                        ->requiresConfirmation(),
                ]),
            ])
            ->defaultSort('created_at', 'desc');
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListGiftCodes::route('/'),
            'create' => Pages\CreateGiftCode::route('/create'),
            'edit' => Pages\EditGiftCode::route('/{record}/edit'),
        ];
    }

    public static function getRelations(): array
    {
        return [
            RelationManagers\UsagesRelationManager::class,
        ];
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()
            ->withCount('usages');
    }
}
