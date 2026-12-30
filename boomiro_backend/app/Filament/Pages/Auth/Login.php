<?php

namespace App\Filament\Pages\Auth;

use App\Plugins\AuthUIEnhancerPlugin\Concerns\HasCustomLayout;
use DanHarrin\LivewireRateLimiting\Exceptions\TooManyRequestsException;
use Filament\Facades\Filament;
use Filament\Http\Responses\Auth\Contracts\LoginResponse;
use Filament\Models\Contracts\FilamentUser;
use Filament\Forms\Components\Component;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Pages\Auth\Login as BaseLogin;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class Login extends BaseLogin
{
    use HasCustomLayout;
    private const MAX_LOGIN_ATTEMPTS = 5;

    private const LOCKOUT_DECAY_SECONDS = 300; // 5 minutes

    public function authenticate(): ?LoginResponse
    {
        $key = $this->getRateLimitKey('authenticate');

        if (RateLimiter::tooManyAttempts($key, self::MAX_LOGIN_ATTEMPTS)) {
            $exception = new TooManyRequestsException(
                $this,
                'authenticate',
                request()->ip(),
                RateLimiter::availableIn($key),
            );
            $this->getRateLimitedNotification($exception)?->send();

            return null;
        }

        $data = $this->form->getState();

        if (! Filament::auth()->attempt($this->getCredentialsFromFormData($data), $data['remember'] ?? false)) {
            RateLimiter::hit($key, self::LOCKOUT_DECAY_SECONDS);
            $this->throwFailureValidationException();
        }

        $user = Filament::auth()->user();

        if (
            ($user instanceof FilamentUser) &&
            (! $user->canAccessPanel(Filament::getCurrentPanel()))
        ) {
            Filament::auth()->logout();
            $this->throwFailureValidationException();
        }

        $this->clearRateLimiter('authenticate');
        session()->regenerate();

        return app(LoginResponse::class);
    }

    protected function getRateLimitedNotification(TooManyRequestsException $exception): ?Notification
    {
        $seconds = $exception->secondsUntilAvailable;
        $minutes = (int) ceil($seconds / 60);

        $title = $minutes >= 1
            ? __('auth.admin_login_throttle_minutes', ['minutes' => $minutes])
            : __('auth.admin_login_throttle_seconds', ['seconds' => $seconds]);

        return Notification::make()
            ->title($title)
            ->danger();
    }
    protected function getForms(): array
    {
        return [
            'form' => $this->form(
                $this->makeForm()
                    ->schema([
                        $this->getMobileFormComponent(),
                        $this->getPasswordFormComponent(),
                        $this->getRememberFormComponent(),
                    ])
                    ->statePath('data'),
            ),
        ];
    }

    protected function getCredentialsFromFormData(array $data): array
    {
        $credentials = ['password' => $data['password']];
        $validator   = Validator::make(
            ['email' => $data['loginId']],
            ['email' => 'email']
        );

        $validator->passes()
            ? $credentials['email'] = $data['loginId']
            : $credentials['mobile'] = $data['loginId'];

        return $credentials;
    }

    protected function getMobileFormComponent(): Component
    {
        return TextInput::make('loginId')
            ->label(__('Mobile or Email'))
            ->required()
            ->autocomplete()
            ->autofocus()
            ->extraInputAttributes(['tabindex' => 1]);
    }

    protected function throwFailureValidationException(): never
    {
        throw ValidationException::withMessages([
            'data.loginId' => __('filament-panels::pages/auth/login.messages.failed'),
        ]);
    }
}
