<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    public function run()
    {
        $settings = [
            ['group' => 'site', 'key' => 'site_name', 'value' => 'Hamere Market', 'type' => 'text'],
            ['group' => 'site', 'key' => 'site_tagline', 'value' => 'Authentic Asian Groceries & Sourcing', 'type' => 'text'],
            ['group' => 'site', 'key' => 'address', 'value' => 'Addis Ababa, Ethiopia', 'type' => 'text'],
            ['group' => 'site', 'key' => 'phone', 'value' => '+251 911 000 000', 'type' => 'text'],
            ['group' => 'site', 'key' => 'whatsapp', 'value' => '251911000000', 'type' => 'text'],
            ['group' => 'site', 'key' => 'wechat', 'value' => 'HamereMarket', 'type' => 'text'],
            ['group' => 'site', 'key' => 'email', 'value' => 'info@hamermarket.com', 'type' => 'text'],
            ['group' => 'site', 'key' => 'hours', 'value' => "Mon–Sat 9:00–20:00\nSun 10:00–18:00", 'type' => 'text'],
            ['group' => 'seo', 'key' => 'meta_title', 'value' => 'Hamere Market - Authentic Asian Groceries & Sourcing', 'type' => 'text'],
            ['group' => 'seo', 'key' => 'meta_description', 'value' => 'Shop curated East Asian groceries and request custom sourcing across East Africa from Hamere Market.', 'type' => 'text'],
            ['group' => 'social', 'key' => 'facebook', 'value' => 'https://facebook.com/hamermarket', 'type' => 'text'],
            ['group' => 'social', 'key' => 'instagram', 'value' => 'https://instagram.com/hamermarket', 'type' => 'text'],
            ['group' => 'orders', 'key' => 'orders_enabled', 'value' => 'true', 'type' => 'boolean'],
            ['group' => 'orders', 'key' => 'min_order_amount', 'value' => '15.00', 'type' => 'text'],
            ['group' => 'orders', 'key' => 'lead_time_minutes', 'value' => '30', 'type' => 'text'],
        ];

        foreach ($settings as $setting) {
            Setting::updateOrCreate(
                ['group' => $setting['group'], 'key' => $setting['key']],
                ['value' => $setting['value'], 'type' => $setting['type']]
            );
        }
    }
}
