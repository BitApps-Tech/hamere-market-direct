<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\SourcingRequestResource;
use App\Models\SourcingRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class SourcingRequestController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $query = SourcingRequest::query()->with(['image', 'order']);

        if (request()->filled('search')) {
            $search = request('search');
            $query->where(function ($q) use ($search) {
                $q->where('customer_name', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('item_name', 'like', "%{$search}%");
            });
        }

        if (request()->filled('status')) {
            $query->where('status', request('status'));
        }

        $sortBy = request('sort_by', 'created_at');
        $sortOrder = request('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        return SourcingRequestResource::collection(
            $query->paginate(request('per_page', 15))
        );
    }

    public function show(SourcingRequest $sourcingRequest): SourcingRequestResource
    {
        $sourcingRequest->load(['image', 'order']);
        return new SourcingRequestResource($sourcingRequest);
    }

    public function update(Request $request, SourcingRequest $sourcingRequest): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'sometimes|in:pending,quoted,ordered,cancelled',
            'notes' => 'nullable|string|max:2000',
            'item_name' => 'sometimes|string|max:255',
            'quantity' => 'nullable|string|max:100',
            'unit' => 'nullable|string|max:100',
        ]);

        $sourcingRequest->update($validated);
        $sourcingRequest->load(['image', 'order']);

        return response()->json([
            'success' => true,
            'message' => 'Sourcing request updated successfully.',
            'data' => new SourcingRequestResource($sourcingRequest),
        ]);
    }

    public function destroy(SourcingRequest $sourcingRequest): JsonResponse
    {
        $sourcingRequest->delete();

        return response()->json([
            'success' => true,
            'message' => 'Sourcing request deleted successfully.',
        ]);
    }
}
