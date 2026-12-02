<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\SmsService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class SmsController extends Controller
{
    protected $smsService;

    public function __construct(SmsService $smsService)
    {
        $this->smsService = $smsService;
    }

    /**
     * Send SMS to a single recipient
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function send(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'phone' => [
                'required',
                'string',
                'regex:/^(\+?251|0)?[79]\d{8}$/', // Ethiopian phone format: +251912345678, 251912345678, 0912345678, 912345678
            ],
            'message' => 'required|string|max:160',
            'recipient_name' => 'nullable|string|max:255',
            'type' => 'nullable|in:promotional,transactional,notification,alert',
        ], [
            'phone.regex' => 'Phone number must be a valid Ethiopian number (e.g., +251912345678, 0912345678, or 912345678)',
        ]);

        $result = $this->smsService->send(
            $validated['phone'],
            $validated['message'],
            $validated['recipient_name'] ?? null,
            $validated['type'] ?? 'transactional'
        );

        return response()->json($result, $result['success'] ? 200 : 422);
    }

    /**
     * Send SMS to multiple recipients
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function sendBulk(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'recipients' => 'required|array|min:1',
            'recipients.*.phone' => [
                'sometimes',
                'required',
                'string',
                'regex:/^(\+?251|0)?[79]\d{8}$/',
            ],
            'recipients.*.name' => 'sometimes|nullable|string',
            'message' => 'required|string|max:160',
            'type' => 'nullable|in:promotional,transactional,notification,alert',
        ], [
            'recipients.*.phone.regex' => 'Each phone number must be a valid Ethiopian number',
        ]);

        $result = $this->smsService->sendBulk(
            $validated['recipients'],
            $validated['message'],
            $validated['type'] ?? 'promotional'
        );

        return response()->json($result);
    }

    /**
     * Check if SMS service is configured
     *
     * @return JsonResponse
     */
    public function status(): JsonResponse
    {
        $isConfigured = $this->smsService->isConfigured();

        return response()->json([
            'success' => true,
            'data' => [
                'configured' => $isConfigured,
                'message' => $isConfigured 
                    ? 'SMS service is configured and ready to use'
                    : 'SMS service is not configured. Please configure in Settings.',
            ],
        ]);
    }
}

