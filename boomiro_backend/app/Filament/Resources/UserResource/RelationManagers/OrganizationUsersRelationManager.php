<?php

namespace App\Filament\Resources\UserResource\RelationManagers;

use App\Models\Location\City;
use App\Models\Location\Province;
use App\Models\Organization\Organization;
use App\Models\Organization\OrganizationUser;
use App\Models\Organization\OrganizationUserCity;
use App\Models\Organization\OrganizationUserProvince;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Support\Facades\Auth;

class OrganizationUsersRelationManager extends RelationManager
{
    protected static string $relationship = 'organizationUsers';

    protected static ?string $recordTitleAttribute = 'organization.name';

    public static function getTitle(\Illuminate\Database\Eloquent\Model $ownerRecord, string $pageClass): string
    {
        return __('سازمان‌ها و محدوده دسترسی (استان/شهر)');
    }

    public function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Select::make('organization_id')
                    ->label(__('سازمان'))
                    ->options(function () {
                        $user = Auth::user();
                        if ($user && method_exists($user, 'hasRole') && $user->hasRole('super_admin')) {
                            return Organization::query()
                                ->orderBy('name')
                                ->pluck('name', 'id');
                        }
                        return Organization::query()
                            ->orderBy('name')
                            ->pluck('name', 'id');
                    })
                    ->searchable()
                    ->preload()
                    ->required()
                    ->live()
                    ->afterStateUpdated(function (Forms\Set $set) {
                        $set('provinces', []);
                        $set('cities', []);
                    }),
                Forms\Components\Select::make('provinces')
                    ->label(__('استان‌های قابل دسترسی'))
                    ->multiple()
                    ->options(Province::query()->orderBy('name')->pluck('name', 'id'))
                    ->searchable()
                    ->preload()
                    ->live(),
                Forms\Components\Select::make('cities')
                    ->label(__('شهرستان‌های قابل دسترسی'))
                    ->multiple()
                    ->options(function (Forms\Get $get) {
                        $provinceIds = $get('provinces') ?? [];
                        if (empty($provinceIds)) {
                            return City::query()->orderBy('name')->pluck('name', 'id');
                        }
                        return City::query()
                            ->whereIn('province_id', $provinceIds)
                            ->orderBy('name')
                            ->pluck('name', 'id');
                    })
                    ->searchable()
                    ->preload()
                    ->live(),
            ]);
    }

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('organization.name')
            ->columns([
                Tables\Columns\TextColumn::make('organization.name')
                    ->label(__('سازمان'))
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('provinces_list')
                    ->label(__('استان‌ها'))
                    ->getStateUsing(fn (OrganizationUser $record) => $record->provinces->map->province->pluck('name')->join('، '))
                    ->placeholder('—'),
                Tables\Columns\TextColumn::make('cities_list')
                    ->label(__('شهرستان‌ها'))
                    ->getStateUsing(fn (OrganizationUser $record) => $record->cities->map->city->pluck('name')->join('، '))
                    ->placeholder('—'),
            ])
            ->filters([
            ])
            ->headerActions([
                Tables\Actions\CreateAction::make()
                    ->label(__('افزودن سازمان'))
                    ->modalHeading(__('افزودن سازمان و محدوده دسترسی'))
                    ->modalWidth('2xl')
                    ->using(function (array $data): OrganizationUser {
                        $provinces = $data['provinces'] ?? [];
                        $cities = $data['cities'] ?? [];
                        unset($data['provinces'], $data['cities']);

                        $organizationUser = $this->getOwnerRecord()->organizationUsers()->create($data);

                        foreach ($provinces as $provinceId) {
                            OrganizationUserProvince::create([
                                'organization_user_id' => $organizationUser->id,
                                'province_id' => $provinceId,
                            ]);
                        }
                        foreach ($cities as $cityId) {
                            OrganizationUserCity::create([
                                'organization_user_id' => $organizationUser->id,
                                'city_id' => $cityId,
                            ]);
                        }

                        return $organizationUser;
                    }),
            ])
            ->actions([
                Tables\Actions\EditAction::make()
                    ->modalHeading(__('ویرایش سازمان و محدوده دسترسی'))
                    ->modalWidth('2xl')
                    ->fillForm(function (OrganizationUser $record): array {
                        return [
                            'organization_id' => $record->organization_id,
                            'provinces' => $record->provinces()->pluck('province_id')->toArray(),
                            'cities' => $record->cities()->pluck('city_id')->toArray(),
                        ];
                    })
                    ->using(function (OrganizationUser $record, array $data): OrganizationUser {
                        $provinces = $data['provinces'] ?? [];
                        $cities = $data['cities'] ?? [];
                        unset($data['provinces'], $data['cities']);

                        $record->update($data);
                        $record->provinces()->delete();
                        $record->cities()->delete();

                        foreach ($provinces as $provinceId) {
                            OrganizationUserProvince::create([
                                'organization_user_id' => $record->id,
                                'province_id' => $provinceId,
                            ]);
                        }
                        foreach ($cities as $cityId) {
                            OrganizationUserCity::create([
                                'organization_user_id' => $record->id,
                                'city_id' => $cityId,
                            ]);
                        }

                        return $record;
                    }),
                Tables\Actions\DeleteAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ])
            ->emptyStateHeading(__('هیچ سازمانی ثبت نشده'))
            ->emptyStateDescription(__('برای تعیین سازمان و محدوده دسترسی (استان/شهر) روی «افزودن سازمان» کلیک کنید.'))
            ->emptyStateIcon('heroicon-o-building-office-2');
    }
}
