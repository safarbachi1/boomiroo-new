<x-filament::page>
    <div class="discount-view-component">
        <div class="coupon">
            <div class="box">
                @if ($this->record->percent)
                    <span>{{ $this->record->percent }}%</span>
                @elseif($this->record->amount)
                    <span>{{ number_format($this->record->amount) }}</span>
                    <span style="font-size: 1rem;">تومان</span>
                @else
                    <span>تخفیف</span>
                @endif



                <span style="font-size: 1.2rem; margin-top: 0.5rem; font-weight: bold;">تخفیف</span>
            </div>
            <div class="divider"></div>
            <div class="content gap-1">
                <h3>
                    @php
                        $title = match ($this->record->type) {
                            'code' => 'کد تخفیف',
                            'last_minute' => 'تخفیف لحظه آخری',
                            'percent' => 'تخفیف درصدی',
                            'amount' => 'تخفیف مبلغی',
                            default => 'تخفیف',
                        };
                        $words = explode(' ', trim($title));
                    @endphp
                    @foreach ($words as $index => $word)
                        <span style="animation-delay: {{ ($index + 1) * 0.1 }}s">{{ $word }} </span>
                    @endforeach
                </h3>
                @if ($this->record->plan_type)
                    <strong>نوع برنامه:
                        {{ match ($this->record->plan_type) {
                            'accommodation' => 'اقامتگاه',
                            'tour' => 'تور',
                            default => $this->record->plan_type,
                        } }}
                    </strong> <br>
                    @if ($this->record->applies_to)
                        <strong>اعمال بر:
                            {{ match ($this->record->applies_to) {
                                'all_accommodations' => 'همه اقامتگاه‌ها',
                                'accommodation' => 'یک اقامتگاه',
                                'all_tours' => 'همه تورها',
                                'tour' => 'یک تور',
                                default => $this->record->applies_to,
                            } }}
                        </strong> <br>
                    @endif
                    @if ($this->record->accommodation_id)
                        <strong style="font-size: 1.05rem; color: #f59e42; font-weight: 500;">
                            اقامتگاه:
                            <span style="font-size: 1rem; color: #ffdca7;">
                                {{ ucfirst($this->record->accommodation->name) }}
                            </span>
                        </strong> <br>
                    @endif
                    @if ($this->record->tour_id)
                        <strong style="font-size: 1.05rem; color: #159d9b; font-weight: 500;">
                            تور:
                            <span style="font-size: 1rem; color: #7be3dd;">
                                {{ ucfirst($this->record->tour->title) }}
                            </span>
                        </strong> <br>
                    @endif
                @endif
                @if ($this->record->start_at || $this->record->end_at)
                    <div style="display: flex; gap: 1.5rem; align-items: center;">
                        @if ($this->record->start_at)
                            <span>شروع:
                                {{ \Ariaieboy\Jalali\Jalali::forge($this->record->start_at)->format('Y/m/d') }}</span>
                        @endif
                        @if ($this->record->end_at)
                            <span>مهلت:
                                {{ \Ariaieboy\Jalali\Jalali::forge($this->record->end_at)->format('Y/m/d') }}</span>
                        @endif
                    </div>
                @endif
                @if ($this->record->max_discount_amount)
                    <span>حداکثر مبلغ تخفیف: {{ number_format($this->record->max_discount_amount) }} تومان</span>
                @endif
                <p>
                    @if ($this->record->code)
                        <strong>کد تخفیف: {{ $this->record->code }}</strong><br>
                    @endif

                    <a href="{{ $this->record->website_url }}" target="_blank">برای استفاده کلیک کنید</a>
                </p>
                @if ($this->record->code)
                    <button class="copy-button" onclick="copyToClipboard('{{ $this->record->code }}', this)">
                        کپی کد
                        <span class="tooltip">کپی شد!</span>
                    </button>
                @endif
            </div>
        </div>
    </div>

    @push('styles')
        <style>
            /* Base Styles */
            .discount-view-component {
                display: flex;
                justify-content: center;
                align-items: center;
                width: 100%;
                padding: 20px;
                box-sizing: border-box;
            }

            .discount-view-component .coupon {
                border-radius: 12px;
                display: flex;
                flex-direction: row;
                align-items: stretch;
                justify-content: space-between;
                border: 2px solid #159d9b;
                width: 100%;
                max-width: 600px;
                background: #1a1a1a;
                overflow: hidden;
                position: relative;
                box-shadow: 0 4px 20px rgba(21, 157, 155, 0.3);
            }

            .discount-view-component .coupon .box {
                min-width: 100px;
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                color: #fff;
                padding: 1rem;
                background: linear-gradient(135deg, #159d9b, #0d7a78);
            }

            .discount-view-component .coupon .box span {
                display: block;
                font-weight: bold;
                font-size: 1.8rem;
            }

            .discount-view-component .coupon .divider {
                display: block;
                width: 0px;
                min-height: 100%;
                border: 3px dashed transparent;
                border-right-color: #159d9b;
            }

            .discount-view-component .coupon .content {
                padding: 1rem;
                flex: 1;
                color: #fff;
                display: flex;
                flex-direction: column;
            }

            .discount-view-component .coupon .content h3 {
                font-weight: 600;
                font-size: 1.5rem;
                margin-bottom: 0.5rem;
                display: flex;
                flex-wrap: wrap;
                gap: 5px;
            }

            .discount-view-component .coupon .content p {
                font-weight: 400;
                color: #959595;
                font-size: 0.9rem;
                line-height: 1.6;
                margin-bottom: 1rem;
                flex-grow: 1;
            }

            .discount-view-component .coupon .content p strong {
                color: #159d9b;
                font-weight: 600;
            }

            .copy-button {
                background: linear-gradient(135deg, #159d9b, #0d7a78);
                color: white;
                border-radius: 8px;
                padding: 10px 20px;
                font-size: 14px;
                font-weight: bold;
                border: none;
                cursor: pointer;
                margin-top: 10px;
                box-shadow: 0 4px 12px rgba(21, 157, 155, 0.4);
                transition: all 0.3s;
                position: relative;
                align-self: flex-start;
            }

            .copy-button:hover {
                background: linear-gradient(135deg, #1ab3b1, #159d9b);
                transform: translateY(-2px);
                box-shadow: 0 6px 16px rgba(21, 157, 155, 0.5);
            }

            .copy-button:active {
                transform: translateY(0);
            }

            /* Animations */
            .discount-view-component .coupon:hover .content h3>span {
                animation: jump 0.15s ease-out 1 normal both;
            }

            @keyframes jump {
                0% {
                    transform: translateY(0);
                    scale: 1;
                }

                50% {
                    transform: translateY(-5px);
                    scale: 1.05;
                }

                100% {
                    transform: translateY(0);
                    scale: 1;
                }
            }

            /* Responsive Adjustments */
            @media (max-width: 768px) {
                .discount-view-component .coupon {
                    flex-direction: column;
                    max-width: 90%;
                }

                .discount-view-component .coupon .box {
                    width: 100%;
                    flex-direction: row;
                    gap: 10px;
                    padding: 0.5rem;
                }

                .discount-view-component .coupon .box span {
                    font-size: 1.5rem;
                }

                .discount-view-component .coupon .divider {
                    width: 100%;
                    height: 0px;
                    border: 3px dashed transparent;
                    border-bottom-color: #159d9b;
                }

                .discount-view-component .coupon .content h3 {
                    font-size: 1.3rem;
                    justify-content: center;
                }

                .discount-view-component .coupon .content p {
                    text-align: center;
                }

                .copy-button {
                    align-self: center;
                }
            }

            @media (max-width: 480px) {
                .discount-view-component .coupon .box span {
                    font-size: 1.2rem;
                }

                .discount-view-component .coupon .content h3 {
                    font-size: 1.1rem;
                }

                .discount-view-component .coupon .content p {
                    font-size: 0.8rem;
                }
            }

            .tooltip {
                position: absolute;
                background-color: #159d9b;
                color: white;
                text-align: center;
                border-radius: 6px;
                padding: 5px 10px;
                font-size: 12px;
                opacity: 0;
                transition: opacity 0.3s;
                z-index: 1;
                bottom: 120%;
                left: 50%;
                transform: translateX(-50%);
                white-space: nowrap;
            }

            .tooltip::after {
                content: "";
                position: absolute;
                top: 100%;
                left: 50%;
                margin-left: -5px;
                border-width: 5px;
                border-style: solid;
                border-color: #159d9b transparent transparent transparent;
            }
        </style>
    @endpush

    @push('scripts')
        <script>
            function copyToClipboard(text, button) {
                const tooltip = button.querySelector('.tooltip');

                navigator.clipboard.writeText(text).then(function() {
                    if (!tooltip) {
                        console.error('Tooltip not found!');
                        return;
                    }
                    tooltip.style.opacity = "1";
                    setTimeout(function() {
                        tooltip.style.opacity = "0";
                    }, 2000);
                }).catch(function(err) {
                    console.error('خطا در کپی کردن متن: ', err);
                });
            }
        </script>
    @endpush
</x-filament::page>
