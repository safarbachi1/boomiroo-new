<?php

namespace App\Filament\Resources\Organization\OrganizationResource\Widgets;

use App\Models\Organization\Structure;
use Filament\Forms\Components\TextInput;
use Filament\Support\Enums\MaxWidth;
use Illuminate\Database\Eloquent\Model;
use Livewire\Attributes\On;
use SolutionForest\FilamentTree\Actions\DeleteAction;
use SolutionForest\FilamentTree\Actions\EditAction;
use SolutionForest\FilamentTree\Actions\ViewAction;
use SolutionForest\FilamentTree\Widgets\Tree as BaseWidget;

class StructureWidget extends BaseWidget {

    protected static string $model           = Structure::class;
    protected static int    $maxDepth        = 10;
    protected bool          $enableTreeTitle = true;

    public function getTreeTitle(): ?string
    {
        return __('Organizational structure');
    }

    #[On('structure-updated')]
    public function updateTree(?array $list = null): array
    {
        return parent::updateTree($list);
    }

    protected function getFormSchema(): array
    {
        return [
            TextInput::make('title')->required(),
        ];
    }

    public function getTreeRecordIcon(?Model $record = null): ?string
    {
        return 'heroicon-o-building-office';
    }

    protected function getTreeActions(): array
    {
        return [
            ViewAction::make()->modalWidth(MaxWidth::Medium),
            EditAction::make()->modalWidth(MaxWidth::Medium),
            DeleteAction::make(),
        ];
    }
}