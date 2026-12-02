<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\CustomerFeedbackResource;
use App\Models\CustomerFeedback;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CustomerFeedbackController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $this->authorize('viewAny', CustomerFeedback::class);

        $query = CustomerFeedback::query();

        if (request()->filled('from_date')) {
            $query->whereDate('visit_date', '>=', request('from_date'));
        }
        if (request()->filled('to_date')) {
            $query->whereDate('visit_date', '<=', request('to_date'));
        }

        if (request()->filled('min_overall')) {
            $min = (float) request('min_overall');
            $query->whereRaw(
                '(taste + presentation + freshness + portion_size + staff_friendliness + service_speed + order_accuracy + attentiveness + cleanliness + ambiance + comfort) / 11 >= ?',
                [$min]
            );
        }

        if (request()->filled('max_overall')) {
            $max = (float) request('max_overall');
            $query->whereRaw(
                '(taste + presentation + freshness + portion_size + staff_friendliness + service_speed + order_accuracy + attentiveness + cleanliness + ambiance + comfort) / 11 <= ?',
                [$max]
            );
        }

        $sortBy = request('sort_by', 'created_at');
        $sortOrder = request('sort_order', 'desc');
        $allowedSort = ['created_at', 'visit_date', 'overall_average'];
        if (! in_array($sortBy, $allowedSort, true)) {
            $sortBy = 'created_at';
        }
        if (! in_array(strtolower($sortOrder), ['asc', 'desc'], true)) {
            $sortOrder = 'desc';
        }

        if ($sortBy === 'overall_average') {
            $query->orderByRaw(
                '(taste + presentation + freshness + portion_size + staff_friendliness + service_speed + order_accuracy + attentiveness + cleanliness + ambiance + comfort) / 11 '.$sortOrder
            );
        } else {
            $query->orderBy($sortBy, $sortOrder);
        }

        $items = $query->paginate(request('per_page', 15));

        return CustomerFeedbackResource::collection($items);
    }

    public function show(CustomerFeedback $customerFeedback): CustomerFeedbackResource
    {
        $this->authorize('view', $customerFeedback);

        return new CustomerFeedbackResource($customerFeedback);
    }

    public function destroy(CustomerFeedback $customerFeedback): JsonResponse
    {
        $this->authorize('delete', $customerFeedback);
        $customerFeedback->delete();

        return response()->json([
            'success' => true,
            'message' => 'Feedback deleted successfully.',
        ]);
    }

    public function stats(): JsonResponse
    {
        $this->authorize('viewAny', CustomerFeedback::class);

        $base = CustomerFeedback::query();

        if (request()->filled('from_date')) {
            $base->whereDate('visit_date', '>=', request('from_date'));
        }
        if (request()->filled('to_date')) {
            $base->whereDate('visit_date', '<=', request('to_date'));
        }

        $count = (clone $base)->count();

        if ($count === 0) {
            return response()->json([
                'success' => true,
                'data' => [
                    'count' => 0,
                    'category_averages' => [
                        'food_quality' => null,
                        'service' => null,
                        'environment' => null,
                    ],
                    'overall_average' => null,
                ],
            ]);
        }

        $row = (clone $base)->selectRaw(
            'AVG((taste + presentation + freshness + portion_size) / 4) as food_quality,
            AVG((staff_friendliness + service_speed + order_accuracy + attentiveness) / 4) as service,
            AVG((cleanliness + ambiance + comfort) / 3) as environment,
            AVG((taste + presentation + freshness + portion_size + staff_friendliness + service_speed + order_accuracy + attentiveness + cleanliness + ambiance + comfort) / 11) as overall'
        )->first();

        return response()->json([
            'success' => true,
            'data' => [
                'count' => $count,
                'category_averages' => [
                    'food_quality' => round((float) $row->food_quality, 2),
                    'service' => round((float) $row->service, 2),
                    'environment' => round((float) $row->environment, 2),
                ],
                'overall_average' => round((float) $row->overall, 2),
            ],
        ]);
    }
}
