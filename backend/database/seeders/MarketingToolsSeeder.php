<?php

namespace Database\Seeders;

use App\Models\MtCategory;
use App\Models\MtContent;
use App\Models\MtSubcategory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class MarketingToolsSeeder extends Seeder
{
    public function run(): void
    {
        $cats = [
            [
                'name' => 'Greetings',
                'content_type' => 'both',
                'subs' => ['Good Morning', 'Festival Wishes', 'Motivation'],
            ],
            [
                'name' => 'Business',
                'content_type' => 'both',
                'subs' => ['Trust & Quality', 'Electrical & Services'],
            ],
            [
                'name' => 'Offers',
                'content_type' => 'both',
                'subs' => ['Weekend Offers', 'Month End Offer'],
            ],
            [
                'name' => 'Follow-up Messages',
                'content_type' => 'text',
                'subs' => ['Lead Welcome', 'Proposal Follow-up'],
            ],
        ];

        $catMap = [];
        $subMap = [];

        foreach ($cats as $c) {
            $cat = MtCategory::updateOrCreate(
                ['slug' => Str::slug($c['name'])],
                [
                    'name' => $c['name'],
                    'content_type' => $c['content_type'],
                    'status' => 'Active',
                ]
            );
            $catMap[$c['name']] = $cat;

            foreach ($c['subs'] as $sName) {
                $sub = MtSubcategory::updateOrCreate(
                    ['category_id' => $cat->id, 'slug' => Str::slug($sName)],
                    ['name' => $sName]
                );
                $subMap[$sName] = $sub;
            }
        }

        // Seed Image Contents (reusing crisp generated SVGs from whatsapp-samples)
        $imageItems = [
            [
                'category' => 'Greetings',
                'sub' => 'Good Morning',
                'title' => 'Good Morning — Fresh Start',
                'image_path' => '/whatsapp-samples/good-morning.svg',
                'default_caption' => 'Start your day with balanced goals and bright prospects.',
            ],
            [
                'category' => 'Greetings',
                'sub' => 'Festival Wishes',
                'title' => 'Festive Greetings & Joy',
                'image_path' => '/whatsapp-samples/festival-wishes.svg',
                'default_caption' => 'Warm festive wishes from our team to yours!',
            ],
            [
                'category' => 'Business',
                'sub' => 'Trust & Quality',
                'title' => '100% Satisfaction Guarantee',
                'image_path' => '/whatsapp-samples/satisfaction-guarantee.svg',
                'default_caption' => 'Quality products & reliable service.',
            ],
            [
                'category' => 'Offers',
                'sub' => 'Weekend Offers',
                'title' => 'Weekend Mega Sale 20% Off',
                'image_path' => '/whatsapp-samples/weekend-sale.svg',
                'default_caption' => 'Flat 20% discount on Sundays — Limited Time!',
            ],
        ];

        foreach ($imageItems as $item) {
            MtContent::updateOrCreate(
                ['title' => $item['title'], 'content_type' => 'image'],
                [
                    'category_id' => $catMap[$item['category']]->id,
                    'subcategory_id' => $subMap[$item['sub']]->id,
                    'image_path' => $item['image_path'],
                    'default_caption' => $item['default_caption'],
                ]
            );
        }

        // Seed Text Contents
        $textItems = [
            [
                'category' => 'Follow-up Messages',
                'sub' => 'Lead Welcome',
                'title' => 'New Lead Welcome Message',
                'text_body' => "Hello {{name}},\nThank you for connecting with {{business_name}}! Let us know a convenient time for a quick discovery call.",
            ],
            [
                'category' => 'Follow-up Messages',
                'sub' => 'Proposal Follow-up',
                'title' => 'Proposal Follow-up Reminder',
                'text_body' => "Hi {{name}},\nJust following up on the proposal we shared from {{business_name}}. Happy to answer any questions or schedule a quick walkthrough!",
            ],
            [
                'category' => 'Offers',
                'sub' => 'Weekend Offers',
                'title' => 'Weekend Offer Broadcast Text',
                'text_body' => "Special Weekend Offer from {{business_name}}!\nEnjoy Flat 20% OFF on all orders placed before Sunday midnight. Call {{phone}} to book now!",
            ],
        ];

        foreach ($textItems as $item) {
            MtContent::updateOrCreate(
                ['title' => $item['title'], 'content_type' => 'text'],
                [
                    'category_id' => $catMap[$item['category']]->id,
                    'subcategory_id' => $subMap[$item['sub']]->id,
                    'text_body' => $item['text_body'],
                ]
            );
        }
    }
}
