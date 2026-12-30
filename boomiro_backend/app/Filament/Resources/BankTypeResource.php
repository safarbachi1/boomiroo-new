<?php
namespace App\Filament\Resources;

use App\Models\BankType;
use Filament\Resources\Resource;
use Filament\Forms;
use Filament\Tables;
use Filament\Forms\Form;
use Filament\Tables\Table;

class BankTypeResource extends Resource
{
    protected static ?string $model = BankType::class;

    protected static ?string $navigationLabel = 'بانک‌ها';
    protected static ?string $pluralModelLabel = 'بانک‌ها';
    protected static ?string $modelLabel = 'بانک';
    protected static ?string $navigationGroup='اطلاعات پایه';
    protected static ?string $navigationIcon = 'heroicon-o-banknotes';

    public static function form(Form $form): Form
    {
        return $form->schema([
            Forms\Components\TextInput::make('name')
                ->required()
                ->unique(),

            Forms\Components\Toggle::make('active')
                ->label('فعال')
                ->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->columns([
            Tables\Columns\TextColumn::make('name')->searchable(),
            Tables\Columns\IconColumn::make('active')
                ->boolean()
                ->label('فعال'),
        ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => \App\Filament\Resources\BankTypeResource\Pages\ListBankTypes::route('/'),
            // 'create' => \App\Filament\Resources\BankTypeResource\Pages\CreateBankType::route('/create'),
            'edit' => \App\Filament\Resources\BankTypeResource\Pages\EditBankType::route('/{record}/edit'),
        ];
    }
}
