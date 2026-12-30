<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ContactMessageResource\Pages;
use App\Filament\Resources\ContactMessageResource\RelationManagers;
use App\Models\ContactMessage;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class ContactMessageResource extends Resource
{

    protected static ?string $model = ContactMessage::class;

    protected static ?string $navigationIcon = 'heroicon-o-chat-bubble-left-right';
    protected static ?string $navigationLabel = 'پیام‌های تماس';
    protected static ?string $pluralModelLabel = 'پیام‌ها';
    protected static ?string $label = 'پیام‌';
    protected static ?string $navigationGroup = 'پشتیبانی سایت';
    public static function form(Form $form): Form
    {
        return $form->schema([
            Forms\Components\Grid::make(2)->schema([
                Forms\Components\TextInput::make('first_name')
                    ->label('نام')
                    ->required(),

                Forms\Components\TextInput::make('last_name')
                    ->label('نام خانوادگی')
                    ->required(),

                Forms\Components\TextInput::make('mobile')
                    ->label('شماره همراه')
                    ->tel()
                    ->required(),

                Forms\Components\TextInput::make('email')
                    ->label('ایمیل')
                    ->email(),
            ]),

            Forms\Components\Select::make('message_type')
                ->label('نوع پیام')
                ->options([
                    'technical' => 'پشتیبانی فنی',
                    'reservation' => 'پشتیبانی رزرو',
                    'payment' => 'مشکلات پرداخت',
                    'other' => 'سایر موارد',
                ])
                ->required(),

            Forms\Components\Textarea::make('message')
                ->label('متن پیام')
                ->required()
                ->minLength(10)
                ->rows(5),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->columns([
            Tables\Columns\TextColumn::make('first_name')->label('نام'),
            Tables\Columns\TextColumn::make('last_name')->label('نام خانوادگی'),
            Tables\Columns\TextColumn::make('mobile')->label('موبایل'),
            Tables\Columns\TextColumn::make('email')->label('ایمیل')->icon('heroicon-o-envelope'),

            Tables\Columns\TextColumn::make('message_type')
                ->label('نوع پیام')
                ->icon('heroicon-o-chat-bubble-left-right')
                ->color(fn($state) => match ($state) {
                    'technical' => 'info',
                    'reservation' => 'warning',
                    'payment' => 'danger',
                    'other' => 'primary',
                    default => 'gray',
                })
                ->badge()
                ->formatStateUsing(fn($state) => match ($state) {
                    'technical' => 'پشتیبانی فنی',
                    'reservation' => 'پشتیبانی رزرو',
                    'payment' => 'مشکلات پرداخت',
                    'other' => 'سایر موارد',
                    default => 'نامشخص',
                }),


            Tables\Columns\TextColumn::make('message')
                ->label('متن پیام')
                ->limit(20)
                ->tooltip(fn($record) => $record->message),
        ])
            ->filters([
                Tables\Filters\SelectFilter::make('message_type')
                    ->label('نوع پیام')
                    ->options([
                        'technical' => 'پشتیبانی فنی',
                        'reservation' => 'پشتیبانی رزرو',
                        'payment' => 'مشکلات پرداخت',
                        'other' => 'سایر موارد',
                    ]),
            ])
            ->actions([
                Tables\Actions\Action::make('reply_chat')
                    ->label('پاسخ در گفتگو')
                    ->icon('heroicon-o-chat-bubble-left-ellipsis')
                    ->color('success')
                    ->action(function (ContactMessage $record) {
                        $digits = preg_replace('/\D+/', '', (string) $record->mobile);
                        $withoutZero = ltrim($digits, '0');
                        $withZero = '0' . $withoutZero;

                        $passenger = \App\Models\Passenger::whereIn('mobile', [
                            $record->mobile,
                            $digits,
                            $withoutZero,
                            $withZero,
                        ])->first();

                        if (!$passenger) {
                            \Filament\Notifications\Notification::make()
                                ->title('کاربر در سیستم ثبت‌نام نکرده است')
                                ->body('شماره ' . $record->mobile . ' در لیست کاربران یافت نشد.')
                                ->warning()
                                ->send();
                            return;
                        }

                        $senderType = match ($passenger->type) {
                            \App\Models\Passenger::TYPE_TRAVELER => 'traveler',
                            \App\Models\Passenger::TYPE_BOOMBAAN => 'boombaan',
                            \App\Models\Passenger::TYPE_TOUR_LEADER => 'tour_leader',
                            default => 'traveler',
                        };

                        $topic = match ($record->message_type) {
                            'reservation' => \App\Models\Chat::TOPIC_RESERVATION_STATUS,
                            'payment' => \App\Models\Chat::TOPIC_FINANCIAL,
                            'technical' => \App\Models\Chat::TOPIC_BUG_REPORT,
                            default => \App\Models\Chat::TOPIC_OTHER,
                        };

                        $chat = \App\Models\Chat::where('sender_id', $passenger->id)
                            ->where('sender_type', $senderType)
                            ->whereHas('messages', fn ($q) => $q->where('message', $record->message))
                            ->first();

                        if (!$chat) {
                            $chat = \App\Models\Chat::create([
                                'topic' => $topic,
                                'sender_type' => $senderType,
                                'sender_id' => $passenger->id,
                                'receiver_type' => 'admin',
                                'receiver_id' => auth()->id(),
                                'status' => \App\Models\Chat::STATUS_OPEN,
                            ]);

                            $chat->messages()->create([
                                'user_id' => $passenger->id,
                                'user_type' => $senderType,
                                'message' => $record->message,
                            ]);
                        }

                        return redirect()->to(\App\Filament\Resources\ChatResource::getUrl('view', ['record' => $chat->id]));
                    }),
                Tables\Actions\ViewAction::make(),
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
            'index' => Pages\ListContactMessages::route('/'),
            'create' => Pages\CreateContactMessage::route('/create'),
            'edit' => Pages\EditContactMessage::route('/{record}/edit'),
        ];
    }
}
