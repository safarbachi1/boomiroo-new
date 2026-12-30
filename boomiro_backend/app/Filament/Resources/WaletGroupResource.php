<?php

namespace App\Filament\Resources;

use App\Filament\Resources\WaletGroupResource\Pages;
use App\Filament\Resources\WaletGroupResource\RelationManagers;
use App\Models\Passenger;
use App\Models\PassengerWalletTransactions;
use Filament\Forms;
use Filament\Forms\Components\Hidden;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;
use Illuminate\Support\Facades\DB;
use SebastianBergmann\CodeCoverage\Driver\Selector;

class WaletGroupResource extends Resource
{
    protected static ?string $model = PassengerWalletTransactions::class;
    protected static ?string $pluralLabel = 'شارژ گروهی کیف پول کاربران';
    protected static ?int $sort =2;
    protected static ?string $navigationGroup='تراکنش ها';
    protected static ?string $label = 'شارژ گروهی کیف پول کاربران';
    protected static ?string $modelLabel = 'شارژ گروهی کیف پول کاربران';
    protected static ?string $navigationLabel = 'شارژ گروهی کیف پول کاربران';
    protected static ?string $navigationIcon = 'heroicon-o-credit-card';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Select::make('passengers')
                ->label('کاربران')
                ->multiple()
                ->options(function () {
                    // دریافت سازمان‌های مربوط به کاربر وارد شده
                    $userOrganizationStructures = auth()->user()->getCurrentUserOrganizationalStructure();
                    if (array_key_exists(1, $userOrganizationStructures)) {
                        // گرفتن همه کاربران با وضعیت فعال (state = 1)
                        $personnels = Passenger::where('state', 1)->get();
                    } else {
                        // فیلتر کاربران بر اساس سازمان‌های کاربر
                        $personnels = Passenger::where('state', 1)
                            ->whereIn('organization_structure_id', array_keys($userOrganizationStructures))  // فیلتر بر اساس سازمان‌های کاربر
                            ->get();
                    }

                    $personnels_array = [];
                    $personnels->map(function ($item) use (&$personnels_array) {
                        $personnels_array[$item->id] = $item->full_name . ' (' . $item->mobile . ')';
                    });

                    return $personnels_array;
                })
                ->hintActions([
                    Forms\Components\Actions\Action::make('select_all')
                        // زمانی که همه کاربران نمایش داده می‌شوند، این گزینه مخفی نمی‌شود
                        ->hidden(fn(Forms\Components\Component $component) => count($component->getState()) == Passenger::where('state', 1)->count())
                        ->action(function (Forms\Components\Component $component) {
                            // اگر کاربر در سازمان‌های خاص است، فقط اعضای همان سازمان‌ها را انتخاب می‌کنیم
                            $user_organizational_structure = auth()->user()->getCurrentUserOrganizationalStructure();
                            if (array_key_exists(4, $user_organizational_structure)) {
                                // انتخاب همه کاربران
                                $component->state(Passenger::where('state', 1)->pluck('id')->toArray());
                            } else {
                                // فقط کاربران از سازمان‌های مرتبط با کاربر انتخاب می‌شوند
                                $component->state(Passenger::where('state', 1)
                                    ->whereIn('organization_structure_id', array_keys($user_organizational_structure))
                                    ->pluck('id')
                                    ->toArray());
                            }
                        }),

                    Forms\Components\Actions\Action::make('delete_selected')
                        ->label(__('Delete Selected'))
                        ->hidden(fn(Forms\Components\Component $component) => empty($component->getState()))
                        ->action(fn(Forms\Components\Component $component) => $component->state([]))  // حذف انتخاب‌های شده
                ])

                ->required()
                ->placeholder('انتخاب کاربران'),

            Forms\Components\Select::make('type')
                ->label('نوع تراکنش')
                ->options([
                    1 => 'شارژ',
                    2 => 'کسر',
                ])
                ->required(),

            Forms\Components\TextInput::make('amount')
                ->label('مبلغ')
                ->type('number')
                ->suffix('تومان')
                ->required(),

            Forms\Components\TextInput::make('description')
                ->label('توضیحات'),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                //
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
            'index' =>  Pages\CreateBulkTransaction::route('/'),
            'edit' => Pages\EditWaletGroup::route('/{record}/edit'),
        ];
    }
}
