<?php

namespace App\Http\Requests\PublicApi;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

class StoreCustomerFeedbackRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $rating = 'required|integer|min:1|max:5';

        return [
            'contact_number' => 'required|string|max:40',
            'visit_date' => 'required|date',
            'customer_order' => 'nullable|string|max:5000',

            'taste' => $rating,
            'presentation' => $rating,
            'freshness' => $rating,
            'portion_size' => $rating,

            'staff_friendliness' => $rating,
            'service_speed' => $rating,
            'order_accuracy' => $rating,
            'attentiveness' => $rating,

            'cleanliness' => $rating,
            'ambiance' => $rating,
            'comfort' => $rating,

            'additional_comments' => 'nullable|string|max:10000',
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(
            response()->json([
                'success' => false,
                'message' => 'Validation errors',
                'errors' => $validator->errors(),
            ], 422)
        );
    }
}
