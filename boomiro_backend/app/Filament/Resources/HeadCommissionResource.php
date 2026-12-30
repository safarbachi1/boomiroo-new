<?php

namespace App\Filament\Resources;

use App\Filament\Resources\HeadCommissionResource\Pages;
use App\Models\HeadCommission;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Forms\Get;
use Filament\Forms\Set;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\Summarizers\Sum;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class HeadCommissionResource extends Resource
{
    protected static ?string $model = HeadCommission::class;

    protected static ?string $navigationIcon = 'heroicon-o-banknotes';
    protected static ?string $navigationGroup = 'مدیریت مالی';
    protected static ?string $navigationLabel = 'پورسانت سرشاخه‌ها';
    protected static ?string $modelLabel = 'پورسانت سرشاخه';
    protected static ?string $pluralModelLabel = 'پورسانت سرشاخه‌ها';

    public static function isSuperAdmin(): bool
    {
        $user = auth()->user();
        return (bool) ($user && method_exists($user, 'hasRole') && $user->hasRole('super_admin'));
    }

    public static function canCreate(): bool
    {
        return static::isSuperAdmin();
    }

    public static function canEdit($record): bool
    {
        return static::isSuperAdmin();
    }

    public static function canDelete($record): bool
    {
        return static::isSuperAdmin();
    }

    public static function getEloquentQuery(): Builder
    {
        $query = parent::getEloquentQuery()->with(['head', 'province']);
        $user = auth()->user();

        if ($user && method_exists($user, 'hasRole') && $user->hasRole('head') && ! $user->hasRole('super_admin')) {
            $query->where('head_id', $user->id);
        }

        return $query;
    }

    public static function form(Form $form): Form
    {
        $recalculate = function (Get $get, Set $set): void {
            $base = (int) ($get('base_amount') ?? 0);
            $percent = (float) ($get('commission_percent') ?? 0);
            $set('commission_amount', (int) round(($base * $percent) / 100));
        };

        return $form
            ->schema([
                Forms\Components\Section::make('اطلاعات سرشاخه و رزرو')
                    ->columns(2)
                    ->schema([
                        Forms\Components\Select::make('head_id')
                            ->label('سرشاخه')
                            ->relationship(
                                name: 'head',
                                titleAttribute: 'name',
                                modifyQueryUsing: fn (Builder $query) => $query->role('head')
                            )
                            ->searchable()
                            ->preload()
                            ->required()
                            ->live()
                            ->afterStateUpdated(function ($state, Set $set, Get $get) use ($recalculate) {
                                if ($state) {
                                    $head = \App\Models\User::find($state);
                                    if ($head && $head->commission_percent !== null) {
                                        $set('commission_percent', (float) $head->commission_percent);
                                        $recalculate($get, $set);
                                    }
                                }
                            }),

                        Forms\Components\Select::make('province_id')
                            ->label('استان')
                            ->relationship('province', 'name')
                            ->searchable()
                            ->preload()
                            ->nullable(),

                        Forms\Components\Select::make('reservation_type')
                            ->label('نوع رزرو')
                            ->options([
                                'accommodation' => 'اقامتگاه',
                                'tour' => 'تور',
                            ])
                            ->default('accommodation')
                            ->required(),

                        Forms\Components\TextInput::make('reservation_id')
                            ->label('کد رزرو')
                            ->numeric()
                            ->required(),
                    ]),

                Forms\Components\Section::make('محاسبه مالی و وضعیت تسویه')
                    ->columns(3)
                    ->schema([
                        Forms\Components\TextInput::make('base_amount')
                            ->label('مبلغ رزرو (تومان)')
                            ->numeric()
                            ->default(0)
                            ->required()
                            ->live(onBlur: true)
                            ->afterStateUpdated($recalculate),

                        Forms\Components\TextInput::make('commission_percent')
                            ->label('درصد پورسانت')
                            ->numeric()
                            ->minValue(0)
                            ->maxValue(100)
                            ->step(0.5)
                            ->default(5)
                            ->suffix('%')
                            ->required()
                            ->live(onBlur: true)
                            ->afterStateUpdated($recalculate),

                        Forms\Components\TextInput::make('commission_amount')
                            ->label('مبلغ پورسانت (تومان)')
                            ->numeric()
                            ->default(0)
                            ->required(),

                        Forms\Components\Select::make('status')
                            ->label('وضعیت تسویه')
                            ->options([
                                'pending' => 'در انتظار تسویه',
                                'paid' => 'تسویه شده',
                                'cancelled' => 'لغو شده',
                            ])
                            ->default('pending')
                            ->required()
                            ->live()
                            ->afterStateUpdated(function ($state, Set $set, Get $get) {
                                if ($state === 'paid' && ! $get('paid_at')) {
                                    $set('paid_at', now()->format('Y-m-d H:i:s'));
                                } elseif ($state !== 'paid') {
                                    $set('paid_at', null);
                                }
                            }),

                        Forms\Components\DateTimePicker::make('paid_at')
                            ->label('تاریخ تسویه')
                            ->nullable(),

                        Forms\Components\Textarea::make('note')
                            ->label('توضیحات / شماره پیگیری تسویه')
                            ->rows(2)
                            ->columnSpanFull(),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('id')
                    ->label('#')
                    ->sortable(),

                Tables\Columns\TextColumn::make('head.name')
                    ->label('سرشاخه')
                    ->searchable()
                    ->sortable(),

                Tables\Columns\TextColumn::make('province.name')
                    ->label('استان')
                    ->searchable()
                    ->sortable()
                    ->toggleable(),

                Tables\Columns\TextColumn::make('reservation_type')
                    ->label('نوع رزرو')
                    ->badge()
                    ->formatStateUsing(fn (string $state) => $state === 'accommodation' ? 'اقامتگاه' : 'تور')
                    ->color(fn (string $state) => $state === 'accommodation' ? 'info' : 'warning'),

                Tables\Columns\TextColumn::make('reservation_id')
                    ->label('کد رزرو')
                    ->searchable()
                    ->sortable(),

                Tables\Columns\TextColumn::make('base_amount')
                    ->label('مبلغ رزرو (تومان)')
                    ->numeric()
                    ->sortable()
                    ->summarize(Sum::make()->label('جمع کل')),

                Tables\Columns\TextColumn::make('commission_percent')
                    ->label('درصد')
                    ->suffix('%')
                    ->sortable(),

                Tables\Columns\TextColumn::make('commission_amount')
                    ->label('مبلغ پورسانت (تومان)')
                    ->numeric()
                    ->sortable()
                    ->summarize(Sum::make()->label('جمع پورسانت')),

                Tables\Columns\TextColumn::make('status')
                    ->label('وضعیت تسویه')
                    ->badge()
                    ->formatStateUsing(fn (string $state) => match ($state) {
                        'paid' => 'تسویه شده',
                        'cancelled' => 'لغو شده',
                        default => 'در انتظار تسویه',
                    })
                    ->color(fn (string $state) => match ($state) {
                        'paid' => 'success',
                        'cancelled' => 'danger',
                        default => 'warning',
                    }),

                Tables\Columns\TextColumn::make('paid_at')
                    ->label('تاریخ تسویه')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),

                Tables\Columns\TextColumn::make('note')
                    ->label('توضیحات')
                    ->limit(30)
                    ->toggleable(isToggledHiddenByDefault: true),

                Tables\Columns\TextColumn::make('created_at')
                    ->label('تاریخ ثبت')
                    ->dateTime()
                    ->sortable(),
            ])
            ->defaultSort('id', 'desc')
            ->filters([
                Tables\Filters\SelectFilter::make('status')
                    ->label('وضعیت تسویه')
                    ->options([
                        'pending' => 'در انتظار تسویه',
                        'paid' => 'تسویه شده',
                        'cancelled' => 'لغو شده',
                    ]),

                Tables\Filters\SelectFilter::make('reservation_type')
                    ->label('نوع رزرو')
                    ->options([
                        'accommodation' => 'اقامتگاه',
                        'tour' => 'تور',
                    ]),

                Tables\Filters\SelectFilter::make('head_id')
                    ->label('سرشاخه')
                    ->relationship('head', 'name')
                    ->searchable()
                    ->preload()
                    ->visible(fn () => static::isSuperAdmin()),

                Tables\Filters\SelectFilter::make('province_id')
                    ->label('استان')
                    ->relationship('province', 'name')
                    ->searchable()
                    ->preload(),

                Tables\Filters\Filter::make('created_at')
                    ->label('بازه تاریخ ثبت')
                    ->form([
                        Forms\Components\DatePicker::make('from')->label('از تاریخ'),
                        Forms\Components\DatePicker::make('until')->label('تا تاریخ'),
                    ])
                    ->query(function (Builder $query, array $data): Builder {
                        return $query
                            ->when($data['from'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '>=', $date))
                            ->when($data['until'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '<=', $date));
                    }),
            ])
            ->actions([
                Tables\Actions\Action::make('mark_paid')
                    ->label('ثبت تسویه')
                    ->icon('heroicon-o-check-circle')
                    ->color('success')
                    ->form([
                        Forms\Components\TextInput::make('note')
                            ->label('شماره پیگیری / توضیحات تسویه')
                            ->maxLength(255),
                    ])
                    ->visible(fn (HeadCommission $record) => $record->status === 'pending' && static::isSuperAdmin())
                    ->action(function (HeadCommission $record, array $data) {
                        $record->update([
                            'status' => 'paid',
                            'paid_at' => now(),
                            'note' => $data['note'] ?: $record->note,
                        ]);
                    }),

                Tables\Actions\EditAction::make()
                    ->label('ویرایش')
                    ->visible(fn () => static::isSuperAdmin()),

                Tables\Actions\DeleteAction::make()
                    ->label('حذف')
                    ->visible(fn () => static::isSuperAdmin()),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\BulkAction::make('export_selected_xlsx')
                        ->label('خروجی اکسل مستقیم (.xlsx) موارد انتخاب‌شده')
                        ->icon('heroicon-o-document-arrow-down')
                        ->color('success')
                        ->action(fn (Collection $records) => static::exportXlsxResponse($records)),

                    Tables\Actions\BulkAction::make('export_selected')
                        ->label('خروجی اکسل (CSV) موارد انتخاب‌شده')
                        ->icon('heroicon-o-arrow-down-tray')
                        ->action(fn (Collection $records) => static::exportCsvResponse($records)),

                    Tables\Actions\BulkAction::make('bulk_mark_paid')
                        ->label('ثبت تسویه گروهی')
                        ->icon('heroicon-o-check-badge')
                        ->color('success')
                        ->requiresConfirmation()
                        ->visible(fn () => static::isSuperAdmin())
                        ->action(function (Collection $records) {
                            $records->where('status', 'pending')->each(function (HeadCommission $record) {
                                $record->update([
                                    'status' => 'paid',
                                    'paid_at' => now(),
                                ]);
                            });
                        }),

                    Tables\Actions\DeleteBulkAction::make()
                        ->label('حذف گروهی')
                        ->visible(fn () => static::isSuperAdmin()),
                ]),
            ]);
    }

    public static function exportXlsxResponse(iterable $records)
    {
        $filename = 'head-commissions-' . now()->format('Y-m-d-His') . '.xlsx';
        $headers = [
            'شناسه',
            'سرشاخه',
            'استان',
            'نوع رزرو',
            'کد رزرو',
            'مبلغ رزرو (تومان)',
            'درصد پورسانت',
            'مبلغ پورسانت (تومان)',
            'وضعیت تسویه',
            'تاریخ تسویه',
            'توضیحات',
            'تاریخ ثبت',
        ];

        $rows = [];
        foreach ($records as $row) {
            $typeLabel = $row->reservation_type === 'accommodation' ? 'اقامتگاه' : 'تور';
            $statusLabel = match ($row->status) {
                'paid' => 'تسویه شده',
                'cancelled' => 'لغو شده',
                default => 'در انتظار تسویه',
            };

            $rows[] = [
                (int) $row->id,
                $row->head?->name ?? '-',
                $row->province?->name ?? '-',
                $typeLabel,
                (int) $row->reservation_id,
                (int) $row->base_amount,
                (float) $row->commission_percent,
                (int) $row->commission_amount,
                $statusLabel,
                $row->paid_at ? $row->paid_at->format('Y-m-d H:i') : '-',
                $row->note ?? '',
                $row->created_at ? $row->created_at->format('Y-m-d H:i') : '-',
            ];
        }

        return \App\Services\SimpleXlsxExporter::download($filename, $headers, $rows);
    }

    public static function exportCsvResponse(iterable $records)
    {
        $filename = 'head-commissions-' . now()->format('Y-m-d-His') . '.csv';

        return response()->streamDownload(function () use ($records) {
            $handle = fopen('php://output', 'w');
            // UTF-8 BOM for proper Persian rendering in Excel
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'شناسه',
                'سرشاخه',
                'استان',
                'نوع رزرو',
                'کد رزرو',
                'مبلغ رزرو (تومان)',
                'درصد پورسانت',
                'مبلغ پورسانت (تومان)',
                'وضعیت تسویه',
                'تاریخ تسویه',
                'توضیحات',
                'تاریخ ثبت',
            ]);

            foreach ($records as $row) {
                $typeLabel = $row->reservation_type === 'accommodation' ? 'اقامتگاه' : 'تور';
                $statusLabel = match ($row->status) {
                    'paid' => 'تسویه شده',
                    'cancelled' => 'لغو شده',
                    default => 'در انتظار تسویه',
                };

                fputcsv($handle, [
                    $row->id,
                    $row->head?->name ?? '-',
                    $row->province?->name ?? '-',
                    $typeLabel,
                    $row->reservation_id,
                    $row->base_amount,
                    $row->commission_percent,
                    $row->commission_amount,
                    $statusLabel,
                    $row->paid_at ? $row->paid_at->format('Y-m-d H:i') : '-',
                    $row->note ?? '',
                    $row->created_at ? $row->created_at->format('Y-m-d H:i') : '-',
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListHeadCommissions::route('/'),
            'create' => Pages\CreateHeadCommission::route('/create'),
            'edit' => Pages\EditHeadCommission::route('/{record}/edit'),
        ];
    }
}
