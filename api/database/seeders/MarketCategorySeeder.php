<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\MenuCategory;
use App\Models\MenuItem;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class MarketCategorySeeder extends Seeder
{
    public function run()
    {
        $jsonPath = storage_path('app/product_list_import.json');
        if (!file_exists($jsonPath)) {
            $this->command?->error('Missing storage/app/product_list_import.json. Run import_product_list.py first.');
            return;
        }

        $payload = json_decode(file_get_contents($jsonPath), true);
        if (!$payload || empty($payload['categories']) || empty($payload['products'])) {
            $this->command?->error('Invalid product_list_import.json payload.');
            return;
        }

        DB::transaction(function () use ($payload) {
            $keepSlugs = [];
            $categoryIds = [];

            foreach ($payload['categories'] as $category) {
                $row = MenuCategory::updateOrCreate(
                    ['slug' => $category['slug']],
                    [
                        'name' => $category['name'],
                        'description' => 'Hamere Market catalog category',
                        'is_active' => true,
                        'order' => $category['order'],
                    ]
                );
                $categoryIds[$category['slug']] = $row->id;
                $keepSlugs[] = $category['slug'];
            }

            $importSlugs = [];
            foreach ($payload['products'] as $product) {
                $importSlugs[] = $product['slug'];
                $categoryId = $categoryIds[$product['category_slug']] ?? null;
                if (!$categoryId) {
                    throw new \RuntimeException('Missing category for product '.$product['slug']);
                }

                $mediaId = null;
                if (!empty($product['image_path'])) {
                    $media = Media::where('path', $product['image_path'])->first();
                    $mediaId = $media?->id;
                }

                MenuItem::withTrashed()->updateOrCreate(
                    ['slug' => $product['slug']],
                    [
                        'category_id' => $categoryId,
                        'name' => $product['name'],
                        'name_zh' => $product['name_zh'] ?? null,
                        'description' => 'SKU: '.$product['sku'],
                        'price' => $product['price'],
                        'unit' => $product['unit'],
                        'stock_status' => $product['stock_status'] ?? 'stock',
                        'is_special' => (bool) ($product['is_special'] ?? false),
                        'is_active' => true,
                        'image_id' => $mediaId,
                        'order' => $product['order'],
                        'deleted_at' => null,
                    ]
                );
            }

            // Soft-delete products that are not part of the imported catalog.
            MenuItem::whereNotIn('slug', $importSlugs)->delete();

            // Force-delete leftover products so unrelated categories can be removed safely.
            MenuItem::onlyTrashed()
                ->whereNotIn('slug', $importSlugs)
                ->forceDelete();

            // Delete unrelated categories (pastries, cakes, produce, pantry, etc.).
            MenuCategory::whereNotIn('slug', $keepSlugs)->delete();
        });

        Cache::forget('public.menu_categories');

        $this->command?->info(
            'Synced '.count($payload['categories']).' categories and '.count($payload['products']).' products.'
        );
    }
}
