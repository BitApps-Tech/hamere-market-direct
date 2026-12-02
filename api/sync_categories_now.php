<?php

require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$seeder = new Database\Seeders\MarketCategorySeeder();
$seeder->setCommand(new class {
    public function info($m) { echo $m . PHP_EOL; }
    public function error($m) { fwrite(STDERR, $m . PHP_EOL); }
});
$seeder->run();

$cats = App\Models\MenuCategory::withCount([
    'menuItems',
    'menuItems as active_items_count' => fn ($q) => $q->where('is_active', true),
])->orderBy('order')->get();

foreach ($cats as $c) {
    echo sprintf(
        "id=%d order=%d active_items=%d slug=%s name=%s\n",
        $c->id,
        $c->order,
        $c->active_items_count,
        $c->slug,
        $c->name
    );
}

echo 'categories=' . $cats->count()
    . ' active_products=' . App\Models\MenuItem::where('is_active', true)->count()
    . ' total_products=' . App\Models\MenuItem::count()
    . PHP_EOL;
