<?php

namespace App\Filament\Resources;

use App\Filament\Resources\NotificationResource\Pages;
use App\Filament\Resources\NotificationResource\RelationManagers;
use App\Enums\AnnouncementSource;
use App\Models\Notification;
use Filament\Forms;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class NotificationResource extends Resource
{
    protected static ?string $model = Notification::class;
    protected static ?string $pluralLabel = 'اعلامیه‌ها';
    protected static ?string $label = 'اعلامیه';
    protected static ?string $navigationGroup='محتوا';
    protected static ?string $navigationLabel = 'اعلامیه‌ها';
    protected static ?string $navigationIcon = 'heroicon-s-information-circle';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                TextInput::make('title')->label('عنوان')->required(),
                Textarea::make('message')->label('متن اعلان')->rows(3),
                Toggle::make('is_active')->label('وضعیت')->required()->default(true),
                TextInput::make('order')->label('ترتیب')->required()->default(0),

            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->reorderable('order')
            ->defaultSort('order')
            ->columns([
                TextColumn::make('title')
                    ->label('📝 عنوان')
                    ->limit(50)
                    ->sortable()
                    ->searchable(),
                TextColumn::make('source')
                    ->label('منبع')
                    ->badge()
                    ->formatStateUsing(fn (?string $state): string => match ($state) {
                        AnnouncementSource::Accommodation->value => 'خودکار (اقامتگاه)',
                        AnnouncementSource::Tour->value => 'خودکار (تور)',
                        default => 'دستی',
                    }),
                TextColumn::make('message')->label('متن')->limit(40)->toggleable(),
                TextColumn::make('order')->label('ترتیب')->sortable(),
                ToggleColumn::make('is_active')->label('وضعیت'),
            ])
            ->filters([
                //
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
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
            'index' => Pages\ListNotifications::route('/'),

        ];
    }
}
