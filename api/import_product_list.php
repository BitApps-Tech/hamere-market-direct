<?php

require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Media;
use App\Models\MenuCategory;
use App\Models\MenuItem;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

$jsonPath = __DIR__ . '/storage/app/product_list_import.json';
if (!file_exists($jsonPath)) {
    fwrite(STDERR, "Missing import JSON. Run import_product_list.py first.\n");
    exit(1);
}

$payload = json_decode(file_get_contents($jsonPath), true);
if (!$payload) {
    fwrite(STDERR, "Invalid JSON payload.\n");
    exit(1);
}

DB::beginTransaction();
try {
    $categoryIds = [];
    foreach ($payload['categories'] as $category) {
        $row = MenuCategory::updateOrCreate(
            ['slug' => $category['slug']],
            [
                'name' => $category['name'],
                'description' => 'Imported from ProductList',
                'is_active' => true,
                'order' => $category['order'],
            ]
        );
        $categoryIds[$category['slug']] = $row->id;
    }

    $created = 0;
    $updated = 0;
    foreach ($payload['products'] as $product) {
        $absolute = storage_path('app/public/' . $product['image_path']);
        if (!file_exists($absolute)) {
            throw new RuntimeException('Missing image: ' . $absolute);
        }

        $size = filesize($absolute);
        $imageInfo = @getimagesize($absolute);
        $media = Media::updateOrCreate(
            ['path' => $product['image_path']],
            [
                'disk' => 'public',
                'mime' => 'image/jpeg',
                'size' => $size ?: 0,
                'width' => $imageInfo[0] ?? 800,
                'height' => $imageInfo[1] ?? 800,
                'title' => $product['image_title'],
                'alt' => $product['image_title'],
            ]
        );

        $categoryId = $categoryIds[$product['category_slug']] ?? null;
        if (!$categoryId) {
            throw new RuntimeException('Missing category for ' . $product['slug']);
        }

        $item = MenuItem::updateOrCreate(
            ['slug' => $product['slug']],
            [
                'category_id' => $categoryId,
                'name' => $product['name'],
                'name_zh' => null,
                'description' => 'SKU: ' . $product['sku'],
                'price' => $product['price'],
                'unit' => $product['unit'],
                'stock_status' => $product['stock_status'] ?? 'stock',
                'is_special' => (bool) ($product['is_special'] ?? false),
                'is_active' => (bool) ($product['is_active'] ?? true),
                'image_id' => $media->id,
                'order' => $product['order'],
            ]
        );

        if ($item->wasRecentlyCreated) {
            $created++;
        } else {
            $updated++;
        }
    }

    Cache::forget('public.menu_categories');
    DB::commit();

    echo "Import complete. created={$created} updated={$updated} categories=" . count($categoryIds) . PHP_EOL;
} catch (Throwable $e) {
    DB::rollBack();
    fwrite(STDERR, $e->getMessage() . PHP_EOL);
    exit(1);
}
