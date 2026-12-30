<?php

namespace App\Filament\Resources\InstallmentRequestResource\Pages;

use App\Filament\Resources\InstallmentRequestResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditInstallmentRequest extends EditRecord
{
    protected static string $resource = InstallmentRequestResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }

    private ?string $previousStatus = null;

    protected function beforeSave(): void
    {
        $this->previousStatus = $this->getRecord()->getOriginal('status');
    }

    protected function afterSave(): void
    {
        $request = $this->getRecord()->fresh();

        if (! $request) {
            return;
        }

        if ($request->status === $this->previousStatus) {
            return;
        }

        if (! in_array($request->status, ['approved', 'rejected'], true)) {
            return;
        }

        $reservation = null;

        if ($request->tour_id) {
            $reservation = \App\Models\TourReservation::find(
                $request->reservation_id
            );
        } elseif ($request->accommodation_id) {
            $reservation = \App\Models\AccommodationReservation::find(
                $request->reservation_id
            );
        }

        if (! $reservation) {
            \Illuminate\Support\Facades\Log::warning(
                'Installment review changed but reservation was not found',
                [
                    'installment_request_id' => $request->id,
                    'reservation_id' => $request->reservation_id,
                    'status' => $request->status,
                ]
            );

            return;
        }

        $documentPaths = $request->documents()
            ->pluck('path')
            ->filter()
            ->values()
            ->all();

        try {
            /*
             * Tour installment requests currently contain real uploaded
             * documents, so keep the existing document-specific events.
             */
            if (! empty($documentPaths)) {
                if ($request->status === 'approved') {
                    \App\Events\DocumentsApproved::dispatch(
                        $reservation,
                        $documentPaths
                    );

                    return;
                }

                $reason = trim((string) $request->admin_comment);

                \App\Events\DocumentsRejected::dispatch(
                    $reservation,
                    $documentPaths,
                    $reason !== '' ? $reason : null
                );

                return;
            }

            /*
             * Accommodation installment requests currently do not have
             * uploaded InstallmentDocument records. Use dedicated
             * installment review events instead of claiming documents
             * were approved/rejected.
             */
            if ($request->status === 'approved') {
                \App\Events\InstallmentRequestApproved::dispatch(
                    $request,
                    $reservation
                );

                return;
            }

            $reason = trim((string) $request->admin_comment);

            \App\Events\InstallmentRequestRejected::dispatch(
                $request,
                $reservation,
                $reason !== '' ? $reason : null
            );
        } catch (\Throwable $notificationException) {
            \Illuminate\Support\Facades\Log::error(
                'Installment review notification dispatch failed',
                [
                    'installment_request_id' => $request->id,
                    'reservation_id' => $request->reservation_id,
                    'status' => $request->status,
                    'error' => $notificationException->getMessage(),
                ]
            );
        }
    }

}
