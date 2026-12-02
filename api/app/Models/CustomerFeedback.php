<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CustomerFeedback extends Model
{
    protected $table = 'customer_feedback';

    protected $fillable = [
        'contact_number',
        'visit_date',
        'customer_order',
        'taste',
        'presentation',
        'freshness',
        'portion_size',
        'staff_friendliness',
        'service_speed',
        'order_accuracy',
        'attentiveness',
        'cleanliness',
        'ambiance',
        'comfort',
        'additional_comments',
    ];

    protected $casts = [
        'visit_date' => 'date',
    ];

    public function foodQualityAverage(): float
    {
        return ($this->taste + $this->presentation + $this->freshness + $this->portion_size) / 4;
    }

    public function serviceAverage(): float
    {
        return ($this->staff_friendliness + $this->service_speed + $this->order_accuracy + $this->attentiveness) / 4;
    }

    public function environmentAverage(): float
    {
        return ($this->cleanliness + $this->ambiance + $this->comfort) / 3;
    }

    public function overallAverage(): float
    {
        $sum = $this->taste + $this->presentation + $this->freshness + $this->portion_size
            + $this->staff_friendliness + $this->service_speed + $this->order_accuracy + $this->attentiveness
            + $this->cleanliness + $this->ambiance + $this->comfort;

        return $sum / 11;
    }
}
