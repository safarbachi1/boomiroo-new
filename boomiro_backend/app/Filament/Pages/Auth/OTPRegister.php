<?php

namespace App\Filament\Pages\Auth;

use App\Forms\Components\OtpInput;
use App\Models\Otp;
use App\Models\User;
use App\Plugins\AuthUIEnhancerPlugin\Concerns\HasCustomLayout;
use App\Services\OtpService;
use DanHarrin\LivewireRateLimiting\Exceptions\TooManyRequestsException;
use Filament\Events\Auth\Registered;
use Filament\Facades\Filament;
use Filament\Forms\Components\Actions\Action;
use Filament\Forms\Components\Checkbox;
use Filament\Forms\Components\Hidden;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Wizard;
use Filament\Http\Responses\Auth\Contracts\RegistrationResponse;
use Filament\Notifications\Notification;
use Filament\Pages\Auth\Register;
use Filament\Forms\Components\Component;
use Filament\Support\Exceptions\Halt;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\HtmlString;
use Illuminate\Validation\ValidationException;

class OtpRegister extends Register
{
    use HasCustomLayout;

    protected ?string       $maxWidth = '2xl';
    protected OtpService    $otpService;

    public function __construct()
    {
        $this->otpService = app(OtpService::class);
    }

    protected function getForms(): array
    {
        return [
            'form' => $this->form(
                $this->makeForm()
                    ->schema([
                        Wizard::make([
                            Wizard\Step::make(__('Register'))->schema([
                                $this->getCompanyNameFormComponent(),
                                $this->getMobileFormComponent(),
                                $this->getPasswordFormComponent(),
                                $this->getPasswordConfirmationFormComponent(),
                                $this->getPrivacyPolicyFormComponent()
                            ])->afterValidation(fn($state) => $this->afterRegisterValidation($state)),
                            Wizard\Step::make(__('Mobile verification'))->schema([
                                $this->getOtpTokenFormComponent(),
                                $this->getOtpCodeFormComponent(),
                            ])
                        ])
                            ->skippable(false)
                            ->nextAction(fn(Action $action) => $action->label(__('Send otp')))
                            ->submitAction(new HtmlString(Blade::render(<<<BLADE
                                    <x-filament::button type="submit" size="sm" wire:submit="register">
                                        {{ __('Register') }}
                                    </x-filament::button>
                                BLADE
                            )))
                    ])
                    ->statePath('data'),
            ),
        ];
    }

    public function register(): ?RegistrationResponse
    {
        $this->handleRateLimit();

        $data = $this->form->getState();

        $user = User::query()->where('mobile', $data['mobile'])->first();

        $this->verifyOtp($data);

        event(new Registered($user));

        Filament::auth()->login($user);

        session()->regenerate();

        return app(RegistrationResponse::class);
    }

    protected function handleRegistration(array $data): Model
    {
        return $this->getUserModel()::firstOrCreate(
            ['mobile' => $data['mobile']],
            [
                'name'     => $data['name'],
                'password' => $data['password'],
            ]
        );
    }

    protected function afterRegisterValidation(array $data): void
    {
        $this->handleRateLimit();

        $user = $this->wrapInDatabaseTransaction(function () use ($data) {
            $this->callHook('beforeValidate');

            $this->callHook('afterValidate');

            $data = $this->mutateFormDataBeforeRegister($data);

            $this->callHook('beforeRegister');

            $user = $this->handleRegistration($data);

            $this->form->model($user)->saveRelationships();

            $this->callHook('afterRegister');

            return $user;
        });

        if (! $user) {
            throw new Halt();
        }

        $this->sendOtpCode($user, $data);
    }

    protected function sendOtpCode(User $user, $data): void
    {
        if (! $user->wasRecentlyCreated && ! $this->otpService->allowRequestOtp($user)) {
            Notification::make('too_many_requests')
                ->danger()
                ->title(__('Server Error'))
                ->body(__('Too Many Requests'))
                ->send();

            throw new Halt();
        }

        $otp = $this->otpService->create($user)->first();

        $this->otpService->sendOtp($otp->code, $otp->login_id);

        Notification::make('otp_sent')
            ->success()
            ->title(__('Success'))
            ->body(__('Otp code sent successfully to :mobile', ['mobile' => $user->mobile]))
            ->send();

        $this->form->fill([
            'token'                => $otp->token,
            'password'             => $data['password'],
            'passwordConfirmation' => $data['passwordConfirmation'],
            'privacy_policy'       => $data['privacy_policy'],
            'name'                 => $user->name,
            'mobile'               => $user->mobile
        ]);
    }

    public function verifyOtp(array $data): void
    {
        $otp = Otp::query()->notExpiredToken($data['token'])->first();

        if (
            ! $otp
            // ||
            // $otp->code != $data['otp']
        ) {
            Notification::make('invalid_code')
                ->danger()
                ->title(__('Error'))
                ->body(__('The given data was invalid.'))
                ->send();

           throw ValidationException::withMessages(['data.otp' => __('The given data was invalid.')]);
        }

        $this->otpService->markCodeAsUsed($otp);
    }

    protected function getFormActions(): array
    {
        return [];
    }

    protected function getCompanyNameFormComponent(): Component
    {
        return TextInput::make('name')
            ->label(__('Company name'))
            ->required()
            ->maxLength(255)
            ->autofocus();
    }

    protected function getMobileFormComponent(): Component
    {
        return TextInput::make('mobile')
            ->required()
            ->numeric()
            ->minLength(10)
            ->startsWith('09');
    }

    protected function getOtpCodeFormComponent(): Component
    {
        return OtpInput::make('otp')
            ->required()
            ->numberInput(6);
    }

    protected function getOtpTokenFormComponent(): Component
    {
        return Hidden::make('token')->required();
    }

    protected function getPrivacyPolicyFormComponent(): Component
    {
        return Checkbox::make('privacy_policy')
            ->accepted()
            ->label(__('Rules and regulations'))
            ->helperText(new HtmlString(view('components.privacy-policy')));
    }

    protected function handleRateLimit()
    {
        try {
            $this->rateLimit(2);
        } catch (TooManyRequestsException $exception) {
            $this->getRateLimitedNotification($exception)?->send();

            return null;
        }
    }
}
