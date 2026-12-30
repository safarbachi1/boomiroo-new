<?php

namespace App\Filament\Resources;

use Carbon\Carbon;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Actions\EditAction;
use Filament\Tables\Actions\DeleteBulkAction;
use App\Filament\Resources\ActivityLogResource\Pages\ListActivityLogs;
use App\Filament\Resources\ActivityLogResource\Pages\CreateActivityLog;
use App\Filament\Resources\ActivityLogResource\Pages\EditActivityLog;
use App\Filament\Resources\ActivityLogResource\Pages;
use App\Filament\Resources\ActivityLogResource\RelationManagers;
use App\Http\Services\StringService;
use App\Models\Logging\ActivityLog;
use Ariaieboy\Jalali\Jalali;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Actions\BulkActionGroup;
use Filament\Tables\Actions\DeleteBulkAction as ActionsDeleteBulkAction;
use Filament\Tables\Filters\Filter;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;
use Morilog\Jalali\Jalalian;

use function App\Support\getUsersList;

class ActivityLogResource extends Resource
{
    protected static ?string $model = ActivityLog::class;

    // protected static ?string $navigationIcon = 'heroicon-m-exclamation-circle';

    public static function getGloballySearchableAttributes(): array
    {
        return ['log_name', 'event'];
    }


    public static function getNavigationGroup(): string
    {
        return __('Users management');
    }


    public static function getNavigationLabel(): string
    {
        return __('Activities');
    }

    public static function getLabel(): string
    {
        return __('Activities');
    }

    public static function getPluralLabel(): string
    {
        return __('Activities');
    }

    public static function canEdit($record): bool
    {
        return false;
    }

    public static function canDelete($record): bool
    {
        return false;
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getEloquentQuery(): Builder
    {
        $query = parent::getEloquentQuery()->orderBy('created_at', 'desc');

        return $query;
    }

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                TextInput::make('log_name')
                    ->maxLength(255),
                Textarea::make('description')
                    ->required()
                    ->columnSpanFull(),
                TextInput::make('subject_type')
                    ->maxLength(255),
                TextInput::make('event')
                    ->maxLength(255),
                TextInput::make('subject_id')
                    ->numeric(),
                TextInput::make('causer_type')
                    ->maxLength(255),
                TextInput::make('causer_id')
                    ->numeric(),
                Textarea::make('properties')
                    ->columnSpanFull(),
                TextInput::make('batch_uuid')
                    ->maxLength(36),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('log_name')
                    ->label(__('Log Name'))
                    ->searchable(),
                TextColumn::make('subject_type')
                    ->label(__('Section'))
                    ->formatStateUsing(function ($state) {
                        $exploded_array = explode('\\', $state);
                        return __(str()->plural(StringService::pascalCaseToSpaces($exploded_array[count($exploded_array) - 1])));
                    })
                    ->searchable(),
                TextColumn::make('subject_id')
                    ->label(__('Subject Id'))
                    ->numeric()
                    ->sortable(),
                TextColumn::make('event')
                    ->label(__('Event'))
                    ->searchable(),
                TextColumn::make('causer_id')
                    ->label(__('User'))
                    ->formatStateUsing(function ($state, $record) {
                        if ($record->causer_id && $record->causer_type) {
                            $causer = $record->causer_type::find($record->causer_id);
                            return $causer?->name . ' ' . $causer?->family . ' ' . $causer?->mobile;
                        }
                    })
                    ->sortable(),
                TextColumn::make('created_at')
                    ->label(__('CreatedAt'))
                    ->jalaliDateTime()
                    ->sortable(),
                TextColumn::make('updated_at')
                    ->label(__('UpdatedAt'))
                    ->jalaliDateTime()
                    ->sortable(),
            ])
            ->filters([
                SelectFilter::make('event')
                    ->label(__('Event Type'))
                    ->options([
                        'created' => 'created',
                        'updated' => 'updated',
                        'deleted' => 'deleted',
                        'login' => 'login',
                        'logout' => 'logout'
                    ])
                    ->multiple()
                    ->searchable(),
                SelectFilter::make('causer_id')
                    ->label(__('User'))
                    ->options(function () {
                        return getUsersList();
                    })
                    ->searchable()
                    ->multiple(),
                Filter::make('created_at')
                    ->form([
                        Forms\Components\DateTimePicker::make('created_from')
                            ->label(__('From Date'))
                            ->jalali()
                            ->placeholder(__('Select start date')),
                        Forms\Components\DateTimePicker::make('created_until')
                            ->label(__('To Date'))
                            ->jalali()
                            ->placeholder(__('Select end date')),
                    ])
                    ->query(function (Builder $query, array $data): Builder {
                        return $query
                            ->when(
                                $data['created_from'],
                                fn(Builder $query, $date): Builder => $query->whereDate('created_at', '>=', $date),
                            )
                            ->when(
                                $data['created_until'],
                                fn(Builder $query, $date): Builder => $query->whereDate('created_at', '<=', $date),
                            );
                    })
                    ->indicateUsing(function (array $data): array {
                        $indicators = [];
                        if ($data['created_from'] ?? null) {
                            $indicators['created_from'] = __('From: ') . Jalali::forge(Carbon::parse($data['created_from'])->format('Y-m-d H:i:s'));
                        }
                        if ($data['created_until'] ?? null) {
                            $indicators['created_until'] = __('Until: ') . Jalali::forge(Carbon::parse($data['created_until'])->format('Y-m-d H:i:s'));
                        }
                        return $indicators;
                    }),
            ])
            ->actions([
                EditAction::make(),
            ])
            ->bulkActions([
                DeleteBulkAction::make(),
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
            'index' => ListActivityLogs::route('/'),
            'create' => CreateActivityLog::route('/create'),
            'edit' => EditActivityLog::route('/{record}/edit'),
        ];
    }
}
