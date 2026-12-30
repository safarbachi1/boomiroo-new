<?php

namespace App\Http\Requests\Notification;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class BulkSmsTestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, ValidationRule|string>>
     */
    public function rules(): array
    {
        return [
            'sender' => ['required', 'array', 'min:1'],
            'sender.*' => ['required', 'string'],
            'receptor' => ['required', 'array', 'min:1'],
            'receptor.*' => ['required', 'string'],
            'message' => ['required', 'array', 'min:1'],
            'message.*' => ['required', 'string'],
            'date' => ['nullable', 'integer'],
            'type' => ['nullable', 'array'],
            'type.*' => ['nullable', 'integer'],
            'localmessageids' => ['nullable', 'array'],
            'localmessageids.*' => ['nullable', 'integer'],
        ];
    }

    public function attributes(): array
    {
        return [
            'sender' => __('شماره‌های ارسال کننده'),
            'sender.*' => __('شماره ارسال کننده'),
            'receptor' => __('گیرندگان'),
            'receptor.*' => __('شماره گیرنده'),
            'message' => __('پیام‌ها'),
            'message.*' => __('متن پیام'),
        ];
    }

    protected function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $data = $validator->getData();

            $senderCount = is_countable($data['sender'] ?? null) ? count($data['sender']) : 0;
            $receptorCount = is_countable($data['receptor'] ?? null) ? count($data['receptor']) : 0;
            $messageCount = is_countable($data['message'] ?? null) ? count($data['message']) : 0;

            if (
                $senderCount !== $receptorCount ||
                $senderCount !== $messageCount
            ) {
                $validator->errors()->add(
                    'sender',
                    __('تعداد فرستنده، گیرنده و پیام باید یکسان باشد.')
                );
            }
        });
    }
}

