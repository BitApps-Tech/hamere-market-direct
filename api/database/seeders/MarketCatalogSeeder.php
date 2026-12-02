<?php

namespace Database\Seeders;

use App\Models\MenuCategory;
use App\Models\MenuItem;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class MarketCatalogSeeder extends Seeder
{
    public function run()
    {
        $categories = [
            ['name' => 'Produce', 'slug' => 'produce', 'description' => 'Fresh vegetables and produce', 'order' => 1],
            ['name' => 'Pantry', 'slug' => 'pantry', 'description' => 'Sauces, grains, and pantry staples', 'order' => 2],
            ['name' => 'Snacks', 'slug' => 'snacks', 'description' => 'Snacks and drinks', 'order' => 3],
            ['name' => 'Frozen', 'slug' => 'frozen', 'description' => 'Frozen dumplings and ready foods', 'order' => 4],
            ['name' => 'Household', 'slug' => 'household', 'description' => 'Kitchen and household goods', 'order' => 5],
        ];

        $categoryIds = [];
        foreach ($categories as $category) {
            $row = MenuCategory::updateOrCreate(
                ['slug' => $category['slug']],
                [
                    'name' => $category['name'],
                    'description' => $category['description'],
                    'is_active' => true,
                    'order' => $category['order'],
                ]
            );
            $categoryIds[$category['slug']] = $row->id;
        }

        $products = [
            ['en' => 'Shanghai Bok Choy', 'zh' => '上海青', 'category' => 'produce', 'price' => 180, 'unit' => '500g', 'stock' => 'stock'],
            ['en' => 'Premium Light Soy Sauce', 'zh' => '特级生抽', 'category' => 'pantry', 'price' => 420, 'unit' => '500ml', 'stock' => 'stock'],
            ['en' => 'Roasted Seaweed Crisps', 'zh' => '烤海苔', 'category' => 'snacks', 'price' => 260, 'unit' => '12 pack', 'stock' => 'stock'],
            ['en' => 'Pork & Chive Dumplings', 'zh' => '猪肉韭菜水饺', 'category' => 'frozen', 'price' => 680, 'unit' => '700g', 'stock' => 'preorder'],
            ['en' => 'Sichuan Chili Crisp', 'zh' => '四川香辣脆', 'category' => 'pantry', 'price' => 480, 'unit' => '280g', 'stock' => 'stock'],
            ['en' => 'Fragrant Jasmine Rice', 'zh' => '茉莉香米', 'category' => 'pantry', 'price' => 1250, 'unit' => '5kg', 'stock' => 'stock'],
            ['en' => 'Sparkling Lychee Soda', 'zh' => '荔枝汽水', 'category' => 'snacks', 'price' => 390, 'unit' => '3 bottles', 'stock' => 'preorder'],
            ['en' => 'Bamboo Chopstick Set', 'zh' => '竹筷套装', 'category' => 'household', 'price' => 520, 'unit' => '5 pairs', 'stock' => 'stock'],
            ['en' => 'Napa Cabbage', 'zh' => '大白菜', 'category' => 'produce', 'price' => 150, 'unit' => '1kg', 'stock' => 'stock'],
            ['en' => 'Aged Dark Soy Sauce', 'zh' => '老抽', 'category' => 'pantry', 'price' => 390, 'unit' => '500ml', 'stock' => 'stock'],
            ['en' => 'Wasabi Peas', 'zh' => '芥末豌豆', 'category' => 'snacks', 'price' => 220, 'unit' => '150g', 'stock' => 'stock'],
            ['en' => 'Vegetable Crystal Dumplings', 'zh' => '水晶素饺', 'category' => 'frozen', 'price' => 620, 'unit' => '600g', 'stock' => 'preorder'],
            ['en' => 'Korean Gochujang', 'zh' => '韩式辣椒酱', 'category' => 'pantry', 'price' => 540, 'unit' => '500g', 'stock' => 'stock'],
            ['en' => 'Sushi Rice', 'zh' => '寿司米', 'category' => 'pantry', 'price' => 980, 'unit' => '2kg', 'stock' => 'stock'],
            ['en' => 'Yuzu Sparkling Water', 'zh' => '柚子汽水', 'category' => 'snacks', 'price' => 360, 'unit' => '4 bottles', 'stock' => 'stock'],
            ['en' => 'Ceramic Rice Bowl Set', 'zh' => '陶瓷饭碗套装', 'category' => 'household', 'price' => 890, 'unit' => '4 bowls', 'stock' => 'stock'],
            ['en' => 'Garlic Chives', 'zh' => '韭菜', 'category' => 'produce', 'price' => 120, 'unit' => '300g', 'stock' => 'stock'],
            ['en' => 'Toasted Sesame Oil', 'zh' => '香油', 'category' => 'pantry', 'price' => 450, 'unit' => '250ml', 'stock' => 'stock'],
            ['en' => 'Matcha Rice Crackers', 'zh' => '抹茶米饼', 'category' => 'snacks', 'price' => 310, 'unit' => '180g', 'stock' => 'stock'],
            ['en' => 'Shrimp Wontons', 'zh' => '鲜虾云吞', 'category' => 'frozen', 'price' => 740, 'unit' => '500g', 'stock' => 'preorder'],
            ['en' => 'Black Bean Garlic Sauce', 'zh' => '蒜蓉豆豉酱', 'category' => 'pantry', 'price' => 410, 'unit' => '226g', 'stock' => 'stock'],
            ['en' => 'Sweet Potato Glass Noodles', 'zh' => '红薯粉条', 'category' => 'pantry', 'price' => 280, 'unit' => '400g', 'stock' => 'stock'],
            ['en' => 'Calamansi Soda', 'zh' => '青柠汽水', 'category' => 'snacks', 'price' => 340, 'unit' => '4 bottles', 'stock' => 'preorder'],
            ['en' => 'Bamboo Steamer Basket', 'zh' => '竹蒸笼', 'category' => 'household', 'price' => 760, 'unit' => '2 tiers', 'stock' => 'stock'],
            ['en' => 'Enoki Mushrooms', 'zh' => '金针菇', 'category' => 'produce', 'price' => 160, 'unit' => '200g', 'stock' => 'stock'],
            ['en' => 'Black Rice Vinegar', 'zh' => '镇江香醋', 'category' => 'pantry', 'price' => 330, 'unit' => '500ml', 'stock' => 'stock'],
            ['en' => 'Dried Shiitake Mushrooms', 'zh' => '干香菇', 'category' => 'pantry', 'price' => 870, 'unit' => '200g', 'stock' => 'stock'],
            ['en' => 'Frozen BBQ Pork Buns', 'zh' => '叉烧包', 'category' => 'frozen', 'price' => 590, 'unit' => '6 buns', 'stock' => 'preorder'],
        ];

        foreach ($products as $index => $product) {
            $slug = Str::slug($product['en']);
            MenuItem::updateOrCreate(
                ['slug' => $slug],
                [
                    'category_id' => $categoryIds[$product['category']],
                    'name' => $product['en'],
                    'name_zh' => $product['zh'],
                    'description' => null,
                    'price' => $product['price'],
                    'unit' => $product['unit'],
                    'stock_status' => $product['stock'],
                    'is_special' => $index < 8,
                    'is_active' => true,
                    'order' => $index + 1,
                ]
            );
        }

        // Keep only market categories/products active for the storefront.
        MenuItem::whereNotIn('category_id', array_values($categoryIds))->update(['is_active' => false]);
        MenuCategory::whereNotIn('slug', array_keys($categoryIds))->update(['is_active' => false]);
    }
}
