<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Specialty\StoreSpecialtyRequest;
use App\Http\Requests\Specialty\UpdateSpecialtyRequest;
use App\Http\Resources\SpecialtyResource;
use App\Models\Specialty;
use App\Support\CsvImport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class SpecialtyController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return AnonymousResourceCollection
     */
    public function index()
    {
        $query = Specialty::query()->with('image');

        // Search by title, excerpt, or description
        if (request()->has('search')) {
            $search = request('search');
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('excerpt', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Filter by is_active
        if (request()->has('is_active')) {
            $query->where('is_active', request('is_active'));
        }

        // Date range filter
        if (request()->has('from_date')) {
            $query->whereDate('created_at', '>=', request('from_date'));
        }
        if (request()->has('to_date')) {
            $query->whereDate('created_at', '<=', request('to_date'));
        }

        // Sort
        $sortBy = request('sort_by', 'order');
        $sortOrder = request('sort_order', 'asc');
        $query->orderBy($sortBy, $sortOrder);

        $specialties = $query->paginate(request('per_page', 15));

        return SpecialtyResource::collection($specialties);
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param StoreSpecialtyRequest $request
     * @return JsonResponse
     */
    public function store(StoreSpecialtyRequest $request)
    {
        $specialty = Specialty::create($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Specialty created successfully.',
            'data' => new SpecialtyResource($specialty->load('image')),
        ], 201);
    }

    /**
     * Display the specified resource.
     *
     * @param Specialty $specialty
     * @return SpecialtyResource
     */
    public function show(Specialty $specialty)
    {
        $specialty->load('image');
        return new SpecialtyResource($specialty);
    }

    /**
     * Update the specified resource in storage.
     *
     * @param UpdateSpecialtyRequest $request
     * @param Specialty $specialty
     * @return JsonResponse
     */
    public function update(UpdateSpecialtyRequest $request, Specialty $specialty)
    {
        $specialty->update($request->validated());
        $specialty->load('image');

        return response()->json([
            'success' => true,
            'message' => 'Specialty updated successfully.',
            'data' => new SpecialtyResource($specialty),
        ]);
    }

    /**
     * Remove the specified resource from storage.
     *
     * @param Specialty $specialty
     * @return JsonResponse
     */
    public function destroy(Specialty $specialty)
    {
        $specialty->delete();

        return response()->json([
            'success' => true,
            'message' => 'Specialty deleted successfully.',
        ]);
    }

    /**
     * Import specialties from a CSV (header row required).
     * Columns: title (required), slug, excerpt, description, is_active, order.
     */
    public function import(Request $request): JsonResponse
    {
        $this->authorize('create', Specialty::class);

        $request->validate([
            'file' => 'required|file|mimes:csv,txt|max:5120',
        ]);

        $uploaded = $request->file('file');
        $path = $uploaded ? $uploaded->getRealPath() : false;
        if ($path === false || ! is_readable($path)) {
            return response()->json([
                'success' => false,
                'message' => 'Could not read the uploaded file.',
            ], 422);
        }

        $rows = CsvImport::readAssocRows($path);
        if ($rows === []) {
            return response()->json([
                'success' => false,
                'message' => 'No data rows found. Include a header row (title, slug, …) and at least one data row.',
            ], 422);
        }

        $created = 0;
        $skippedExisting = 0;
        $skippedInvalid = 0;

        foreach ($rows as $row) {
            $title = CsvImport::cell($row, ['title', 'name']);
            if ($title === '') {
                $skippedInvalid++;

                continue;
            }

            $slugRaw = CsvImport::cell($row, ['slug']);
            $slug = $slugRaw !== '' ? Str::slug($slugRaw) : Str::slug($title);
            if ($slug === '') {
                $skippedInvalid++;

                continue;
            }

            if (Specialty::withTrashed()->where('slug', $slug)->exists()) {
                $skippedExisting++;

                continue;
            }

            $excerpt = CsvImport::cell($row, ['excerpt']);
            $description = CsvImport::cell($row, ['description']);
            $isActive = CsvImport::parseBool(CsvImport::cell($row, ['is_active', 'active']), true);
            $order = CsvImport::parseInt(CsvImport::cell($row, ['order', 'sort']), 0);

            Specialty::create([
                'title' => $title,
                'slug' => $slug,
                'excerpt' => $excerpt !== '' ? $excerpt : null,
                'description' => $description !== '' ? $description : null,
                'image_id' => null,
                'is_active' => $isActive,
                'order' => $order,
            ]);
            $created++;
        }

        if ($created > 0) {
            Cache::forget('public.specialties');
        }

        return response()->json([
            'success' => true,
            'message' => "Import complete: {$created} created, {$skippedExisting} skipped (slug already exists), {$skippedInvalid} invalid rows skipped.",
            'data' => [
                'created' => $created,
                'skipped_existing' => $skippedExisting,
                'skipped_invalid' => $skippedInvalid,
            ],
        ]);
    }
}
