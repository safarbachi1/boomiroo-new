<?php

namespace App\Filament\Resources;

use App\Filament\Resources\FaqResource\Pages;
use App\Filament\Resources\FaqResource\RelationManagers;
use App\Models\Faq;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\Layout\Panel;
use Filament\Tables\Columns\Layout\Split;
use Filament\Tables\Columns\Layout\Stack;
use Filament\Tables\Grouping\Group;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class FaqResource extends Resource
{
    protected static ?string $model = Faq::class;
    protected static ?string $pluralLabel = 'سوالات متداول';
    protected static ?string $label = 'سوال';
    protected static ?string $navigationGroup='محتوا';
    protected static ?string $navigationLabel = 'سوالات متداول';
    protected static ?string $navigationIcon = 'heroicon-o-question-mark-circle';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\TextInput::make('question')
                    ->required()
                    ->maxLength(255)
                    ->label('سوال')
                    ->helperText('لطفاً سوالی که می‌خواهید بپرسید را وارد کنید. این سوال باید واضح و مختصر باشد.')
                    ->suffixIcon('heroicon-s-question-mark-circle'),
                Forms\Components\Textarea::make('answer')
                    ->required()
                    ->label('پاسخ')
                    ->helperText('لطفاً پاسخی که می‌خواهید به سوال داده شود را وارد کنید. این پاسخ باید شامل اطلاعات کافی و مفید باشد.')
                    ->rows(5)
                    ->placeholder('پاسخ خود را اینجا وارد کنید...'),
                Forms\Components\Select::make('page')
                    ->label('نمایش در صفحه')
                    ->options([
                        'Accommodation' => 'اقامتگاه',
                        'about' => 'درباره ما',
                        'Tour' => 'تور',
                    ])
                    ->required(),
                Forms\Components\Toggle::make('is_active')
                    ->label('فعال')
                    ->default(true),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Split::make([
                    Tables\Columns\TextColumn::make('question')
                    ->label('سوال')
                    ->icon('heroicon-o-question-mark-circle')
                    ->color('info'),

                Tables\Columns\TextColumn::make('page')
                    ->label('صفحه نمایش')
                    ->icon('heroicon-o-document')
                    ->color('success')
                    ->badge()
                    ->formatStateUsing(fn($state) => match ($state) {
                        'Accommodation' => 'اقامتگاه',
                        'about' => 'درباره ما',
                        'Tour' => 'تور',
                        default => 'نامشخص',
                    }),
                Tables\Columns\ToggleColumn::make('is_active')
                    ->label('وضعیت نمایش'),
                ]),
                Panel::make([
                    Tables\Columns\TextColumn::make('answer')
                        ->label('پاسخ')
                        // ->icon('heroicon-o-question-mark-circle')
                        ->color('primary'),
                ])->collapsed(),
            ])
            ->groups([
                Group::make('page')
                ->label('صفحه نمایش'),
                Group::make('is_active')
                ->label('وضعیت نمایش'),
            ])
            ->filters([
                //
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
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
            'index' => Pages\ListFaqs::route('/'),
            'create' => Pages\CreateFaq::route('/create'),
            'edit' => Pages\EditFaq::route('/{record}/edit'),
        ];
    }
}
