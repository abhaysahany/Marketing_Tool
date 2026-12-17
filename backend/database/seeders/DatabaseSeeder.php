<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $rootUser = User::updateOrCreate(
            ['email' => 'admin@mainpanel.test'],
            [
                'main_panel_user_id' => 'MEM-1001',
                'name' => 'Root Admin',
                'phone' => '+91 90000 10001',
                'role' => 'Root Admin',
                'business_name' => 'Main Panel HQ',
                'password' => 'root@123',
            ]
        );
        $rootUser->syncRootAdminAccess();

        User::updateOrCreate(
            ['email' => 'user@mainpanel.test'],
            [
                'main_panel_user_id' => 'MEM-2001',
                'name' => 'Simple User',
                'phone' => '+91 90000 20001',
                'role' => 'Marketer',
                'business_name' => 'Sargi Boutique Shop',
                'is_admin' => false,
                'permissions' => null,
                'password' => 'user@123',
            ]
        );

        $this->call(MarketingStrategySeeder::class);
        $this->call(WhatsappMarketingSeeder::class);
        $this->call(MarketingToolsSeeder::class);
    }
}
