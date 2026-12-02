<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\MenuCategory\StoreMenuCategoryRequest;
use App\Http\Requests\MenuCategory\UpdateMenuCategoryRequest;
use App\Http\Resources\MenuCategoryResource;
use App\Models\MenuCategory;
use App\Support\CsvImport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class MenuCategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return AnonymousResourceCollection
     */
    public function index()
    {
        $query = MenuCategory::query()->withCount('menuItems');

        // Search by name
        if (request()->has('search')) {
            $search = request('search');
            $query->where('name', 'like', "%{$search}%");
        }

        // Filter by is_active
        if (request()->has('is_active')) {
            $query->where('is_active', request('is_active'));
        }

        // Sort
        $sortBy = request('sort_by', 'order');
        $sortOrder = request('sort_order', 'asc');
        $query->orderBy($sortBy, $sortOrder);

        $categories = $query->paginate(request('per_page', 15));

        return MenuCategoryResource::collection($categories);
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param StoreMenuCategoryRequest $request
     * @return JsonResponse
     */
    public function store(StoreMenuCategoryRequest $request)
    {
        $validated = $request->validated();
        
        // Convert is_active to boolean if present
        if (isset($validated['is_active'])) {
            $validated['is_active'] = in_array($validated['is_active'], [1, '1', 'true', true], true);
        }
        
        $category = MenuCategory::create($validated);

        // Clear menu cache to show updates immediately
        Cache::forget('public.menu_categories');

        return response()->json([
            'success' => true,
            'message' => 'Menu category created successfully.',
            'data' => new MenuCategoryResource($category),
        ], 201);
    }

    /**
     * Display the specified resource.
     *
     * @param MenuCategory $menuCategory
     * @return MenuCategoryResource
     */
    public function show(MenuCategory $menuCategory)
    {
        $menuCategory->load('menuItems');
        return new MenuCategoryResource($menuCategory);
    }

    /**
     * Update the specified resource in storage.
     *
     * @param UpdateMenuCategoryRequest $request
     * @param MenuCategory $menuCategory
     * @return JsonResponse
     */
    public function update(UpdateMenuCategoryRequest $request, MenuCategory $menuCategory)
    {
        $validated = $request->validated();
        
        // Convert is_active to boolean if present
        if (isset($validated['is_active'])) {
            $validated['is_active'] = in_array($validated['is_active'], [1, '1', 'true', true], true);
        }
        
        // Check if category is being deactivated and has menu items
        if (isset($validated['is_active']) && !$validated['is_active']) {
            $itemCount = $menuCategory->menuItems()->count();
            if ($itemCount > 0) {
                return response()->json([
                    'success' => false,
                    'message' => "Cannot deactivate this category because it is currently used in {$itemCount} menu item(s). Please reassign or remove those items first.",
                ], 422);
            }
        }

        $menuCategory->update($validated);

        // Clear menu cache to show updates immediately
        Cache::forget('public.menu_categories');

        return response()->json([
            'success' => true,
            'message' => 'Menu category updated successfully.',
            'data' => new MenuCategoryResource($menuCategory),
        ]);
    }

    /**
     * Remove the specified resource from storage.
     *
     * @param MenuCategory $menuCategory
     * @return JsonResponse
     */
    public function destroy(MenuCategory $menuCategory)
    {
        // Check if category has menu items
        $itemCount = $menuCategory->menuItems()->count();
        if ($itemCount > 0) {
            return response()->json([
                'success' => false,
                'message' => "Cannot delete this category because it is currently used in {$itemCount} menu item(s). Please reassign or remove those items first.",
            ], 422);
        }

        $menuCategory->delete();

        // Clear menu cache to show updates immediately
        Cache::forget('public.menu_categories');

        return response()->json([
            'success' => true,
            'message' => 'Menu category deleted successfully.',
        ]);
    }

    /**
     * Import menu categories from a CSV (header row required).
     * Columns: name (required), slug, description, is_active, order.
     */
    public function import(Request $request): JsonResponse
    {
        $this->authorize('create', MenuCategory::class);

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
                'message' => 'No data rows found. Include a header row (name, slug, …) and at least one data row.',
            ], 422);
        }

        $created = 0;
        $skippedExisting = 0;
        $skippedInvalid = 0;

        foreach ($rows as $row) {
            $name = CsvImport::cell($row, ['name']);
            if ($name === '') {
                $skippedInvalid++;

                continue;
            }

            $slugRaw = CsvImport::cell($row, ['slug']);
            $slug = $slugRaw !== '' ? Str::slug($slugRaw) : Str::slug($name);
            if ($slug === '') {
                $skippedInvalid++;

                continue;
            }

            if (MenuCategory::where('slug', $slug)->exists()) {
                $skippedExisting++;

                continue;
            }

            $description = CsvImport::cell($row, ['description']);
            $isActive = CsvImport::parseBool(CsvImport::cell($row, ['is_active', 'active']), true);
            $order = CsvImport::parseInt(CsvImport::cell($row, ['order', 'sort']), 0);

            MenuCategory::create([
                'name' => $name,
                'slug' => $slug,
                'description' => $description !== '' ? $description : null,
                'is_active' => $isActive,
                'order' => $order,
            ]);
            $created++;
        }

        Cache::forget('public.menu_categories');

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

