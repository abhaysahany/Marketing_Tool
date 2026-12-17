<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use App\Models\Lead;
use App\Models\MarketingCampaign;
use App\Models\MarketingStrategy;
use App\Models\MtSavedContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function overview(Request $request): JsonResponse
    {
        $user = $request->user();
        $isAdmin = (bool) $user->is_admin;
        $today = now()->toDateString();

        $contactsQuery = Contact::query();
        $leadsQuery = Lead::query();
        $savedQuery = MtSavedContent::query();

        if (! $isAdmin) {
            $contactsQuery->where('user_id', $user->id);
            $leadsQuery->where('user_id', $user->id);
        }
        $savedQuery->where('user_id', $user->id);

        $leads = (clone $leadsQuery)->get();
        $openLeads = $leads->whereNotIn('lead_status', ['Won', 'Lost']);
        $wonLeads = $leads->where('lead_status', 'Won');

        $followUpsDue = (clone $leadsQuery)
            ->whereNotIn('lead_status', ['Won', 'Lost'])
            ->whereNotNull('next_follow_up_date')
            ->where('next_follow_up_date', '<=', $today)
            ->orderBy('next_follow_up_date')
            ->limit(6)
            ->get(['id', 'lead_code', 'company_name', 'contact_name', 'lead_status', 'next_follow_up_date', 'estimated_deal_value']);

        return response()->json([
            'metrics' => [
                'total_contacts' => $contactsQuery->count(),
                'total_leads' => $leads->count(),
                'open_leads' => $openLeads->count(),
                'deals_won' => $wonLeads->count(),
                'pipeline_value' => (float) $openLeads->sum('estimated_deal_value'),
                'won_value' => (float) $wonLeads->sum('estimated_deal_value'),
                'active_strategies' => MarketingStrategy::where('status', 'Active')->count(),
                'active_campaigns' => MarketingCampaign::where('status', 'Active')->count(),
                'saved_templates' => (clone $savedQuery)->where('content_type', 'image')->count(),
                'saved_texts' => (clone $savedQuery)->where('content_type', 'text')->count(),
            ],
            'follow_ups_due' => $followUpsDue,
        ]);
    }
}
