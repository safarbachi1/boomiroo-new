<?php

namespace App\Filament\Resources\Organization\OrganizationResource\Pages;

use App\Filament\Resources\Organization\OrganizationResource;
use App\Filament\Resources\Organization\OrganizationResource\Widgets\StructureWidget;
use App\Models\Organization\Organization;
use App\Models\Organization\Structure;
use AymanAlhattami\FilamentContextMenu\Actions;
use AymanAlhattami\FilamentContextMenu\ContextMenuDivider;
use AymanAlhattami\FilamentContextMenu\Traits\PageHasContextMenu;
use CodeWithDennis\SimpleAlert\Components\Forms\SimpleAlert;
use Filament\Actions\CreateAction;
use Filament\Forms;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Pages\EditRecord;
use Filament\Support\Enums\MaxWidth;
use Illuminate\Database\Eloquent\Model;

class EditOrganization extends EditRecord
{
    use PageHasContextMenu;

    protected static string $resource                 = OrganizationResource::class;
    protected static bool   $shouldRegisterNavigation = true;

    public static function structureFormSchema(): array
    {
        return [
            Select::make('parent_id')->label(__('Parent'))
                ->inlineLabel()
                ->options(Structure::all()->pluck('title', 'id'))
                ->disableOptionWhen(fn(Forms\Get $get, string $value) => Structure::query()->findOrFail($value)->parent_id == $get('parent_id')),
            TextInput::make('title')->inlineLabel()->required(),
        ];
    }

    protected function getFooterWidgets(): array
    {
        return [
            StructureWidget::class
        ];
    }

    public function getContextMenuActions(): array
    {
        return [
            Actions\RefreshAction::make(),
            Actions\GoBackAction::make(),
            Actions\GoForwardAction::make(),
            ContextMenuDivider::make(),
            CreateAction::make('create_structure')
                ->label(__('Create structure'))
                ->model(Structure::class)
                ->form([TextInput::make('title')->required()])
                ->action(function (array $data) {
                    $this->getRecord()->structures()->create($data);
                    $this->dispatch('structure-updated');
                })
                ->link()
                ->icon('heroicon-o-plus')
                ->modalHeading(__('Create structure'))
                ->modalWidth(MaxWidth::Medium)
        ];
    }
}
