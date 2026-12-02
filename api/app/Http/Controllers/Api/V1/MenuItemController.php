<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\MenuItem\StoreMenuItemRequest;
use App\Http\Requests\MenuItem\UpdateMenuItemRequest;
use App\Http\Resources\MenuItemResource;
use App\Models\MenuCategory;
use App\Models\MenuItem;
use App\Support\CsvImport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class MenuItemController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return AnonymousResourceCollection
     */
    public function index()
    {
        $query = MenuItem::query()->with(['category', 'image']);

        // Search by name or description
        if (request()->filled('search')) {
            $search = request('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Filter by category
        if (request()->has('category_id')) {
            $query->where('category_id', request('category_id'));
        }

        // Filter by is_active
        if (request()->has('is_active')) {
            $query->where('is_active', request('is_active'));
        }

        // Filter by is_special
        if (request()->has('is_special')) {
            $query->where('is_special', request('is_special'));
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

        $items = $query->paginate(request('per_page', 15));

        return MenuItemResource::collection($items);
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param StoreMenuItemRequest $request
     * @return JsonResponse
     */
    public function store(StoreMenuItemRequest $request)
    {
        $item = MenuItem::create($request->validated());

        // Clear menu cache to show updates immediately
        Cache::forget('public.menu_categories');

        return response()->json([
            'success' => true,
            'message' => 'Menu item created successfully.',
            'data' => new MenuItemResource($item->load(['category', 'image'])),
        ], 201);
    }

    /**
     * Display the specified resource.
     *
     * @param MenuItem $menuItem
     * @return MenuItemResource
     */
    public function show(MenuItem $menuItem)
    {
        $menuItem->load(['category', 'image']);
        return new MenuItemResource($menuItem);
    }

    /**
     * Update the specified resource in storage.
     *
     * @param UpdateMenuItemRequest $request
     * @param MenuItem $menuItem
     * @return JsonResponse
     */
    public function update(UpdateMenuItemRequest $request, MenuItem $menuItem)
    {
        $menuItem->update($request->validated());
        $menuItem->load(['category', 'image']);

        // Clear menu cache to show updates immediately
        Cache::forget('public.menu_categories');

        return response()->json([
            'success' => true,
            'message' => 'Menu item updated successfully.',
            'data' => new MenuItemResource($menuItem),
        ]);
    }

    /**
     * Remove the specified resource from storage.
     *
     * @param MenuItem $menuItem
     * @return JsonResponse
     */
    public function destroy(MenuItem $menuItem)
    {
        $menuItem->delete();

        // Clear menu cache to show updates immediately
        Cache::forget('public.menu_categories');

        return response()->json([
            'success' => true,
            'message' => 'Menu item deleted successfully.',
        ]);
    }

    /**
     * Import menu items from a CSV (header row required).
     * Columns: name, price (required); category_id or category_slug or category_name/category;
     * optional: slug, description, is_special, is_active, order.
     */
    public function import(Request $request): JsonResponse
    {
        $this->authorize('create', MenuItem::class);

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
                'message' => 'No data rows found. Include a header row and at least one data row.',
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

            $category = null;
            $categoryIdCell = CsvImport::cell($row, ['category_id']);
            if ($categoryIdCell !== '' && ctype_digit($categoryIdCell)) {
                $category = MenuCategory::find((int) $categoryIdCell);
            }
            if ($category === null) {
                $catSlug = CsvImport::cell($row, ['category_slug']);
                if ($catSlug !== '') {
                    $category = MenuCategory::where('slug', Str::slug($catSlug))->first();
                }
            }
            if ($category === null) {
                $catName = CsvImport::cell($row, ['category_name', 'category']);
                if ($catName !== '') {
                    $category = MenuCategory::whereRaw('LOWER(name) = ?', [mb_strtolower($catName)])->first();
                }
            }
            if ($category === null) {
                $skippedInvalid++;

                continue;
            }

            $priceCell = str_replace(',', '.', CsvImport::cell($row, ['price']));
            if ($priceCell === '' || ! is_numeric($priceCell)) {
                $skippedInvalid++;

                continue;
            }
            $price = round((float) $priceCell, 2);

            $slugRaw = CsvImport::cell($row, ['slug']);
            $finalSlug = $slugRaw !== '' ? Str::slug($slugRaw) : Str::slug($name);
            if ($finalSlug === '') {
                $skippedInvalid++;

                continue;
            }

            if (MenuItem::withTrashed()->where('slug', $finalSlug)->exists()) {
                $skippedExisting++;

                continue;
            }

            $description = CsvImport::cell($row, ['description']);
            $isSpecial = CsvImport::parseBool(CsvImport::cell($row, ['is_special', 'special']), false);
            $isActive = CsvImport::parseBool(CsvImport::cell($row, ['is_active', 'active']), true);
            $order = CsvImport::parseInt(CsvImport::cell($row, ['order', 'sort']), 0);

            MenuItem::create([
                'category_id' => $category->id,
                'name' => $name,
                'slug' => $finalSlug,
                'description' => $description !== '' ? $description : null,
                'price' => $price,
                'is_special' => $isSpecial,
                'is_active' => $isActive,
                'image_id' => null,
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
