<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class SourcingRequestResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'customer_name' => $this->customer_name,
            'phone' => $this->phone,
            'item_name' => $this->item_name,
            'quantity' => $this->quantity,
            'unit' => $this->unit,
            'notes' => $this->notes,
            'image_id' => $this->image_id,
            'image' => $this->when(
                $this->relationLoaded('image') && $this->image !== null,
                function () {
                    return new MediaResource($this->image);
                }
            ),
            'status' => $this->status,
            'order_id' => $this->order_id,
            'order' => $this->when(
                $this->relationLoaded('order') && $this->order !== null,
                function () {
                    return [
                        'id' => $this->order->id,
                        'code' => $this->order->code,
                    ];
                }
            ),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
