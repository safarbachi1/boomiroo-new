<?php

namespace App\Filament\Resources;

use App\Filament\BaseResource;
use App\Filament\Resources\ChatResource\Pages;
use App\Models\Chat;
use App\Models\Passenger;
use App\Traits\HasOrganizationalField;
use App\Traits\HasRecordLevelAccess;
use Filament\Forms;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables\Table;
use Filament\Tables;
use Filament\Tables\Actions\CreateAction;
use Filament\Tables\Columns\BadgeColumn;
use Filament\Tables\Columns\TextColumn;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Filament\Notifications\Notification;


class ChatResource extends Resource
{
    use HasRecordLevelAccess, HasOrganizationalField;
    protected static ?string $model = Chat::class;
    public static function getEloquentQuery(): Builder
    {
        $userId = Auth::id(); // کاربر جاری

        return  parent::getEloquentQuery()
            ->where(function (Builder $query) use ($userId) {
                $query->where('sender_id', $userId)
                    ->orWhere('receiver_id', $userId);
            });
    }
    protected static ?string $navigationIcon = 'heroicon-s-chat-bubble-left-right';
    protected static ?string $navigationLabel = 'گفتگوها';
    protected static ?string $pluralModelLabel = 'گفتگوها';
    protected static ?string $modelLabel = 'گفتگو';

    public static function form(Form $form): Form
    {
        return $form

            ->schema([
                static::organizationalStructureField(),
                Grid::make(2)->schema([
                    Select::make('audience_user_type')
                        ->label('نوع کاربر')
                        ->options([
                            'passenger_traveler' => 'مسافر',
                            'passenger_boombaan' => 'بومبان',
                            'passenger_tour_leader' => 'تور لیدر',
                            'head' => 'سرشاخه',
                            'admin' => 'مدیر سیستم',
                        ])
                        ->required(),

                    Select::make('gender')
                        ->label('جنسیت')
                        ->options([
                            'all' => 'همه',
                            'female' => 'خانم',
                            'male' => 'آقا',
                        ])
                        ->default('all'),
                ]),



                Select::make('topic')
                    ->label('نوع گفتگو')
                    ->required()
                    ->options(\App\Models\Chat::getTopicsForSelect()),


                Textarea::make('initial_message')
                    ->label('متن پیام اولیه')
                    ->rows(1)
                    ->required(),
                Grid::make(2)->schema([
                    Toggle::make('send_to_all')
                        ->label('ارسال برای همه؟')
                        ->default(true)
                        ->reactive()
                        ->inline(false),

                    Select::make('selected_receivers')
                        ->label('گیرندگان انتخابی')
                        ->multiple()
                        ->searchable()
                        ->hidden(fn(callable $get) => (bool) $get('send_to_all'))
                        ->options(function (callable $get) {
                            $type = $get('audience_user_type');
                            $gender = $get('gender');

                            $query = Passenger::query();
                            if (str_starts_with((string)$type, 'passenger_')) {
                                $map = [
                                    'passenger_traveler' => Passenger::TYPE_TRAVELER,
                                    'passenger_boombaan' => Passenger::TYPE_BOOMBAAN,
                                    'passenger_tour_leader' => Passenger::TYPE_TOUR_LEADER,
                                ];
                                $query->where('type', $map[$type] ?? Passenger::TYPE_TRAVELER);
                            } else {
                                $userQuery = \App\Models\User::query(); // Use FQCN to avoid needing an import

                                if ($type === 'head') {
                                    $userQuery->role('head');
                                } elseif ($type === 'admin') {
                                    $userQuery->role('super_admin');
                                } else {
                                    return [];
                                }
                                return $userQuery->limit(200)->pluck('name', 'id')->toArray();
                            }

                            if ($gender === 'female') {
                                $query->where('gender', 0);
                            } elseif ($gender === 'male') {
                                $query->where('gender', 1);
                            }

                            return $query->limit(200)->pluck('full_name', 'id')->toArray();
                        }),
                ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->headerActions([
                CreateAction::make()
                    ->label('ایجاد گفتگوی جدید')
                    ->icon('heroicon-s-plus')
                    ->url(route('filament.admin.resources.chats.create')),
            ])
            ->columns([
                TextColumn::make('id')->label('شناسه')->sortable(),
                TextColumn::make('topic')
                    ->label('نوع گفتگو')
                    ->badge()
                    ->formatStateUsing(fn($state) => match ($state) {
                        'reservation_status' => 'بررسی وضعیت رزرو',
                        'financial'          => 'مالی',
                        'bug_report'         => 'گزارش خطا',
                        'data_correction'    => 'اصلاح اطلاعات',
                        'other'              => 'سایر موارد',
                        'delete_account' => 'حذف حساب کاربری',
                        default              => $state,
                    }),
                TextColumn::make('sender_type')
                    ->label('ارسال کننده')
                    ->formatStateUsing(function (?string $state, Chat $record) {
                        $role = match ($state) {
                            'traveler' => 'مسافر',
                            'boombaan' => 'بومبان',
                            'tour_leader' => 'تور لیدر',
                            'head' => 'سرشاخه',
                            'admin' => 'ادمین',
                            'user' => 'کاربر',
                            default => $state ?? 'نامشخص',
                        };

                        $name = null;
                        if ($record->sender_id) {
                            if (in_array($state, ['traveler', 'boombaan', 'tour_leader'])) {
                                $p = \App\Models\Passenger::find($record->sender_id);
                                $name = $p?->full_name ?: \App\Models\User::find($record->sender_id)?->name;
                            } else {
                                $u = \App\Models\User::find($record->sender_id);
                                $name = $u?->name ?: \App\Models\Passenger::find($record->sender_id)?->full_name;
                            }
                        }

                        return filled($name) ? "{$name} ({$role})" : $role;
                    }),
                TextColumn::make('receiver_type')
                    ->label('دریافت کننده')
                    ->formatStateUsing(function (?string $state, Chat $record) {
                        $role = match ($state) {
                            'traveler' => 'مسافر',
                            'boombaan' => 'بومبان',
                            'tour_leader' => 'تور لیدر',
                            'head' => 'سرشاخه',
                            'admin' => 'ادمین',
                            'user' => 'کاربر',
                            default => $state ?? 'نامشخص',
                        };

                        $name = null;
                        if ($record->receiver_id) {
                            if (in_array($state, ['traveler', 'boombaan', 'tour_leader'])) {
                                $p = \App\Models\Passenger::find($record->receiver_id);
                                $name = $p?->full_name ?: \App\Models\User::find($record->receiver_id)?->name;
                            } else {
                                $u = \App\Models\User::find($record->receiver_id);
                                $name = $u?->name ?: \App\Models\Passenger::find($record->receiver_id)?->full_name;
                            }
                        }

                        return filled($name) ? "{$name} ({$role})" : $role;
                    }),
                TextColumn::make('messages')
                    ->label('اولین پیام')
                    ->getStateUsing(function (Chat $record) {
                        $msg = $record->messages()->oldest()->value('message');
                        return mb_strimwidth((string)$msg, 0, 60, '…');
                    }),
                BadgeColumn::make('status')
                    ->label('وضعیت')
                    ->colors([
                        'success' => 'closed',
                        'warning' => 'open',
                    ])
                    ->formatStateUsing(fn(string $state) => $state === 'open' ? 'باز' : 'بسته')
                    ->extraAttributes([
                        'class' => 'cursor-pointer',
                        'wire:click' => "toggleStatus(\$record->id)",
                    ]),

                TextColumn::make('created_at')->label('ایجاد'),
            ])
            ->actions([
                Tables\Actions\Action::make('view')
                    ->label('مشاهده گفتگو')
                    ->url(fn(Chat $record) => static::getUrl('view', ['record' => $record->id]))
                    ->button()
                    ->color('primary')
                    ->icon('heroicon-s-eye')
                    ->hidden(fn(Chat $record) => $record->topic === 'delete_account'), // مخفی کردن برای حذف حساب
                Tables\Actions\Action::make('approve_delete_account')
                    ->label('تایید حذف حساب کاربری')
                    ->button()
                    ->color('danger')
                    ->icon('heroicon-s-check')
                    ->visible(fn(Chat $record) => $record->topic === 'delete_account')
                     ->action(function (Chat $record) {
                        $passengerId = $record->sender_id; // فرض می‌کنیم فرستنده مسافر است
                        $passenger = Passenger::find($passengerId);
                        if ($passenger) {
                            $passenger->state = 0;
                            $passenger->save();
                        }
                            $record->status = 'closed';
                            $record->save();
                        Notification::make()
                                ->title('توجه')
                                ->body('حساب کاربری با موفقیت غیرفعال شد.')
                                ->success()
                                ->send();
                    }),
            ])
            ->defaultSort('id', 'desc');
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListChats::route('/'),
            'create' => Pages\CreateConversation::route('/create'),
            'view' => Pages\ViewChat::route('/{record}'),
        ];
    }
}
