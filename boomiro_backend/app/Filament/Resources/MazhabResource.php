<?php

namespace App\Filament\Resources;

use App\Filament\Resources\MazhabResource\Pages;
use App\Filament\Resources\MazhabResource\RelationManagers;
use App\Models\Mazhab;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class MazhabResource extends Resource
{
    protected static ?string $model = Mazhab::class;
    protected static ?string $pluralLabel = 'مذهب ها';
    protected static ?string $label = 'مذهب';
    protected static ?string $navigationGroup='اطلاعات پایه';
    protected static ?string $navigationLabel = 'مذهب ها';
    protected static ?string $navigationIcon = 'heroicon-o-rectangle-stack';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\TextInput::make('name')
                ->required()
                ->unique(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('name')->searchable(),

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
            'index' => Pages\ListMazhabs::route('/'),
            // 'create' => Pages\CreateMazhab::route('/create'),
            'edit' => Pages\EditMazhab::route('/{record}/edit'),
        ];
    }
}
