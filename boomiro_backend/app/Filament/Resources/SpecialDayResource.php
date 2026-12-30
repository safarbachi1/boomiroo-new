<?php

namespace App\Filament\Resources;

use App\Filament\Resources\SpecialDayResource\Pages;
use App\Filament\Resources\SpecialDayResource\RelationManagers;
use App\Models\SpecialDay;
use Filament\Forms;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class SpecialDayResource extends Resource
{
    protected static ?string $model = SpecialDay::class;

    protected static ?string $navigationLabel = 'روزهای ویژه';
    protected static ?string $pluralLabel = 'روز های ویژه';
    protected static ?string $label = 'تاریخ ویژه';
    protected static ?string $navigationGroup = 'اطلاعات پایه';
    protected static ?string $navigationIcon = 'heroicon-o-calendar';
    protected static ?int $navigationSort = 10;

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                DatePicker::make('date')
                    ->label('تاریخ')
                    ->required()
                    ->unique(ignoreRecord: true)
                    
                    ->helperText('توجه: روز جمعه به صورت پیش‌فرض تعطیل رسمی است و نیازی به ثبت ندارد.'),

                Select::make('type')
                    ->label('نوع')
                    
                    ->options([
                        'peak' => 'پیک',
                        'holiday' => 'تعطیل رسمی',
                    ])
                    ->required(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('date')->label('تاریخ')->jalaliDate(),
                TextColumn::make('type')
                ->label('نوع')
                ->badge()
                ->color(fn($state) => $state === 'peak' ? 'warning' : 'success')
                ->formatStateUsing(fn($state) => match ($state) {
                    'peak' => 'پیک',
                    'holiday' => 'تعطیل رسمی',
                    default => 'نامشخص',
                }),
            
            ])
            ->filters([
                SelectFilter::make('type')
                    ->label('فیلتر نوع')
                    ->options([
                        'peak' => 'پیک',
                        'holiday' => 'تعطیل رسمی',
                    ]),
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
            'index' => Pages\ListSpecialDays::route('/'),
        ];
    }
}
