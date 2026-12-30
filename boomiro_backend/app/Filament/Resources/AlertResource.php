<?php

namespace App\Filament\Resources;

use App\Enums\AlertCategory;
use App\Filament\Resources\AlertResource\Pages;
use App\Filament\Resources\AlertResource\RelationManagers;
use App\Models\Alert;
use App\Models\Passenger;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class AlertResource extends Resource
{
    protected static ?string $model = Alert::class;

    protected static ?string $navigationIcon = 'heroicon-o-bell';
    
    protected static ?string $navigationLabel = 'اعلانات';
    
    protected static ?string $modelLabel = 'اعلان';
    
    protected static ?string $pluralModelLabel = 'اعلانات';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\TextInput::make('title')
                    ->label('عنوان')
                    ->required()
                    ->maxLength(255),
                    
                Forms\Components\Textarea::make('message')
                    ->label('پیام')
                    ->required()
                    ->rows(3),
                    
                Forms\Components\Select::make('category')
                    ->label('دسته‌بندی')
                    ->options(collect(AlertCategory::cases())->mapWithKeys(fn($case) => [$case->value => $case->getLabel()]))
                    ->required(),
                    
                Forms\Components\Select::make('type')
                    ->label('نوع')
                    ->options(Alert::TYPES)
                    ->default(Alert::TYPE_INFO)
                    ->required(),
                    
                Forms\Components\Select::make('priority')
                    ->label('اولویت')
                    ->options(Alert::PRIORITIES)
                    ->default(Alert::PRIORITY_MEDIUM)
                    ->required(),
                    
                Forms\Components\Select::make('passenger_id')
                    ->label('مسافر')
                    ->relationship('passenger', 'name')
                    ->searchable()
                    ->preload()
                    ->required(),
                    
                Forms\Components\DateTimePicker::make('expires_at')
                    ->label('تاریخ انقضا')
                    ->nullable(),
                    
                Forms\Components\KeyValue::make('metadata')
                    ->label('اطلاعات اضافی')
                    ->nullable(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('passenger.name')
                    ->label('مسافر')
                    ->searchable()
                    ->sortable(),
                    
                Tables\Columns\TextColumn::make('title')
                    ->label('عنوان')
                    ->searchable()
                    ->limit(50),
                    
                Tables\Columns\TextColumn::make('message')
                    ->label('پیام')
                    ->limit(30)
                    ->tooltip(function (Tables\Columns\TextColumn $column): ?string {
                        $state = $column->getState();
                        return strlen($state) > 30 ? $state : null;
                    }),
                    
                Tables\Columns\BadgeColumn::make('category')
                    ->label('دسته‌بندی')
                    ->formatStateUsing(fn (string $state): string => AlertCategory::from($state)->getLabel())
                    ->colors([
                        'danger' => fn ($state) => AlertCategory::from($state)->getColor() === 'red',
                        'warning' => fn ($state) => AlertCategory::from($state)->getColor() === 'yellow',
                        'success' => fn ($state) => AlertCategory::from($state)->getColor() === 'green',
                        'info' => fn ($state) => AlertCategory::from($state)->getColor() === 'blue',
                    ]),
                    
                Tables\Columns\BadgeColumn::make('type')
                    ->label('نوع')
                    ->formatStateUsing(fn (string $state): string => Alert::TYPES[$state] ?? $state)
                    ->colors([
                        'success' => Alert::TYPE_SUCCESS,
                        'warning' => Alert::TYPE_WARNING,
                        'danger' => Alert::TYPE_ERROR,
                        'info' => Alert::TYPE_INFO,
                    ]),
                    
                Tables\Columns\BadgeColumn::make('priority')
                    ->label('اولویت')
                    ->formatStateUsing(fn (string $state): string => Alert::PRIORITIES[$state] ?? $state)
                    ->colors([
                        'success' => Alert::PRIORITY_LOW,
                        'warning' => Alert::PRIORITY_MEDIUM,
                        'danger' => Alert::PRIORITY_HIGH,
                        'danger' => Alert::PRIORITY_URGENT,
                    ]),
                    
                Tables\Columns\IconColumn::make('is_read')
                    ->label('خوانده شده')
                    ->boolean()
                    ->trueIcon('heroicon-o-check-circle')
                    ->falseIcon('heroicon-o-x-circle')
                    ->trueColor('success')
                    ->falseColor('danger'),
                    
                Tables\Columns\TextColumn::make('read_at')
                    ->label('تاریخ خواندن')
                    ->jalaliDateTime('Y-m-d H:i')
                    ->sortable(),
                    
                Tables\Columns\TextColumn::make('expires_at')
                    ->label('تاریخ انقضا')
                    ->jalaliDateTime('Y-m-d H:i')
                    ->sortable(),
                    
                Tables\Columns\TextColumn::make('created_at')
                    ->label('تاریخ ایجاد')
                    ->jalaliDateTime()
                    ->sortable(),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('category')
                    ->label('دسته‌بندی')
                    ->options(collect(AlertCategory::cases())->mapWithKeys(fn($case) => [$case->value => $case->getLabel()])),
                    
                Tables\Filters\SelectFilter::make('type')
                    ->label('نوع')
                    ->options(Alert::TYPES),
                    
                Tables\Filters\SelectFilter::make('priority')
                    ->label('اولویت')
                    ->options(Alert::PRIORITIES),
                    
                Tables\Filters\TernaryFilter::make('is_read')
                    ->label('وضعیت خواندن')
                    ->placeholder('همه')
                    ->trueLabel('خوانده شده')
                    ->falseLabel('خوانده نشده'),
                    
                Tables\Filters\Filter::make('expired')
                    ->label('منقضی شده')
                    ->query(fn (Builder $query): Builder => $query->where('expires_at', '<=', now())),
            ])
            ->actions([
                Tables\Actions\Action::make('mark_as_read')
                    ->label('علامت‌گذاری به عنوان خوانده شده')
                    ->icon('heroicon-o-check-circle')
                    ->color('success')
                    ->visible(fn (Alert $record): bool => !$record->is_read)
                    ->action(fn (Alert $record) => $record->markAsRead()),
                    
                Tables\Actions\Action::make('mark_as_unread')
                    ->label('علامت‌گذاری به عنوان خوانده نشده')
                    ->icon('heroicon-o-x-circle')
                    ->color('warning')
                    ->visible(fn (Alert $record): bool => $record->is_read)
                    ->action(fn (Alert $record) => $record->markAsUnread()),
                    
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\BulkAction::make('mark_as_read')
                        ->label('علامت‌گذاری به عنوان خوانده شده')
                        ->icon('heroicon-o-check-circle')
                        ->color('success')
                        ->action(fn ($records) => $records->each->markAsRead()),
                        
                    Tables\Actions\BulkAction::make('mark_as_unread')
                        ->label('علامت‌گذاری به عنوان خوانده نشده')
                        ->icon('heroicon-o-x-circle')
                        ->color('warning')
                        ->action(fn ($records) => $records->each->markAsUnread()),
                        
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ])
            ->defaultSort('created_at', 'desc');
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
            'index' => Pages\ListAlerts::route('/'),
            'create' => Pages\CreateAlert::route('/create'),
            'edit' => Pages\EditAlert::route('/{record}/edit'),
        ];
    }
}
