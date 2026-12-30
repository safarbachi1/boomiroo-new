<?php

namespace App\Filament\Resources;

use App\Filament\Resources\SmsTemplateResource\Pages;
use App\Models\SmsTemplate;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\Select as FormSelect;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\TimePicker;
use Filament\Forms\Components\Toggle as FormToggle;
use Filament\Forms\Components\ToggleButtons;
use Filament\Forms\Components\ViewField;
use Filament\Forms\Get;
use Filament\Tables\Columns\BadgeColumn;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Illuminate\Support\Str;

class SmsTemplateResource extends Resource
{
    protected static ?string $model = SmsTemplate::class;

    protected static ?string $navigationIcon = 'heroicon-o-inbox';
    public static function getNavigationGroup(): ?string
    {
        return __('سامانه اطلاع رسانی');
    }

    public static function getNavigationLabel(): string
    {
        return __('قالب پیامک');
    }
    protected static ?string $pluralModelLabel = 'قالب پیامک';
    protected static ?string $modelLabel = 'قالب پیامک';
    protected static ?int $navigationSort = 1;

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Grid::make(2)->schema([
                    TextInput::make('title')
                        ->label('عنوان تمپلت')
                        ->required()
                        ->maxLength(255),
                    ToggleButtons::make('type')
                        ->label('نوع پیامک')
                        ->inline(true)
                        ->options(SmsTemplate::typeOptions())
                        ->required()
                        ->live()
                        ->afterStateUpdated(function (callable $set, ?string $state): void {
                            $suggestions = [
                                SmsTemplate::TYPE_WELCOME => '08:00',
                                SmsTemplate::TYPE_REMINDER => '09:30',
                                SmsTemplate::TYPE_SERVICE_OFFER => '17:00',
                                SmsTemplate::TYPE_EMERGENCY => null,
                            ];

                            if (array_key_exists($state ?? '', $suggestions)) {
                                $set('suggested_time', $suggestions[$state ?? '']);
                            }
                        }),
                    TimePicker::make('suggested_time')
                        ->label('زمان پیشنهادی ارسال')
                        ->seconds(false)
                        ->nullable()
                        ->default(null)
                        ->helperText('در صورت خالی بودن، در زمان مناسب توسط مدیر تعیین می‌شود.'),
                    FormToggle::make('is_active')
                        ->label('فعال')
                        ->default(true),
                ]),
                Textarea::make('message')
                    ->label('متن پیامک')
                    ->rows(8)
                    ->required()
                    ->reactive()
                    ->hint(function (Get $get): string {
                        $message = $get('message') ?? '';
                        $charCount = mb_strlen($message, 'UTF-8');
                        $wordCount = Str::of($message)->wordCount('ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیءآاًهٔه');

                        return "تعداد کاراکتر: {$charCount} | تعداد کلمات: {$wordCount}";
                    }),
                ViewField::make('preview')
                    ->label('')
                    ->view('filament.resources.sms-templates.preview')
                    ->statePath('message')
                    ->visible(fn (Get $get): bool => filled($get('message')))
                    ->dehydrated(false),
                
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('title')
                    ->label('عنوان')
                    ->sortable()
                    ->searchable(),
                BadgeColumn::make('type')
                    ->label('نوع')
                    ->colors([
                        'success' => SmsTemplate::TYPE_WELCOME,
                        'info' => SmsTemplate::TYPE_REMINDER,
                        'primary' => SmsTemplate::TYPE_SERVICE_OFFER,
                        'danger' => SmsTemplate::TYPE_EMERGENCY,
                    ])
                    ->formatStateUsing(fn (string $state): string => SmsTemplate::typeOptions()[$state] ?? $state)
                    ->sortable(),
                TextColumn::make('suggested_time')
                    ->label('زمان پیشنهادی')
                    ->sortable()
                    ->default('-'),
                IconColumn::make('is_active')
                    ->label('فعال')
                    ->boolean(),
                TextColumn::make('creator.name')
                    ->label('ایجادکننده')
                    ->sortable()
                    ->default('-'),
                TextColumn::make('created_at')
                    ->label('تاریخ ایجاد')
                    ->jalaliDateTime()
                    ->sortable(),
            ])
            ->filters([
                SelectFilter::make('type')
                    ->label('نوع پیامک')
                    ->options(SmsTemplate::typeOptions()),
                TernaryFilter::make('is_active')
                    ->label('وضعیت فعال')
                    ->nullable(),
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
            ])
            ;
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
            'index' => Pages\ListSmsTemplates::route('/'),
            'create' => Pages\CreateSmsTemplate::route('/create'),
            'edit' => Pages\EditSmsTemplate::route('/{record}/edit'),
        ];
    }
}
