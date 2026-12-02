<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class MenuItemResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array
     */
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'category' => new MenuCategoryResource($this->whenLoaded('category')),
            'name' => $this->name,
            'name_zh' => $this->name_zh,
            'slug' => $this->slug,
            'description' => $this->description,
            'price' => (float) $this->price,
            'unit' => $this->unit,
            'stock_status' => $this->stock_status ?? 'stock',
            'is_special' => $this->is_special,
            'is_active' => $this->is_active,
            'image' => $this->when(
                $this->relationLoaded('image') && $this->image !== null,
                function () {
                    return new MediaResource($this->image);
                }
            ),
            'image_id' => $this->image_id,
            'order' => $this->order,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            'deleted_at' => $this->when($this->deleted_at, $this->deleted_at),
        ];
    }
}

