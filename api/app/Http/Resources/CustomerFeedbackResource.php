<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class CustomerFeedbackResource extends JsonResource
{
    /**
     * @param  \Illuminate\Http\Request  $request
     * @return array<string, mixed>
     */
    public function toArray($request)
    {
        /** @var \App\Models\CustomerFeedback $fb */
        $fb = $this->resource;

        return [
            'id' => $fb->id,
            'contact_number' => $fb->contact_number,
            'visit_date' => $fb->visit_date->format('Y-m-d'),
            'customer_order' => $fb->customer_order,
            'ratings' => [
                'food_quality' => [
                    'taste' => $fb->taste,
                    'presentation' => $fb->presentation,
                    'freshness' => $fb->freshness,
                    'portion_size' => $fb->portion_size,
                ],
                'service' => [
                    'staff_friendliness' => $fb->staff_friendliness,
                    'service_speed' => $fb->service_speed,
                    'order_accuracy' => $fb->order_accuracy,
                    'attentiveness' => $fb->attentiveness,
                ],
                'environment' => [
                    'cleanliness' => $fb->cleanliness,
                    'ambiance' => $fb->ambiance,
                    'comfort' => $fb->comfort,
                ],
            ],
            'category_averages' => [
                'food_quality' => round($fb->foodQualityAverage(), 2),
                'service' => round($fb->serviceAverage(), 2),
                'environment' => round($fb->environmentAverage(), 2),
            ],
            'overall_average' => round($fb->overallAverage(), 2),
            'additional_comments' => $fb->additional_comments,
            'created_at' => $fb->created_at,
            'updated_at' => $fb->updated_at,
        ];
    }
}
