<?php

namespace Database\Seeders;

use App\Models\WhatsappCategory;
use App\Models\WhatsappSubcategory;
use App\Models\WhatsappTemplate;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class WhatsappMarketingSeeder extends Seeder
{
    public function run(): void
    {
        $sampleDir = public_path('whatsapp-samples');
        File::ensureDirectoryExists($sampleDir);

        $categoriesSpec = [
            [
                'name' => 'Greetings',
                'icon' => 'heart',
                'sort_order' => 1,
                'subs' => [
                    'Good Morning',
                    'Festival Wishes',
                    'Customer Appreciation',
                ],
            ],
            [
                'name' => 'Trending',
                'icon' => 'trending-up',
                'sort_order' => 2,
                'subs' => [
                    'Motivation',
                    'Milestone',
                ],
            ],
            [
                'name' => 'Business',
                'icon' => 'briefcase',
                'sort_order' => 3,
                'subs' => [
                    'Trust & Quality',
                    'Consultancy',
                ],
            ],
            [
                'name' => 'Offers',
                'icon' => 'percent',
                'sort_order' => 4,
                'subs' => [
                    'Weekend Offers',
                    'Month End Offer',
                    'Festive Sale',
                ],
            ],
        ];

        $categoryMap = [];
        $subMap = [];

        foreach ($categoriesSpec as $catSpec) {
            $cat = WhatsappCategory::updateOrCreate(
                ['slug' => Str::slug($catSpec['name'])],
                [
                    'name' => $catSpec['name'],
                    'icon' => $catSpec['icon'],
                    'sort_order' => $catSpec['sort_order'],
                    'is_active' => true,
                ]
            );
            $categoryMap[$catSpec['name']] = $cat;

            foreach ($catSpec['subs'] as $idx => $subName) {
                $sub = WhatsappSubcategory::updateOrCreate(
                    [
                        'category_id' => $cat->id,
                        'slug' => Str::slug($subName),
                    ],
                    [
                        'name' => $subName,
                        'sort_order' => $idx + 1,
                        'is_active' => true,
                    ]
                );
                $subMap[$subName] = $sub;
            }
        }

        $templates = [
            [
                'file' => 'good-morning.svg',
                'category' => 'Greetings',
                'sub' => 'Good Morning',
                'title' => 'Good Morning — Fresh Start',
                'default_text' => 'Wishing you a productive and bright day ahead!',
                'bg1' => '#e0f2fe',
                'bg2' => '#bae6fd',
                'accent' => '#0284c7',
                'headline' => 'GOOD MORNING',
                'subline' => 'Start your day with positivity & growth',
            ],
            [
                'file' => 'festival-wishes.svg',
                'category' => 'Greetings',
                'sub' => 'Festival Wishes',
                'title' => 'Festive Greetings & Joy',
                'default_text' => 'Warm festive wishes from our team to yours!',
                'bg1' => '#fef3c7',
                'bg2' => '#fde68a',
                'accent' => '#d97706',
                'headline' => 'FESTIVE WISHES',
                'subline' => 'Celebrating togetherness & prosperity',
            ],
            [
                'file' => 'milestone-100k.svg',
                'category' => 'Trending',
                'sub' => 'Milestone',
                'title' => '100% Customer Trust Milestone',
                'default_text' => 'Thank you for trusting us on this journey!',
                'bg1' => '#ede9fe',
                'bg2' => '#ddd6fe',
                'accent' => '#6d28d9',
                'headline' => 'THANK YOU!',
                'subline' => 'Inspired by our growing community',
            ],
            [
                'file' => 'satisfaction-guarantee.svg',
                'category' => 'Business',
                'sub' => 'Trust & Quality',
                'title' => '100% Satisfaction Guarantee',
                'default_text' => 'Flat 10% discount on Sundays',
                'bg1' => '#f1f5f9',
                'bg2' => '#e2e8f0',
                'accent' => '#1e40af',
                'headline' => '100% SATISFACTION',
                'subline' => 'Quality products & reliable service',
            ],
            [
                'file' => 'weekend-sale.svg',
                'category' => 'Offers',
                'sub' => 'Weekend Offers',
                'title' => 'Weekend Mega Sale 20% Off',
                'default_text' => 'Flat 20% discount on Sundays — Limited Time!',
                'bg1' => '#dcfce7',
                'bg2' => '#bbf7d0',
                'accent' => '#15803d',
                'headline' => 'WEEKEND SALE',
                'subline' => 'FLAT 20% OFF ON ALL ORDERS',
            ],
            [
                'file' => 'month-end-clearance.svg',
                'category' => 'Offers',
                'sub' => 'Month End Offer',
                'title' => 'Month-End Clearance Discounts',
                'default_text' => 'Grab month-end deals before stock runs out!',
                'bg1' => '#fef08a',
                'bg2' => '#facc15',
                'accent' => '#b91c1c',
                'headline' => 'MONTH-END CLEARANCE',
                'subline' => 'SPECIAL DISCOUNTS ON SELECT ITEMS',
            ],
        ];

        foreach ($templates as $tpl) {
            $headline = htmlspecialchars($tpl['headline'], ENT_XML1, 'UTF-8');
            $subline = htmlspecialchars($tpl['subline'], ENT_XML1, 'UTF-8');
            $svg = <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{$tpl['bg1']}"/>
      <stop offset="100%" stop-color="{$tpl['bg2']}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="800" fill="url(#g)"/>
  <circle cx="680" cy="140" r="180" fill="{$tpl['accent']}" opacity="0.10"/>
  <circle cx="120" cy="660" r="200" fill="{$tpl['accent']}" opacity="0.10"/>
  <rect x="70" y="210" width="660" height="380" rx="28" fill="#ffffff" fill-opacity="0.88"/>
  <text x="400" y="370" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="48" font-weight="800" fill="{$tpl['accent']}">{$headline}</text>
  <text x="400" y="445" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="600" fill="#334155">{$subline}</text>
</svg>
SVG;
            File::put($sampleDir.'/'.$tpl['file'], $svg);

            $cat = $categoryMap[$tpl['category']];
            $sub = $subMap[$tpl['sub']];

            WhatsappTemplate::updateOrCreate(
                ['image_path' => '/whatsapp-samples/'.$tpl['file']],
                [
                    'category_id' => $cat->id,
                    'subcategory_id' => $sub->id,
                    'title' => $tpl['title'],
                    'default_additional_text' => $tpl['default_text'],
                    'is_active' => true,
                ]
            );
        }
    }
}
