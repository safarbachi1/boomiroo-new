<?php

namespace App\Filament\Resources\ChatResource\Pages;

use App\Filament\Resources\ChatResource;
use App\Helpers\ChatHelper;
use App\Models\Chat;
use App\Support\ChatHelper as SupportChatHelper;
use Filament\Actions;
use Filament\Forms\Components\DatePicker;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\ListRecords;
use Filament\Resources\Components\Tab;
use Filament\Tables\Actions\BulkAction;
use Filament\Tables\Filters\Filter;
use Filament\Tables\Filters\SelectFilter;
use Illuminate\Database\Eloquent\Builder;

class ListChats extends ListRecords
{
    protected static string $resource = ChatResource::class;

    protected function getHeaderActions(): array
    {
        return [
            
        ];
    }
    public function toggleStatus($id)
    {
        $chat = Chat::findOrFail($id);
        $chat->status = $chat->status === 'open' ? 'closed' : 'open';
        $chat->save();
    }

    public function getTabs(): array
    {
        $stats = SupportChatHelper::getChatStats();

        return [
            'all' => Tab::make('همه گفتگوها')
                ->badge($stats['total'])
                ->badgeColor('primary'),

            'open' => Tab::make('باز')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('status', 'open'))
                ->badge($stats['open'])
                ->badgeColor('warning'),

            'closed' => Tab::make('بسته')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('status', 'closed'))
                ->badge($stats['closed'])
                ->badgeColor('success'),

            'today' => Tab::make('امروز')
                ->modifyQueryUsing(fn (Builder $query) => $query->whereDate('created_at', today()))
                ->badge($stats['today'])
                ->badgeColor('info'),

            'reservation' => Tab::make('رزرو')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('topic', 'reservation_status'))
                ->badgeColor('purple'),

            'financial' => Tab::make('مالی')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('topic', 'financial'))
                ->badgeColor('emerald'),

            'bugs' => Tab::make('خطاها')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('topic', 'bug_report'))
                ->badgeColor('danger'),
            'delete_account' => Tab::make('حذف حساب کاربری')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('topic', 'delete_account'))
                ->badge(fn () => Chat::where('topic', 'delete_account')
                                    ->whereHas('senderPassenger', fn($q) => $q->where('state', 1))
                                    ->count())
                ->badgeColor('danger'),
        ];
    }

    protected function getTableFilters(): array
    {
        return [
            SelectFilter::make('topic')
                ->label('نوع گفتگو')
                ->options(\App\Models\Chat::getTopicsForSelect())
                ->multiple(),

            SelectFilter::make('status')
                ->label('وضعیت')
                ->options([
                    'open' => 'باز',
                    'closed' => 'بسته',
                ]),

            SelectFilter::make('sender_type')
                ->label('نوع فرستنده')
                ->options([
                    'traveler' => 'مسافر',
                    'boombaan' => 'بومبان',
                    'tour_leader' => 'تور لیدر',
                    'super_admin' => 'ادمین',
                ]),

            Filter::make('created_at')
                ->form([
                    DatePicker::make('created_from')
                        ->label('از تاریخ'),
                    DatePicker::make('created_until')
                        ->label('تا تاریخ'),
                ])
                ->query(function (Builder $query, array $data): Builder {
                    return $query
                        ->when(
                            $data['created_from'],
                            fn (Builder $query, $date): Builder => $query->whereDate('created_at', '>=', $date),
                        )
                        ->when(
                            $data['created_until'],
                            fn (Builder $query, $date): Builder => $query->whereDate('created_at', '<=', $date),
                        );
                }),
        ];
    }

    protected function getTableBulkActions(): array
    {
        return [
            BulkAction::make('close_chats')
                ->label('بستن گفتگوهای انتخابی')
                ->icon('heroicon-s-x-circle')
                ->color('danger')
                ->action(function ($records) {
                    $records->each->close();
                    
                    Notification::make()
                        ->title('گفتگوها بسته شدند')
                        ->body(count($records) . ' گفتگو با موفقیت بسته شد.')
                        ->success()
                        ->send();
                })
                ->requiresConfirmation(),

            BulkAction::make('open_chats')
                ->label('باز کردن گفتگوهای انتخابی')
                ->icon('heroicon-s-check-circle')
                ->color('success')
                ->action(function ($records) {
                    $records->each->open();
                    
                    Notification::make()
                        ->title('گفتگوها باز شدند')
                        ->body(count($records) . ' گفتگو با موفقیت باز شد.')
                        ->success()
                        ->send();
                }),
        ];
    }
}