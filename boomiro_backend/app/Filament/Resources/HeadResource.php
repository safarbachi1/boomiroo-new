<?php

namespace App\Filament\Resources;

use App\Filament\Resources\HeadResource\Pages;
use App\Filament\Resources\HeadResource\RelationManagers;
use App\Models\Head;
use App\Models\User;
use Filament\Forms;
use App\Filament\Resources\UserResource\RelationManagers\OrganizationUsersRelationManager;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class HeadResource extends Resource
{
    protected static ?string $model = User::class;

    protected static ?string $navigationIcon = 'heroicon-o-user-group';
    protected static ?int $sort = 1;
    protected static ?string $label = 'سرشاخه';
    protected static ?string $pluralLabel = 'سرشاخه‌ها';

    public static function form(Form $form): Form
    {
        return UserResource::form($form);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('name')->searchable(),
                Tables\Columns\TextColumn::make('email')->searchable(),
                Tables\Columns\TextColumn::make('mobile')->searchable(),
                Tables\Columns\TextColumn::make('role')->label(__('سطح دسترسی'))->sortable()->badge(),
                Tables\Columns\TextColumn::make('roles.name')->listWithLineBreaks()->limitList()->expandableLimitedList()->sortable()->badge()->toggleable(),
                Tables\Columns\TextColumn::make('roles.permissions.name')->listWithLineBreaks()->limitList()->expandableLimitedList()->sortable()->color('warning')->badge()->color('warning')->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\TextColumn::make('ip')->searchable()->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\TextColumn::make('last_login')->sortable()->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\CheckboxColumn::make('status')->disabled(fn($record) => $record->id == auth()->id()),
                Tables\Columns\TextColumn::make('created_at')->sortable()->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\TextColumn::make('updated_at')->sortable()->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                //
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\Action::make('profile')
                    ->label('مشاهده پروفایل')
                    ->icon('heroicon-o-user-circle')
                    ->url(fn(User $record) => static::getUrl('profile', ['record' => $record])) // استفاده از route داخلی
                    ->openUrlInNewTab(false),
            ])
            ->modifyQueryUsing(fn ($query) => 
                $query->role('head') // فیلتر فقط سرشاخه‌ها
            )
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            OrganizationUsersRelationManager::class,
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListHeads::route('/'),
            'create' => Pages\CreateHead::route('/create'),
            'edit' => Pages\EditHead::route('/{record}/edit'),
            'profile' => Pages\ViewHeadProfile::route('/{record}/profile'), // اضافه کردن route پروفایل

        ];
    }
}
