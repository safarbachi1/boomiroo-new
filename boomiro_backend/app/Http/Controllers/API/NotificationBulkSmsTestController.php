<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Notification\BulkSmsTestRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Kavenegar\Exceptions\ApiException;
use Kavenegar\Exceptions\HttpException;
use Kavenegar\Laravel\Facade as Kavenegar;

class NotificationBulkSmsTestController extends Controller
{
    public function __invoke(BulkSmsTestRequest $request): JsonResponse
    {
        $validated = $request->validated();

        try {
            $response = Kavenegar::SendArray(
                $validated['sender'],
                $validated['receptor'],
                $validated['message'],
                $validated['date'] ?? null,
                $validated['type'] ?? null,
                $validated['localmessageids'] ?? null
            );
        } catch (ApiException|HttpException $exception) {
            Log::error('Kavenegar bulk SMS test send failed', [
                'exception' => $exception->getMessage(),
            ]);

            return response()->json([
                'status' => 'failed',
                'message' => $exception->getMessage(),
                'code' => $exception->getCode(),
            ], 422);
        }

        return response()->json([
            'status' => 'success',
            'entries' => $response,
        ]);
    }
}

