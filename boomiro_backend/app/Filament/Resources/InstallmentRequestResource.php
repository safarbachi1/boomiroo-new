<?php

namespace App\Filament\Resources;

use App\Filament\Resources\InstallmentRequestResource\Pages;
use App\Filament\Resources\InstallmentRequestResource\RelationManagers;
use App\Models\InstallmentPayment;
use App\Models\InstallmentRequest;
use Filament\Forms;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Form;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class InstallmentRequestResource extends Resource
{
    protected static ?string $model = InstallmentRequest::class;

    protected static ?string $navigationIcon = 'heroicon-s-clipboard-document-check';
    protected static ?string $navigationLabel = 'درخواست‌های اقساطی';
    protected static ?string $pluralModelLabel = 'درخواست اقساطی';
    protected static ?string $navigationGroup = 'مدیریت اقساط';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Select::make('status')
                    ->label('وضعیت')
                    ->options(InstallmentRequest::STATUSES)
                    ->required(),
                Textarea::make('admin_comment')->label('نظر ادمین'),
                TextInput::make('down_payment')->label('پیش پرداخت')->numeric()->nullable(),
                TextInput::make('installments_count')->label('تعداد اقساط')->numeric()->nullable(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('id')->label('شناسه')->sortable(),
                TextColumn::make('passenger.full_name')->label('کاربر'),
                TextColumn::make('price')->label('مبلغ')->formatStateUsing(fn($state) => number_format($state) . ' تومان'),
                TextColumn::make('status')
                    ->label('وضعیت')
                    ->formatStateUsing(fn($state) => \App\Models\InstallmentRequest::STATUSES[$state] ?? $state)
                    ->badge()
                    ->color(fn($state) => match ($state) {
                        'approved' => 'success',
                        'rejected' => 'danger',
                        default => 'warning',
                    }),
                TextColumn::make('created_at')->label('تاریخ ثبت'),
            ])
            ->filters([
                //
            ])
            ->actions([
                Tables\Actions\EditAction::make()->label('برسی درخواست'),
                Tables\Actions\Action::make('generate_installments')
                    ->label('ایجاد اقساط')
                    ->disabled(fn($record) => $record->payments()->exists())
                    ->visible(fn($record) => $record->status === 'approved')
                    ->action(function (InstallmentRequest $record) {
                        if ($record->payments()->exists()) {
                            Notification::make()
                                ->title('توجه')
                                ->body('برای این درخواست، اقساط قبلاً ایجاد شده‌اند.')
                                ->warning()
                                ->send();
                            return;
                        }
                        $remaining = $record->price - $record->down_payment;

                        if ($remaining <= 0 || $record->installments_count < 1) {
                            Notification::make()
                                ->title('خطا')
                                ->body('پیش‌پرداخت نمی‌تواند بیشتر از مبلغ کل باشد.')
                                ->danger()
                                ->send();
                            return;
                        }

                        $perInstallment = intval($remaining / $record->installments_count);

                        for ($i = 1; $i <= $record->installments_count; $i++) {
                            InstallmentPayment::create([
                                'installment_request_id' => $record->id,
                                'installment_number' => $i,
                                'amount' => $perInstallment,
                                'due_date' => now()->addMonths($i),
                            ]);
                        }

                        Notification::make()
                            ->title('موفق')
                            ->body('اقساط با موفقیت ایجاد شدند.')
                            ->success()
                            ->send();
                    })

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
            InstallmentRequestResource\RelationManagers\DocumentsRelationManager::class,
            InstallmentRequestResource\RelationManagers\PaymentsRelationManager::class,
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListInstallmentRequests::route('/'),
            'edit' => Pages\EditInstallmentRequest::route('/{record}/edit'),
        ];
    }
}
