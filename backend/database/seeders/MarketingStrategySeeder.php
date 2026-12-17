<?php

namespace Database\Seeders;

use App\Models\MarketingCampaign;
use App\Models\MarketingStrategy;
use App\Models\MarketingTactic;
use Illuminate\Database\Seeder;

class MarketingStrategySeeder extends Seeder
{
    public function run(): void
    {
        $s1 = MarketingStrategy::updateOrCreate(
            ['strategy_code' => 'S-001'],
            [
                'name' => 'US B2B Software Lead Generation',
                'target_audience' => 'US small and mid-sized businesses',
                'core_offer' => 'Custom web/app development with discovery call',
                'primary_goal' => 'Leads',
                'kpi_metric' => 'Qualified leads',
                'target_value' => 50,
                'owner' => 'Business Development',
                'status' => 'Active',
                'notes' => 'Example row — replace with your actual strategy.',
            ]
        );

        $s2 = MarketingStrategy::updateOrCreate(
            ['strategy_code' => 'S-002'],
            [
                'name' => 'Authority & Trust Building',
                'target_audience' => 'Founders, decision-makers, technical buyers',
                'core_offer' => 'Case studies, expertise and proof of delivery',
                'primary_goal' => 'Brand Awareness',
                'kpi_metric' => 'Discovery calls influenced',
                'target_value' => 15,
                'owner' => 'Marketing',
                'status' => 'Planned',
                'notes' => 'Example row — replace or delete.',
            ]
        );

        $c1 = MarketingCampaign::updateOrCreate(
            ['campaign_code' => 'C-001'],
            [
                'strategy_id' => $s1->id,
                'name' => 'LinkedIn Founder Outreach',
                'objective' => 'Book qualified discovery calls',
                'target_audience' => 'US SaaS / SMB founders',
                'offer_message' => 'Free project consultation',
                'channel' => 'LinkedIn',
                'funnel_stage' => 'Conversion',
                'primary_kpi' => 'Qualified meetings',
                'target_value' => 10,
                'actual_result' => 0,
                'budget' => 15000,
                'owner' => 'Business Development',
                'status' => 'Active',
            ]
        );

        MarketingCampaign::updateOrCreate(
            ['campaign_code' => 'C-002'],
            [
                'strategy_id' => $s1->id,
                'name' => 'Website Landing Page + Search',
                'objective' => 'Generate inbound project enquiries',
                'target_audience' => 'US businesses searching for development partners',
                'offer_message' => 'Request a project estimate',
                'channel' => 'Google Search',
                'funnel_stage' => 'Conversion',
                'primary_kpi' => 'Qualified leads',
                'target_value' => 20,
                'actual_result' => 0,
                'budget' => 25000,
                'owner' => 'Marketing',
                'status' => 'Planned',
            ]
        );

        $c3 = MarketingCampaign::updateOrCreate(
            ['campaign_code' => 'C-003'],
            [
                'strategy_id' => $s2->id,
                'name' => 'Case Study Publishing',
                'objective' => 'Build credibility and support sales conversations',
                'target_audience' => 'Prospects evaluating vendors',
                'offer_message' => 'Relevant project outcomes',
                'channel' => 'LinkedIn',
                'funnel_stage' => 'Consideration',
                'primary_kpi' => 'Engagement',
                'target_value' => 100,
                'actual_result' => 0,
                'budget' => 5000,
                'owner' => 'Content',
                'status' => 'Planned',
            ]
        );

        MarketingTactic::updateOrCreate(
            ['tactic_code' => 'T-001'],
            [
                'campaign_id' => $c1->id,
                'title' => 'Build a list of 100 relevant founders',
                'channel_format' => 'LinkedIn',
                'execution_details' => 'Use agreed ICP filters; verify fit before outreach.',
                'owner' => 'Business Development',
                'priority' => 'High',
                'status' => 'In Progress',
                'effort_hours' => 4.0,
                'output_result' => 'Prospect list',
                'metric_value' => 0,
                'next_step' => 'Review list quality',
                'notes' => 'Example task.',
            ]
        );

        MarketingTactic::updateOrCreate(
            ['tactic_code' => 'T-002'],
            [
                'campaign_id' => $c1->id,
                'title' => 'Write 3-message outreach sequence',
                'channel_format' => 'LinkedIn',
                'execution_details' => 'Create personalized opening, follow-up and meeting ask.',
                'owner' => 'Marketing',
                'priority' => 'High',
                'status' => 'Not Started',
                'effort_hours' => 3.0,
                'output_result' => 'Approved sequence',
                'metric_value' => 0,
                'next_step' => 'Get review',
                'notes' => 'Example task.',
            ]
        );

        MarketingTactic::updateOrCreate(
            ['tactic_code' => 'T-003'],
            [
                'campaign_id' => $c3->id,
                'title' => 'Publish one customer case study',
                'channel_format' => 'LinkedIn',
                'execution_details' => 'Problem -> solution -> measurable outcome -> CTA.',
                'owner' => 'Content',
                'priority' => 'Medium',
                'status' => 'Not Started',
                'effort_hours' => 5.0,
                'output_result' => 'Published post',
                'metric_value' => 0,
                'next_step' => 'Collect performance data',
                'notes' => 'Example task.',
            ]
        );
    }
}
