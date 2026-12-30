<?php

namespace App\Filament\Resources\Organization;

use App\Enums\OrganizationLevel;
use App\Models\Location\Province;
use App\Models\Organization\Organization;
use BezhanSalleh\FilamentShield\Contracts\HasShieldPermissions;
use CodeWithDennis\SimpleAlert\Components\Forms\SimpleAlert;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Model;

class OrganizationResource extends Resource implements HasShieldPermissions
{
    use \App\Traits\HasShieldPermissions;

    protected static ?string $model = Organization::class;

    protected static ?string $navigationIcon = 'heroicon-o-building-office-2';

    public static function getNavigationGroup(): ?string
    {
        return __('Organizational information');
    }

    public static function getNavigationLabel(): string
    {
        return __('Organizational specification');
    }

    public static function getPluralLabel(): ?string
    {
        return __('Organizations');
    }

    public static function getLabel(): ?string
    {
        return __('Organization');
    }

    public static function form(Form $form): Form
    {
        return $form->schema([
            SimpleAlert::make('organizations')
                ->title(__('Create accounts for all companies and organizations you are associated with'))
                ->description(__('In its subcategories, first enter the name and logo of the organization and then complete information such as phone, fax, related industry, number of personnel and address. You can also add different subcategories of the organization by clicking the "Save" button and enter the information about each subcategory. This section will help you to have a comprehensive and up-to-date database of all organizations and subcategories related to your business. This information will be used in menus that require access levels up to the record level, organizational level and its subcategories.'))
                ->info()
                ->columnSpanFull(),

            Forms\Components\Tabs::make(__('Organization Details'))->tabs([
                Forms\Components\Tabs\Tab::make(__('Organizational information'))->schema([
                    Forms\Components\FileUpload::make('logo')->inlineLabel()->avatar()->imageEditor(),
                    Forms\Components\FileUpload::make('icon')->inlineLabel()->avatar()->imageEditor(),
                    Forms\Components\TextInput::make('name')->inlineLabel()->required(),
                    Forms\Components\TextInput::make('slug')->inlineLabel()->required()->disabled(fn (?string $operation, ?Model $record) => $operation === 'edit'),
                    Forms\Components\TextInput::make('tel')->inlineLabel()->tel()->numeric(),
                    Forms\Components\TextInput::make('fax')->inlineLabel()->numeric(),
                    Forms\Components\Textarea::make('address')->inlineLabel()->columnSpanFull(),
                ])->columns(),
                Forms\Components\Tabs\Tab::make(__('سطح و سلسله‌مراتب'))->schema([
                    Forms\Components\Select::make('level')
                        ->label(__('سطح سازمانی'))
                        ->options(OrganizationLevel::class)
                        ->searchable()
                        ->preload()
                        ->placeholder(__('انتخاب سطح'))
                        ->live()
                        ->afterStateUpdated(fn (Forms\Set $set) => $set('parent_id', null)),
                    Forms\Components\Select::make('parent_id')
                        ->label(__('سازمان والد'))
                        ->options(function (Forms\Get $get, ?Model $record) {
                            return static::getParentOptions($get('level'), $record?->getKey());
                        })
                        ->searchable()
                        ->preload()
                        ->placeholder(__('سازمان والد ندارد'))
                        ->live(),
                    Forms\Components\Select::make('province_id')
                        ->label(__('استان'))
                        ->relationship('province', 'name')
                        ->searchable()
                        ->preload()
                        ->placeholder(__('انتخاب استان')),
                    Forms\Components\TextInput::make('code')
                        ->label(__('کد سازمان'))
                        ->maxLength(50)
                        ->placeholder('مثال: ORG-001'),
                    Forms\Components\TextInput::make('order')
                        ->label(__('ترتیب نمایش'))
                        ->numeric()
                        ->default(0)
                        ->minValue(0),
                    Forms\Components\Toggle::make('is_active')
                        ->label(__('وضعیت فعال'))
                        ->default(true)
                        ->inline(false),
                ])->columns(2),
            ])->columnSpanFull(),
        ]);
    }

    /**
     * @return array<int|string, string>
     */
    protected static function getParentOptions(OrganizationLevel|string|null $level, ?int $currentRecordId): array
    {
        if (! $level) {
            return [];
        }

        $levelValue = $level instanceof OrganizationLevel ? $level->value : $level;

        $baseQuery = Organization::query()
            ->when($currentRecordId, fn ($q) => $q->whereKeyNot($currentRecordId))
            ->where('is_active', true)
            ->orderBy('order')
            ->orderBy('name');

        return match ($levelValue) {
            OrganizationLevel::HEADQUARTERS->value => $baseQuery
                ->pluck('name', 'id')
                ->all(),
            OrganizationLevel::PROVINCIAL->value => $baseQuery
                ->whereIn('level', [
                    OrganizationLevel::HEADQUARTERS->value,
                ])
                ->pluck('name', 'id')
                ->all(),
            OrganizationLevel::COUNTY->value => $baseQuery
                ->where('level', OrganizationLevel::PROVINCIAL->value)
                ->pluck('name', 'id')
                ->all(),
            OrganizationLevel::BRANCH->value => $baseQuery
                ->whereIn('level', [
                    OrganizationLevel::PROVINCIAL->value,
                    OrganizationLevel::COUNTY->value,
                ])
                ->pluck('name', 'id')
                ->all(),
            default => $baseQuery->pluck('name', 'id')->all(),
        };
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\ImageColumn::make('logo')
                    ->label(__('لوگو'))
                    ->circular()
                    ->defaultImageUrl(fn ($record) => 'https://ui-avatars.com/api/?name='.urlencode($record->name ?? '').'&color=7F9CF5&background=EBF4FF')
                    ->size(40),
                Tables\Columns\TextColumn::make('name')
                    ->label(__('نام سازمان'))
                    ->searchable()
                    ->sortable()
                    ->description(fn ($record) => $record->code ? "کد: {$record->code}" : null)
                    ->weight('medium'),
                Tables\Columns\TextColumn::make('level')
                    ->label(__('سطح سازمانی'))
                    ->badge()
                    ->sortable()
                    ->formatStateUsing(fn ($state) => $state?->getLabel() ?? '—')
                    ->color(fn ($state) => match (true) {
                        $state === OrganizationLevel::HEADQUARTERS => 'success',
                        $state === OrganizationLevel::PROVINCIAL => 'warning',
                        $state === OrganizationLevel::COUNTY => 'info',
                        default => 'gray',
                    }),
                Tables\Columns\TextColumn::make('parent.name')
                    ->label(__('سازمان والد'))
                    ->searchable()
                    ->toggleable()
                    ->placeholder('—')
                    ->limit(30),
                Tables\Columns\TextColumn::make('province.name')
                    ->label(__('استان'))
                    ->searchable()
                    ->toggleable()
                    ->placeholder('—'),
                Tables\Columns\TextColumn::make('personnel_count')
                    ->label(__('تعداد پرسنل'))
                    ->numeric()
                    ->sortable()
                    ->toggleable()
                    ->alignCenter()
                    ->placeholder('0'),
                Tables\Columns\IconColumn::make('is_active')
                    ->label(__('وضعیت'))
                    ->boolean()
                    ->sortable()
                    ->alignCenter()
                    ->trueIcon('heroicon-o-check-circle')
                    ->falseIcon('heroicon-o-x-circle')
                    ->trueColor('success')
                    ->falseColor('danger'),
                Tables\Columns\TextColumn::make('tel')
                    ->label(__('تلفن'))
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true)
                    ->placeholder('—'),
                Tables\Columns\TextColumn::make('created_at')
                    ->label(__('تاریخ ایجاد'))
                    ->dateTime('Y/m/d H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('level')
                    ->label(__('سطح سازمانی'))
                    ->options(OrganizationLevel::class)
                    ->multiple()
                    ->placeholder(__('همه سطوح')),
                Tables\Filters\SelectFilter::make('province_id')
                    ->label(__('استان'))
                    ->relationship('province', 'name')
                    ->searchable()
                    ->preload()
                    ->placeholder(__('همه استان‌ها')),
                Tables\Filters\TernaryFilter::make('is_active')
                    ->label(__('وضعیت'))
                    ->placeholder(__('همه'))
                    ->trueLabel(__('فقط فعال'))
                    ->falseLabel(__('فقط غیرفعال')),
                Tables\Filters\TernaryFilter::make('parent_id')
                    ->label(__('سلسله مراتب'))
                    ->placeholder(__('همه'))
                    ->trueLabel(__('فقط زیرمجموعه‌ها'))
                    ->falseLabel(__('فقط سازمان‌های اصلی'))
                    ->queries(
                        true: fn ($q) => $q->whereNotNull('parent_id'),
                        false: fn ($q) => $q->whereNull('parent_id'),
                    ),
            ])
            ->defaultSort('order', 'asc')
            ->striped()
            ->emptyStateHeading(__('سازمانی یافت نشد'))
            ->emptyStateDescription(__('برای شروع، یک سازمان جدید ایجاد کنید'))
            ->emptyStateIcon('heroicon-o-building-office-2');
    }

    public static function getPages(): array
    {
        return [
            'index' => OrganizationResource\Pages\ListOrganizations::route('/'),
            'create' => OrganizationResource\Pages\CreateOrganization::route('/create'),
            'edit' => OrganizationResource\Pages\EditOrganization::route('/{record}/edit'),
        ];
    }

    public static function canCreate(): bool
    {
        return true;
    }

    public static function canDeleteAny(): bool
    {
        return false;
    }
}
