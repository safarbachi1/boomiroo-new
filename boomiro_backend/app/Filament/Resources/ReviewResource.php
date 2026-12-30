<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ReviewResource\Pages;
use App\Filament\Resources\ReviewResource\RelationManagers;
use App\Models\Review;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class ReviewResource extends Resource
{
    protected static ?string $model = Review::class;

    protected static ?string $navigationIcon = 'heroicon-o-chat-bubble-left-ellipsis';
    protected static ?string $navigationGroup = 'اطلاعات پایه';
    protected static ?string $navigationLabel = 'مدیریت نظرات کاربران';
    protected static ?string $pluralModelLabel = 'نظرات';
    protected static ?string $modelLabel = 'نظر';
    
    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Textarea::make('message')
                    ->label('متن نظر')
                    ->required()
                    ->disabled(),

                Forms\Components\Textarea::make('admin_reply')
                    ->label('پاسخ ادمین')
                    ->rows(3)
                    ->nullable(),

                Forms\Components\Toggle::make('is_anonymous')
                    ->label('کاربر مهمان؟')
                    ->disabled(),

                Forms\Components\Toggle::make('is_approved')
                    ->label('تایید شده؟'),

                Forms\Components\Select::make('passenger_id')
                    ->label('کاربر ثبت‌کننده')
                    ->relationship('passenger', 'full_name')
                    ->searchable()
                    ->disabled(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('passenger.full_name')
                    ->label('کاربر')
                    ->formatStateUsing(
                        fn($state, $record) =>
                        $record->is_anonymous || !$state ? 'کاربر مهمان' : $state
                    )
                    ->placeholder('مهمان')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('related_name')
                    ->label('مربوط به')
                    ->getStateUsing(function ($record) {
                        if ($record->reviewable_type === \App\Models\Accommodation::class) {
                            return 'اقامتگاه: ' . optional($record->reviewable)->name;
                        }
                        if ($record->reviewable_type === \App\Models\Tour::class) {
                            return 'تور: ' . optional($record->reviewable)->title;
                        }
                        return $record->reviewable_type;
                    }),

                Tables\Columns\TextColumn::make('message')
                    ->label('نظر')
                    ->limit(50),


                Tables\Columns\ToggleColumn::make('is_approved')
                    ->label('وضعیت تایید')
                    ->beforeStateUpdated(function ($record, $state) {
                        if ($state) {
                            $record->approved_at = now();
                        } else {
                            $record->approved_at = null;
                        }

                        return $state;
                    }),
                Tables\Columns\TextColumn::make('approved_at')
                ->label('تاریخ تایید')
                ->jalaliDateTime()
                ->sortable(),
            ])
            ->filters([
                Tables\Filters\Filter::make('reviewable_id')
                    ->form([
                        Forms\Components\Select::make('value.type')
                            ->label('نوع')
                            ->options([
                                \App\Models\Accommodation::class => 'اقامتگاه',
                                \App\Models\Tour::class => 'تور',
                            ])
                            ->reactive()
                            ->required(),

                        Forms\Components\Select::make('value.id')
                            ->label('آیتم')
                            ->options(fn($get) => match ($get('value.type')) {
                                \App\Models\Accommodation::class => \App\Models\Accommodation::pluck('name', 'id'),
                                \App\Models\Tour::class => \App\Models\Tour::pluck('name', 'id'),
                                default => [],
                            })
                            ->required(),
                    ])
                    ->query(function (Builder $query, array $data) {
                        $type = $data['value']['type'] ?? null;
                        $id = $data['value']['id'] ?? null;

                        if ($type && $id) {
                            $query->where('reviewable_type', $type)
                                ->where('reviewable_id', $id);
                        } 
                        return $query;

                    })
            ])
            ->actions([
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
            'index' => Pages\ListReviews::route('/'),
            'create' => Pages\CreateReview::route('/create'),
            'edit' => Pages\EditReview::route('/{record}/edit'),
        ];
    }
}
