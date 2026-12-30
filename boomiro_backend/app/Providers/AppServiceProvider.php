<?php

namespace App\Providers;

use App\Models\Organization\Organization;
use Filament\Actions\MountableAction;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Field;
use Filament\Forms\Components\Placeholder;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Infolists\Components\Entry;
use Filament\Support\Colors\Color;
use Filament\Support\Facades\FilamentColor;
use Filament\Support\Facades\FilamentView;
use Filament\Tables\Columns\Column;
use Filament\Tables\Filters\BaseFilter;
use Filament\Tables\Filters\QueryBuilder\Constraints\Constraint;
use Filament\Tables\Table;
use Filament\View\PanelsRenderHook;
use Illuminate\Support\ServiceProvider;
use Illuminate\View\View;
use Illuminate\Support\Facades;
use Filament\Actions\Exports\Exporter as BaseExporter;
use Filament\Tables;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\Route;
use App\Models\Accommodation;
use App\Models\Tour;
use App\Observers\AccommodationAnnouncementObserver;
use App\Observers\AccommodationObserver;
use App\Observers\TourAnnouncementObserver;
use Dedoc\Scramble\Scramble;
use Filament\Facades\Filament;
use Laravel\Octane\Events\RequestHandled;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\URL;


// Import Events
use App\Events\UserRegistered;
use App\Events\BoombanRegistered;
use App\Events\ReservationCreated;
use App\Events\ReservationApproved;
use App\Events\ReservationRejected;
use App\Events\ReservationCancelled;
use App\Events\ReservationDateChanged;
use App\Events\ReservationFinalized;
use App\Events\PaymentSucceeded;
use App\Events\PaymentFailed;
use App\Events\DocumentsUploaded;
use App\Events\DocumentsApproved;
use App\Events\DocumentsRejected;
use App\Events\ListingCreated;
use App\Events\ListingDeactivated;
use App\Events\SupportTicketCreated;
use App\Events\ReservationReminderTriggered;

// Import Listeners
use App\Listeners\NotifyAdminOnUserRegistered;
use App\Listeners\NotifyGuestOnUserRegistered;
use App\Listeners\NotifyProvinceAgentOnUserRegistered;
use App\Listeners\NotifyBoombaanOnRegistered;
use App\Listeners\NotifyAdminOnBoombaanRegistered;
use App\Listeners\NotifyProvinceAgentOnBoombaanRegistered;
use App\Listeners\NotifyGuestOnReservationCreated;
use App\Listeners\NotifyBoombaanOnReservationCreated;
use App\Listeners\NotifyAdminOnReservationCreated;
use App\Listeners\NotifyProvinceAgentOnReservationCreated;
use App\Listeners\NotifyAdminOnReservationApproved;
use App\Listeners\NotifyAdminOnReservationRejected;
use App\Listeners\NotifyGuestOnReservationApproved;
use App\Listeners\NotifyGuestOnReservationRejected;
use App\Listeners\NotifyProvinceAgentOnReservationApproved;
use App\Listeners\NotifyProvinceAgentOnReservationRejected;
use App\Listeners\NotifyGuestOnReservationCancelled;
use App\Listeners\NotifyAdminOnReservationCancelled;
use App\Listeners\NotifyProvinceAgentOnReservationCancelled;
use App\Listeners\NotifyGuestOnReservationDateChanged;
use App\Listeners\NotifyAdminOnReservationDateChanged;
use App\Listeners\NotifyProvinceAgentOnReservationDateChanged;
use App\Listeners\NotifyAdminOnPaymentSucceeded;
use App\Listeners\NotifyAdminOnPaymentFailed;
use App\Listeners\NotifyGuestOnPaymentSucceeded;
use App\Listeners\NotifyGuestOnPaymentFailed;
use App\Listeners\NotifyBoombaanOnPaymentSucceeded;
use App\Listeners\NotifyProvinceAgentOnPaymentSucceeded;
use App\Listeners\NotifyGuestOnReservationFinalized;
use App\Listeners\NotifyBoombaanOnReservationFinalized;
use App\Listeners\NotifyAdminOnReservationFinalized;
use App\Listeners\NotifyProvinceAgentOnReservationFinalized;
use App\Listeners\NotifyGuestOnReservationReminder;
use App\Listeners\NotifyBoombaanOnReservationReminder;
use App\Listeners\NotifyAdminOnListingCreated;
use App\Listeners\NotifyProvinceAgentOnListingCreated;
use App\Listeners\NotifyBoombaanOnListingCreated;
use App\Listeners\NotifyBoombaanOnListingDeactivated;
use App\Listeners\NotifyProvinceAgentOnListingDeactivated;
use App\Listeners\NotifyGuestOnDocumentsUploaded;
use App\Listeners\NotifyAdminOnDocumentsUploaded;
use App\Listeners\NotifyProvinceAgentOnDocumentsUploaded;
use App\Listeners\NotifyGuestOnDocumentsApproved;
use App\Listeners\NotifyGuestOnDocumentsRejected;
use App\Listeners\NotifyAdminOnDocumentsApproved;
use App\Listeners\NotifyProvinceAgentOnDocumentsApproved;
use App\Listeners\NotifyAdminOnDocumentsRejected;
use App\Listeners\NotifyProvinceAgentOnDocumentsRejected;
use App\Listeners\NotifyAdminOnSupportTicketCreated;
use App\Listeners\NotifyProvinceAgentOnSupportTicketCreated;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        require_once(app_path('Support/Helpers.php'));
        Scramble::ignoreDefaultRoutes();
        
    }

    public function boot(): void
    {
        
        Accommodation::observe(AccommodationAnnouncementObserver::class);
        Tour::observe(TourAnnouncementObserver::class);
        \App\Models\Passenger::observe(\App\Observers\PassengerRoleObserver::class);
        \App\Models\InstallmentPayment::observe(\App\Observers\InstallmentPaymentObserver::class);
        // Enable force https
        if (config('app.env', 'production') !== 'local') {
            URL::forceScheme('https');
            // if (app()->bound('octane')) {
            //     Event::listen(RequestHandled::class, function ($event) {
            //         // Clear any cached CSRF tokens
            //         if (app()->bound('session')) {
            //             session()->regenerateToken();
            //         }
            //     });
            // }
        }
        FilamentView::registerRenderHook(
            PanelsRenderHook::RESOURCE_PAGES_LIST_RECORDS_TABLE_AFTER,
                        fn(): View => view('table-scroller'),
        );
        FilamentView::registerRenderHook(
            'resource.relation-manager.end',
            fn(): View => view('table-scroller'),
        );
        Route::prefix('api')
            ->middleware('api')
            ->group(base_path('routes/api.php'));
        $this->configureComponents();

        FilamentColor::register([
            'fuchsia' => Color::Fuchsia,
            'cyan'    => Color::Cyan,
            'teal'    => Color::Teal,
            'purple'  => Color::Violet,
            'yellow'  => Color::Yellow,
            'orange'  => Color::Orange,
            'stone'   => Color::Stone
        ]);
    }


    public function configureComponents(): void
    {
        foreach ([Field::class, BaseFilter::class, Entry::class, Placeholder::class, Column::class, MountableAction::class, Constraint::class] as $component) {
            $component::configureUsing(fn($c) => $c->translateLabel());
        }

        foreach ([Column::class, Entry::class] as $component) {
            $component::configureUsing(fn($c) => $c->placeholder(__('No Data')));
        }

        Table::configureUsing(function (Table $component) {
            $component
                ->striped()
                ->defaultSort('created_at', 'desc')
                ->groupingSettingsInDropdownOnDesktop()
                ->groupingDirectionSettingHidden()
                ->defaultPaginationPageOption(50)
                ->actions([
                    Tables\Actions\ActionGroup::make([
                        Tables\Actions\EditAction::make(),
                        Tables\Actions\ViewAction::make(),

                        Tables\Actions\ActionGroup::make([
                            Tables\Actions\DeleteAction::make(),
                            Tables\Actions\ForceDeleteAction::make(),
                        ])->dropdown(false)
                    ])
                ])
                ->bulkActions([
                    Tables\Actions\BulkActionGroup::make([
                        Tables\Actions\DeleteBulkAction::make(),
                        // Tables\Actions\ForceDeleteBulkAction::make(),
                        Tables\Actions\RestoreBulkAction::make()
                        ->visible(fn() => auth()->user()->hasRole('super_admin')),
                    ])
                ]);
        });
        Table::configureUsing(function (Table $component) {

    // استخراج نام همه ستون‌ها
    $columnNames = array_map(fn($col) => $col->getName(), $component->getColumns());
    
    // اگر ستون created_at وجود داشت → سورت اعمال کن
    if (in_array('created_at', $columnNames, true)) {
        $component->defaultSort('created_at', 'desc');
    }

});

        Table::configureUsing(function (Table $component) {
            if ($component->hasAction('export')) {
                return;
            }

            if (! $exporterClass = $this->resolveTableExporterClass($component)) {
                return;
            }

            $component->pushHeaderActions([
                Tables\Actions\ExportAction::make()
                    ->label(' اکسل خروجی')
                    ->color('success')
                    ->icon('heroicon-o-arrow-down-tray')
                    ->exporter($exporterClass),
            ]);
            $component->pushBulkActions([
                    Tables\Actions\ExportBulkAction::make('bulk_export')
                        ->label('خروجی اکسل انتخاب‌شده‌ها')
                        ->icon('heroicon-o-arrow-down-tray')
                        ->exporter($exporterClass)
                        ->color('success')
                        ->deselectRecordsAfterCompletion(),
            ]);
            
        }, isImportant: true);

        Section::configureUsing(fn($component) => $component->compact());
        DatePicker::configureUsing(fn($component) => $component->jalali()->default(now())->prefixIcon('heroicon-o-calendar-days'));
        DateTimePicker::configureUsing(fn($component) => $component->default(now())->prefixIcon('heroicon-o-calendar-days'));
        Column::configureUsing(fn($component) => $component->toggleable()->alignCenter());
        TextInput::configureUsing(fn($component) => $component->maxLength(255));
        Select::configureUsing(fn($component) => $component->native(false)->searchable()->preload());

        Tables\Columns\TextColumn::configureUsing(function ($component) {
            if (in_array($component->getName(), ['published_at', 'created_at', 'updated_at', 'deleted_at', 'email_verified_at', 'mobile_verified_at', 'last_login'])) {
                $component->jalaliDateTime();
            }
        });
    }

    private function resolveTableExporterClass(Table $table): ?string
    {
        $livewire = $table->getLivewire();

        if (! $livewire) {
            return null;
        }

        if (method_exists($livewire, 'getTableExporterClass')) {
            $exporterClass = $livewire->getTableExporterClass();

            if ($this->isValidExporterClass($exporterClass)) {
                return $exporterClass;
            }
        }

        if (method_exists($livewire, 'getResource')) {
            $resourceClass = $livewire::getResource();

            if (is_string($resourceClass) && class_exists($resourceClass)) {
                if (method_exists($resourceClass, 'getExporter')) {
                    $exporterClass = $resourceClass::getExporter();

                    if ($this->isValidExporterClass($exporterClass)) {
                        return $exporterClass;
                    }
                }

                if (method_exists($resourceClass, 'getModel')) {
                    if ($exporterClass = $this->exporterClassFromModel($resourceClass::getModel())) {
                        return $exporterClass;
                    }
                }
            }
        }

        if (method_exists($livewire, 'getRelationship')) {
            $relationship = $livewire->getRelationship();

            $relatedModel = method_exists($relationship, 'getModel')
                ? $relationship->getModel()
                : ($relationship->getRelated() ?? null);

            if (is_object($relatedModel)) {
                if ($exporterClass = $this->exporterClassFromModel($relatedModel::class)) {
                    return $exporterClass;
                }
            }
        }

        return null;
    }

    private function exporterClassFromModel(?string $modelClass): ?string
    {
        if (! is_string($modelClass) || $modelClass === '') {
            return null;
        }

        $exporterClass = 'App\\Filament\\Exports\\' . class_basename($modelClass) . 'Exporter';

        return class_exists($exporterClass) ? $exporterClass : null;
    }

    private function isValidExporterClass(?string $class): bool
    {
        return is_string($class)
            && class_exists($class)
            && is_subclass_of($class, BaseExporter::class);
    }
}
