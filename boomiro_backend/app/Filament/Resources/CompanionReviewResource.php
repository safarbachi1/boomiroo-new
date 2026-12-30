<?php

namespace App\Filament\Resources;

use App\Filament\Resources\CompanionReviewResource\Pages;
use App\Models\CompanionReview;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Filament\Forms\Components\FileUpload;
use Filament\Tables\Columns\ImageColumn;

class CompanionReviewResource extends Resource
{
    protected static ?string $model = CompanionReview::class;

    protected static ?string $navigationIcon = 'heroicon-o-chat-bubble-left-right';

    protected static ?string $navigationLabel = 'نظرات همراهان';

    protected static ?string $modelLabel = 'نظر همراه';

    protected static ?string $pluralModelLabel = 'نظرات همراهان';

    protected static ?string $navigationGroup = 'محتوا و نظرات';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\TextInput::make('name')
                    ->label('نام فرد نظردهنده')
                    ->required()
                    ->maxLength(255),

                FileUpload::make('avatar')
                    ->label('آواتار')
                    ->image()
                    ->directory('avatars')
                    ->visibility('public')
                    ->imageEditor()
                    ->circleCropper(),

                Forms\Components\Select::make('rating')
                    ->label('امتیاز')
                    ->options([
                        1 => '1 ستاره',
                        2 => '2 ستاره',
                        3 => '3 ستاره',
                        4 => '4 ستاره',
                        5 => '5 ستاره',
                    ])
                    ->required()
                    ->native(false),

                Forms\Components\Textarea::make('comment')
                    ->label('متن نظر')
                    ->required()
                    ->rows(4)
                    ->columnSpanFull(),

                Forms\Components\Toggle::make('is_active')
                    ->label('فعال')
                    ->default(true),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('name')
                    ->label('نام')
                    ->searchable()
                    ->sortable(),

                ImageColumn::make('avatar')
                    ->label('آواتار')
                    ->circular()
                    ->defaultImageUrl(function () {
                        return asset('images/default-avatar.png');
                    }),

                Tables\Columns\TextColumn::make('rating')
                    ->label('امتیاز')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        '5' => 'success',
                        '4' => 'info',
                        '3' => 'warning',
                        '2' => 'danger',
                        '1' => 'gray',
                    })
                    ->formatStateUsing(fn (string $state): string => $state . ' ستاره')
                    ->sortable(),

                Tables\Columns\TextColumn::make('comment')
                    ->label('نظر')
                    ->limit(50)
                    ->tooltip(function (Tables\Columns\TextColumn $column): ?string {
                        $state = $column->getState();
                        if (strlen($state) <= 50) {
                            return null;
                        }
                        return $state;
                    }),

                Tables\Columns\IconColumn::make('is_active')
                    ->label('وضعیت')
                    ->boolean()
                    ->sortable(),

                Tables\Columns\TextColumn::make('created_at')
                    ->label('تاریخ ایجاد')
                    ->dateTime('Y/m/d H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('rating')
                    ->label('امتیاز')
                    ->options([
                        1 => '1 ستاره',
                        2 => '2 ستاره',
                        3 => '3 ستاره',
                        4 => '4 ستاره',
                        5 => '5 ستاره',
                    ]),

                Tables\Filters\TernaryFilter::make('is_active')
                    ->label('وضعیت')
                    ->trueLabel('فعال')
                    ->falseLabel('غیرفعال')
                    ->native(false),
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                    Tables\Actions\BulkAction::make('activate')
                        ->label('فعال کردن')
                        ->icon('heroicon-o-check')
                        ->action(fn ($records) => $records->each->update(['is_active' => true]))
                        ->color('success'),
                    Tables\Actions\BulkAction::make('deactivate')
                        ->label('غیرفعال کردن')
                        ->icon('heroicon-o-x-mark')
                        ->action(fn ($records) => $records->each->update(['is_active' => false]))
                        ->color('danger'),
                ]),
            ])
            ->defaultSort('created_at', 'desc');
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListCompanionReviews::route('/'),
            'create' => Pages\CreateCompanionReview::route('/create'),
            'edit' => Pages\EditCompanionReview::route('/{record}/edit'),
        ];
    }
}

