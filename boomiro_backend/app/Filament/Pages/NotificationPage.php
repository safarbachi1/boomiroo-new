<?php

namespace App\Filament\Pages;

use App\Jobs\NotificationSenderJob;
use App\Models\Location\Province;
use App\Models\Passenger;
use App\Models\SmsTemplate;
use App\Models\User;
use App\Services\NotificationRecipientResolver;
use Filament\Forms\Components\Actions;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Placeholder;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Form;
use Filament\Forms\Get;
use Filament\Forms\Set;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Support\Enums\MaxWidth;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\HtmlString;
use Illuminate\Support\Str;
use App\Traits\HasPageShield;


class NotificationPage extends Page
{
    use HasPageShield;

    public $date;

    public $message;

    public $gender;

    public $personnel;

    public $bale;

    public $telegram;

    public $sms;

    public $avanak;

    public $filament;

    public $email;

    public $sms_template_id;

    public $audience_types;

    public $province_id;

    public $passenger_ids;

    public array $sender = ['2000100030050'];

    /** @var array{passengers: \Illuminate\Support\Collection, users: \Illuminate\Support\Collection}|null */
    public ?array $previewRecipients = null;

    public bool $showSendConfirmModal = false;

    protected static string $view = 'filament.pages.notification-page';

    protected static ?string $title = 'اطلاع رسانی';

    protected static ?int $navigationSort = -2;

    public static function getNavigationGroup(): ?string
    {
        return __('سامانه اطلاع رسانی');
    }

    public static function getNavigationLabel(): string
    {
        return __('اطلاع رسانی');
    }

    public static function getPagePermission(): ?string
    {
        // بررسی اینکه آیا کاربر فعلی سوپر ادمین است یا خیر
        if (auth()->check() && auth()->user()->isSuperAdmin()) {
            return null; // null یعنی هیچ محدودیتی اعمال نشود و همه چیز قابل مشاهده باشد
        }

        $prefix = (string) config('filament-shield.permission_prefixes.page', 'page');
        return $prefix.'_'.class_basename(static::class);
    }

    public function openSendConfirmModal(): void
    {
        $form = $this->form->getState();

        if (! $this->validateAtLeastOneChannel($form)) {
            Notification::make()
                ->danger()
                ->title('انتخاب کانال ارسال')
                ->body('حداقل یک کانال ارسال (پیامک یا سامانه) را انتخاب کنید.')
                ->send();

            return;
        }

        if (blank($form['message'] ?? null)) {
            Notification::make()
                ->danger()
                ->title('متن پیام')
                ->body('متن پیام را وارد کنید.')
                ->send();

            return;
        }

        $form['personnel'] = array_values(array_filter((array) ($form['personnel'] ?? [])));
        $form['passenger_ids'] = array_values(array_filter((array) ($form['passenger_ids'] ?? [])));
        $form['audience_types'] = array_values(array_filter((array) ($form['audience_types'] ?? [])));
        $form['province_id'] = array_values(array_filter((array) ($form['province_id'] ?? [])));
        $form['gender'] = array_values(array_filter((array) ($form['gender'] ?? [])));

        $resolver = app(NotificationRecipientResolver::class);
        $this->previewRecipients = $resolver->resolveAll($form);

        $passengers = $this->previewRecipients['passengers'] ?? collect();
        $users = $this->previewRecipients['users'] ?? collect();
        $total = $passengers->count() + $users->count();

        // برای دیدن دلیل مشکل: خط dd زیر را موقتاً از comment درآورید، «ارسال پیام» بزنید و خروجی را ببینید.
        // dd([
        //     'دلیل_مشکل' => 'اگر هیچ نفر/گروهی انتخاب نشده بود ولی همه لیست می‌شد: passenger_ids و personnel و audience_types خالی بود و رزولور بدون شرط همه مسافران را برمی‌گرداند. الان با شرط hasAudienceFilter خالی = صفر نفر درست شده.',
        //     'فرم_خام' => $this->form->getState(),
        //     'فرم_نرمال_شده' => [
        //         'personnel' => $form['personnel'],
        //         'passenger_ids' => $form['passenger_ids'],
        //         'audience_types' => $form['audience_types'],
        //         'province_id' => $form['province_id'],
        //         'gender' => $form['gender'],
        //     ],
        //     'آیا_مسافر_مشخص_انتخاب_شده' => ! empty($form['passenger_ids']),
        //     'آیا_کاربر_سامانه_انتخاب_شده' => ! empty($form['personnel']),
        //     'آیا_گروه_یا_فیلتر_انتخاب_شده' => ! empty($form['audience_types']) || ! empty($form['province_id']) || ! empty($form['gender']),
        //     'تعداد_مسافران_برگشتی' => $passengers->count(),
        //     'تعداد_کاربران_برگشتی' => $users->count(),
        //     'جمع_کل' => $total,
        //     'نمونه_مسافران' => $passengers->take(5)->map(fn ($p) => ['id' => $p->id, 'full_name' => $p->full_name, 'mobile' => $p->mobile])->all(),
        //     'نمونه_کاربران' => $users->take(5)->map(fn ($u) => ['id' => $u->id, 'name' => $u->name])->all(),
        // ]);

        if ($total === 0) {
            Notification::make()
                ->danger()
                ->title('بدون مخاطب')
                ->body('با فیلترهای فعلی هیچ مخاطبی یافت نشد. لطفاً مخاطبان یا گروه را انتخاب کنید.')
                ->send();

            return;
        }

        $this->showSendConfirmModal = true;
    }

    public function doSendAndClose(): void
    {
        $form = $this->form->getState();
        if (! $this->validateAtLeastOneChannel($form)) {
            Notification::make()
                ->danger()
                ->body('حداقل یک کانال ارسال را انتخاب کنید.')
                ->send();

            return;
        }

        $this->save();
        $this->showSendConfirmModal = false;
    }

    public function closeSendConfirmModal(): void
    {
        $this->showSendConfirmModal = false;
    }

    protected function validateAtLeastOneChannel(array $form): bool
    {
        $sms = ! empty($form['sms']);
        $filament = ! empty($form['filament']);

        return $sms || $filament;
    }

    public function save(): void
    {
        $form = $this->form->getState();
        $form['sender'] = array_values(array_filter($form['sender'] ?? ['2000100030050']));
        $form['personnel'] = array_values(array_filter((array) ($form['personnel'] ?? [])));
        $form['passenger_ids'] = array_values(array_filter((array) ($form['passenger_ids'] ?? [])));
        $form['audience_types'] = array_values(array_filter((array) ($form['audience_types'] ?? [])));
        $form['province_id'] = array_values(array_filter((array) ($form['province_id'] ?? [])));
        $form['gender'] = array_values(array_filter((array) ($form['gender'] ?? [])));

        if (! $this->validateAtLeastOneChannel($form)) {
            Notification::make()
                ->danger()
                ->body('حداقل یک کانال ارسال (پیامک یا سامانه) را انتخاب کنید.')
                ->send();

            return;
        }

        if (filled($form['date'])) {
            $scheduledAt = $form['date'] instanceof \DateTimeInterface
                ? $form['date']
                : Carbon::parse($form['date'], 'Asia/Tehran');

            if ($scheduledAt->isPast()) {
                Notification::make()
                    ->danger()
                    ->body('تاریخ و ساعت ارسال باید در آینده باشد.')
                    ->send();

                return;
            }

            NotificationSenderJob::dispatch($form)
                ->onConnection(config('queue.default') === 'sync' ? 'database' : config('queue.default'))
                ->delay($scheduledAt);

            $this->reset();
            $this->showSendConfirmModal = false;

            Notification::make()
                ->success()
                ->body('پیام برای ارسال در تاریخ و ساعت '.$scheduledAt->locale('fa')->translatedFormat('Y/m/d H:i').' برنامه‌ریزی شد. برای اجرای به‌موقع، دستور')
                ->send()
                ->sendToDatabase(Auth::user());
        } else {
            NotificationSenderJob::dispatch($form)
                ->onConnection('sync');

            $this->reset();
            $this->showSendConfirmModal = false;

            Notification::make()
                ->success()
                ->body('پیام با موفقیت ارسال شد.')
                ->send()
                ->sendToDatabase(Auth::user());
        }
    }

    protected function getPreviewRecipientsHtml(): string
    {
        if ($this->previewRecipients === null) {
            return '<p class="text-gray-500 dark:text-gray-400">اطلاعاتی برای نمایش وجود ندارد.</p>';
        }

        $passengers = $this->previewRecipients['passengers'] ?? collect();
        $users = $this->previewRecipients['users'] ?? collect();
        $total = $passengers->count() + $users->count();

        if ($total === 0) {
            return '<p class="text-amber-600 dark:text-amber-400">با فیلترهای فعلی هیچ مخاطبی یافت نشد. لطفاً مخاطبان یا فیلترها را تنظیم کنید.</p>';
        }

        $html = '<div class="space-y-4 text-start">';
        $html .= '<p class="font-medium text-gray-700 dark:text-gray-300">جمع کل: <span class="text-primary-600 dark:text-primary-400">'.$total.'</span> نفر</p>';

        if ($passengers->isNotEmpty()) {
            $html .= '<div><h4 class="mb-2 font-medium text-gray-700 dark:text-gray-300">مسافران / مخاطبان ('.$passengers->count().' نفر)</h4><ul class="max-h-60 list-inside list-disc space-y-1 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-600 dark:bg-gray-800">';
            foreach ($passengers as $p) {
                $name = e($p->full_name ?? '—');
                $mobile = e($p->mobile ?? '—');
                $html .= '<li>'.$name.' <span class="text-gray-500">('.$mobile.')</span></li>';
            }
            $html .= '</ul></div>';
        }

        if ($users->isNotEmpty()) {
            $html .= '<div><h4 class="mb-2 font-medium text-gray-700 dark:text-gray-300">کاربران سامانه ('.$users->count().' نفر)</h4><ul class="max-h-60 list-inside list-disc space-y-1 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-600 dark:bg-gray-800">';
            foreach ($users as $u) {
                $name = e($u->name ?? '—');
                $mobile = e($u->mobile ?? '—');
                $html .= '<li>'.$name.' <span class="text-gray-500">('.$mobile.')</span></li>';
            }
            $html .= '</ul></div>';
        }

        $html .= '</div>';

        return $html;
    }

    public function form(Form $form): Form
    {
        return $form
            ->columns(2)
            ->schema([
                Section::make('برنامه‌ریزی ارسال')
                    ->icon('heroicon-o-calendar-days')
                    ->columnSpan([
                        'default' => 2,
                        'md' => 1,
                    ])
                    ->headerActions([
                        Actions\Action::make('schedule_tips')
                            ->label('راهنمای زمان‌بندی')
                            ->icon('heroicon-o-question-mark-circle')
                            ->color('primary')
                            ->modalHeading('راهنمای انتخاب زمان مناسب برای ارسال')
                            ->modalSubmitActionLabel('متوجه شدم')
                            ->modalWidth(MaxWidth::Large)
                            ->modalDescription(new HtmlString(
                                <<<'HTML'
                                <div class="space-y-3 text-start leading-relaxed">
                                    <p>برای اثرگذاری بیشتر پیامک‌های گردشگری:</p>
                                    <ul class="list-disc space-y-2 pr-4">
                                        <li>۲۴ تا ۴۸ ساعت قبل از حرکت، پیام‌های خوش‌آمدگویی و یادآور مدارک را ارسال کنید.</li>
                                        <li>یک ساعت قبل از رویدادها، پیام‌های هماهنگی را بفرستید تا مسافران مطمئن شوند.</li>
                                        <li>در ساعات استراحت (۲۳:۰۰ تا ۰۸:۰۰) پیام‌های غیر اضطراری ارسال نشود.</li>
                                    </ul>
                                    <p class="text-xs text-gray-500 dark:text-gray-400">می‌توانید بعداً هم از طریق فیلتر تاریخ پیام‌ها را بررسی کنید.</p>
                                </div>
                                HTML
                            )),
                    ])
                    ->schema([
                        DateTimePicker::make('date')
                            ->label('تاریخ و ساعت ارسال')
                            ->timezone('Asia/Tehran')
                            ->prefixIcon('heroicon-m-calendar')
                            ->minDate(now()->subDay())
                            ->maxDate(now()->addYear())
                            ->format('Y/m/d H:i:s')
                            ->helperText('در صورت عدم انتخاب، پیام به محض ثبت ارسال می‌شود.')
                            ->jalali(),
                    ]),
                Section::make('کانال‌های ارسال')
                    ->icon('heroicon-o-megaphone')
                    ->iconColor('primary')
                    ->description('حداقل یک کانال را انتخاب کنید.')
                    ->columnSpan([
                        'default' => 2,
                        'md' => 1,
                    ])
                    ->columns(2)
                    ->headerActions([
                        Actions\Action::make('channels_tips')
                            ->label('راهنمای کانال‌ها')
                            ->icon('heroicon-o-information-circle')
                            ->color('primary')
                            ->modalHeading('توضیح کانال‌های اطلاع‌رسانی')
                            ->modalSubmitActionLabel('متوجه شدم')
                            ->modalDescription(new HtmlString(
                                <<<'HTML'
                                <div class="space-y-3 text-start leading-relaxed">
                                    <p><strong>پیامک:</strong> برای اعلان‌های فوری و مطمئن‌ترین راه جهت اطلاع‌رسانی به مسافرانی که اینترنت در دسترس ندارند.</p>
                                    <p><strong>سامانه:</strong> پیام داخل پنل مدیریتی ثبت می‌شود و کاربران هنگام ورود به سیستم آن را مشاهده می‌کنند.</p>
                                    <p class="text-xs text-gray-500 dark:text-gray-400">می‌توانید هر دو گزینه را همزمان فعال کنید تا پوشش کامل داشته باشید.</p>
                                </div>
                                HTML
                            )),
                    ])
                    ->schema([
                        Placeholder::make('placeholder')
                            ->label('')
                            // ->content('انتخاب کنید پیام از چه کانال‌هایی برای کاربران ارسال شود.')
                            ->content(new HtmlString('<a href="#" class="text-primary-500">انتخاب کنید پیام از چه کانال‌هایی برای کاربران ارسال شود.</a>'))
                            ->columnSpan(2),
                        Toggle::make('sms')
                            ->hintIcon('heroicon-o-device-phone-mobile')
                            ->label('پیامک')
                            ->default(true)
                            ->live()
                            ->inline(true)
                            ->afterStateUpdated(function (bool $state, Set $set): void {
                                if (! $state) {
                                    $set('audience_types', []);
                                    $set('gender', []);
                                    $set('province_id', []);
                                    $set('passenger_ids', []);
                                }
                            }),
                        Toggle::make('filament')
                            ->hintIcon('heroicon-o-bell-alert')
                            ->label('سامانه')
                            ->live()
                            ->inline(true),
                        TagsInput::make('sender')
                            ->label('شماره‌ خطوط ارسال کننده')
                            ->placeholder('مثال: 30002626')
                            ->helperText('در صورت خالی بودن، پیامک با خط پیش‌فرض ارسال می‌شود.')
                            ->default(['2000100030050'])
                            ->visible(fn (callable $get): bool => (bool) $get('sms'))
                            ->columnSpan(2),

                    ]),
                Section::make('محتوا و قالب پیام')
                    ->icon('heroicon-o-chat-bubble-left-ellipsis')
                    ->description('از تمپلت‌های آماده استفاده کنید یا پیام اختصاصی برای تور جدید بنویسید.')
                    ->columnSpan(2)
                    ->columns(2)
                    ->headerActions([
                        Actions\Action::make('message_tips')
                            ->label('راهنمای نگارش پیام')
                            ->icon('heroicon-o-light-bulb')
                            ->color('primary')
                            ->modalHeading('نکات طلایی برای نگارش پیام مؤثر')
                            ->modalSubmitActionLabel('متوجه شدم')
                            ->modalWidth(MaxWidth::Large)
                            ->modalDescription(new HtmlString(
                                <<<'HTML'
                                <div class="space-y-3 text-start leading-relaxed">
                                    <ul class="list-disc space-y-2 pr-4">
                                        <li>متن را کوتاه و پرانرژی بنویسید؛ جمله اول مهم‌ترین بخش پیام است.</li>
                                        <li>در صورت نیاز از متغیرهایی مثل نام مسافر یا مقصد در تمپلت استفاده کنید.</li>
                                        <li>در انتها لینک کوتاه یا کد راهنمایی اضافه کنید تا مسافر مسیر بعدی را بداند.</li>
                                    </ul>
                                    <p class="text-xs text-gray-500 dark:text-gray-400">پیش‌نمایش موبایل در پایین این بخش نشان می‌دهد پیام روی گوشی چگونه دیده می‌شود.</p>
                                </div>
                                HTML
                            )),
                    ])
                    ->schema([
                        Select::make('sms_template_id')
                            ->label('انتخاب قالب پیامک')
                            ->placeholder('یک قالب پیامک را انتخاب کنید')
                            ->searchable()
                            ->preload()
                            ->options(fn (): array => SmsTemplate::query()
                                ->where('is_active', true)
                                ->orderByDesc('created_at')
                                ->pluck('title', 'id')
                                ->toArray())
                            ->live()
                            ->hint('برای مدیریت تمپلت‌ها به بخش قالب پیامک مراجعه کنید.')
                            ->columnSpanFull()
                            ->afterStateUpdated(function (?int $state, Set $set): void {
                                if (blank($state)) {
                                    return;
                                }

                                $template = SmsTemplate::query()
                                    ->whereKey($state)
                                    ->where('is_active', true)
                                    ->first();

                                if ($template === null) {
                                    return;
                                }

                                $set('message', $template->message);
                            }),
                        Textarea::make('message')
                            ->label('پیام')
                            ->rows(10)
                            ->live()
                            ->hint(function (Get $get) {
                                $charCount = 'تعداد کاراکتر: '.mb_strlen($get('message'), 'UTF-8');
                                $wordCount = 'تعداد کلمات: '.Str::wordCount($get('message'), 'ابپتثجچ‌حخدذرز‌ژس‌شصضطظعغفقکگلمنوهیءآاًهٔه');

                                return $charCount.' '.$wordCount;
                            })
                            ->required()
                            ->columnSpan(2),
                    ]),
                Section::make('مخاطبان هدف')
                    ->icon('heroicon-o-users')
                    ->description(fn (Get $get): string => (bool) $get('sms')
                        ? 'دقیق مشخص کنید پیام برای چه افرادی ارسال شود. با پیامک می‌توان به مسافران، تور لیدر و بومبان ارسال کرد.'
                        : 'در حالت سامانه فقط کاربران سامانه می‌توانند نوتیف دریافت کنند؛ کاربران مورد نظر را انتخاب کنید.')
                    ->columnSpan(2)
                    ->columns(2)
                    ->headerActions([
                        // Actions\Action::make('preview_recipients')
                        //     ->label('مشاهده افراد')
                        //     ->icon('heroicon-o-user-group')
                        //     ->color('gray')
                        //     ->modalHeading('لیست افرادی که پیام برای آن‌ها ارسال می‌شود')
                        //     ->modalSubmitAction(false)
                        //     ->modalCancelActionLabel('بستن')
                        //     ->modalWidth(MaxWidth::Large)
                        //     ->action(function (): void {
                        //         $form = $this->form->getState();
                        //         $form['personnel'] = array_values(array_filter((array) ($form['personnel'] ?? [])));
                        //         $form['passenger_ids'] = array_values(array_filter((array) ($form['passenger_ids'] ?? [])));
                        //         $form['audience_types'] = array_values(array_filter((array) ($form['audience_types'] ?? [])));
                        //         $form['province_id'] = array_values(array_filter((array) ($form['province_id'] ?? [])));
                        //         $form['gender'] = array_values(array_filter((array) ($form['gender'] ?? [])));

                        //         $resolver = app(NotificationRecipientResolver::class);
                        //         $this->previewRecipients = $resolver->resolveAll($form);
                        //     })
                        //     ->modalContent(function (): HtmlString {
                        //         $passengers = $this->previewRecipients['passengers'] ?? collect();
                        //         $users = $this->previewRecipients['users'] ?? collect();

                        //         return new HtmlString(
                        //             view('filament.pages.partials.recipient-list', compact('passengers', 'users'))->render()
                        //         );
                        //     }),
                        Actions\Action::make('audience_tips')
                            ->label('راهنمای انتخاب مخاطب')
                            ->icon('heroicon-o-user-group')
                            ->color('primary')
                            ->modalHeading('چطور مخاطبان مناسب را هدف بگیریم؟')
                            ->modalSubmitActionLabel('متوجه شدم')
                            ->modalWidth(MaxWidth::Large)
                            ->modalDescription(new HtmlString(
                                <<<'HTML'
                                <div class="space-y-3 text-start leading-relaxed">
                                    <p>برای نتیجه بهتر:</p>
                                    <ul class="list-disc space-y-2 pr-4">
                                        <li>اگر تور ویژه بانوان است، فقط گزینه «زن» را انتخاب کنید.</li>
                                        <li>برای اطلاع‌رسانی به لیدرها، گروه «تور لیدر» و استان مربوطه را مشخص کنید.</li>
                                        <li>برای پیام‌های بحرانی، گزینه «سرشاخه» را فعال کنید تا سریعاً زنجیره ارتباط برقرار شود.</li>
                                    </ul>
                                </div>
                                HTML
                            )),
                    ])
                    ->schema([
                        Select::make('audience_types')
                            ->label('گروه کاربران گردشگری')
                            ->multiple()
                            ->live()
                            ->options([
                                'traveler' => 'مسافران',
                                'boombaan' => 'بومبان',
                                'tour_leader' => 'تور لیدر',
                                'branch_head' => 'سرشاخه',
                            ])
                            ->hint('نوع مخاطبان را مشخص کنید. فقط با فعال بودن پیامک قابل استفاده است.')
                            ->hintActions([
                                Actions\Action::make('select_all_audiences')
                                    ->label('انتخاب همه')
                                    ->color('primary')
                                    ->action(function (Set $set): void {
                                        $set('audience_types', ['traveler', 'boombaan', 'tour_leader', 'branch_head']);
                                    }),
                            ])
                            ->columnSpan(2)
                            ->visible(fn (Get $get): bool => (bool) $get('sms')),
                        Select::make('gender')
                            ->label('جنسیت')
                            ->multiple()
                            ->options([
                                1 => 'مرد',
                                2 => 'زن',
                            ])
                            ->getOptionLabelUsing(fn ($value): string => match ($value) {
                                1 => 'مرد',
                                2 => 'زن',
                                default => 'نامشخص',
                            })
                            ->columnSpan([
                                'default' => 2,
                                'md' => 1,
                            ])
                            ->visible(fn (Get $get): bool => (bool) $get('sms')),
                        Select::make('province_id')
                            ->label('استان')
                            ->searchable()
                            ->multiple()
                            ->live()
                            ->preload()
                            ->options(
                                Province::query()
                                    ->orderBy('name')
                                    ->pluck('name', 'id')
                            )
                            ->columnSpan([
                                'default' => 2,
                                'md' => 1,
                            ])
                            ->placeholder('انتخاب بر اساس محل سکونت مسافران')
                            ->getOptionLabelUsing(fn ($value): string => optional(Province::find($value))->name ?? 'نامشخص')
                            ->visible(fn (Get $get): bool => (bool) $get('sms')),
                        Select::make('passenger_ids')
                            ->label('مسافران مشخص')
                            ->multiple()
                            ->searchable()
                            ->preload()
                            ->native(false)
                            ->columnSpan([
                                'default' => 2,
                                'md' => 1,
                            ])
                            ->options(
                                Passenger::query()
                                    ->whereNotNull('full_name')
                                    ->orderBy('full_name')
                                    ->pluck('full_name', 'id')
                                    ->toArray()
                            )
                            ->getOptionLabelUsing(fn ($value): string => optional(Passenger::find($value))->full_name ?? 'نامشخص')
                            ->hintActions([
                                Actions\Action::make('select_all_passengers')
                                    ->label('انتخاب همه')
                                    ->color('primary')
                                    ->action(function (Set $set): void {
                                        $set('passenger_ids', Passenger::pluck('id')->all());
                                    }),
                            ])
                            ->columnSpan(1)
                            ->visible(fn (Get $get): bool => (bool) $get('sms')),
                        Select::make('personnel')
                            ->label('کاربران سامانه')
                            ->multiple()
                            ->searchable()
                            ->preload()
                            ->columnSpan([
                                'default' => 2,
                                'md' => 1,
                            ])

                            ->native(false)
                            ->options(
                                User::whereNotNull('name')->pluck('name', 'id')->toArray()
                            )
                            ->getOptionLabelUsing(fn ($value): string => optional(User::find($value))->name ?? 'نامشخص')
                            ->hintActions([
                                Actions\Action::make('select_all_personnel')
                                    ->label('انتخاب همه')
                                    ->color('primary')
                                    ->action(function (Set $set): void {
                                        $set('personnel', User::pluck('id')->all());
                                    }),
                            ]),
                    ]),

            ]);
    }
}
