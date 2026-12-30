<?php

namespace App\Filament\Resources;

use App\Filament\Resources\BoomigramVideoResource\Pages;
use App\Models\BoomigramVideo;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;

class BoomigramVideoResource extends Resource
{
    protected static ?string $model = BoomigramVideo::class;
    protected static ?string $pluralLabel = 'ویدیو برنده‌های بومیگرام';
    protected static ?string $navigationGroup = 'بومیگرام';
    protected static ?string $navigationLabel = 'ویدیو برنده';
    protected static ?string $label = 'ویدیو برنده';
    protected static ?string $navigationIcon = 'heroicon-o-video-camera';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                TextInput::make('title')
                    ->label('عنوان')
                    ->required()
                    ->maxLength(255),

                Textarea::make('description')
                    ->label('توضیحات'),
                    Toggle::make('is_winner')
                    ->label('آیا ویدیو برنده است؟'),

                Toggle::make('is_active')
                    ->label('فعال'),

                Select::make('view_type')
                    ->label('نوع نمایش')
                    ->options([
                        'post' => 'پست',
                        'story' => 'استوری',
                    ])
                    ->required(),

                TextInput::make('views')
                    ->label('تعداد بازدید')
                    ->numeric()
                    ->default(0)
                    ->required(),
                FileUpload::make('video_file')
                    ->label('فایل ویدیو')
                    ->directory('boomigram/videos')
                    ->acceptedFileTypes(['video/mp4', 'video/webm'])
                    ->required(),

                FileUpload::make('cover_image')
                    ->label('تصویر کاور')
                    ->image()
                    ->directory('boomigram/covers')
                    ->required(),

                
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                ImageColumn::make('cover_image')->label('کاور')->circular(),
                TextColumn::make('title')->label('عنوان')->limit(20),
                TextColumn::make('view_type')->label('نوع')->badge()->formatStateUsing(fn ($state) => $state === 'post' ? 'پست' : 'استوری'),
                TextColumn::make('views')->label('بازدید')->sortable(),
                TextColumn::make('prize_amount')
                ->label('مبلغ جایزه')
                ->formatStateUsing(fn ($state) => $state ? number_format($state) . ' تومان' : 'ندارد')
,                            IconColumn::make('is_winner')->label('برنده')->boolean(),
                IconColumn::make('is_active')->label('فعال')->boolean(),
                TextColumn::make('created_at')->label('تاریخ ایجاد'),
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\DeleteBulkAction::make(),
            ]);
    }

    public static function getRelations(): array
    {
        return [];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListBoomigramVideos::route('/'),
            'create' => Pages\CreateBoomigramVideo::route('/create'),
            'edit' => Pages\EditBoomigramVideo::route('/{record}/edit'),
        ];
    }
}
