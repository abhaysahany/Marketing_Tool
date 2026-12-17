<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MarketingCampaign;
use App\Models\MarketingStrategy;
use App\Models\MarketingTactic;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MarketingStrategyController extends Controller
{
    private const LISTS = [
        'strategy_statuses' => ['Planned', 'Active', 'Paused', 'Completed', 'Cancelled'],
        'campaign_statuses' => ['Idea', 'Planned', 'Active', 'On Hold', 'Completed', 'Cancelled'],
        'tactic_statuses' => ['Not Started', 'In Progress', 'Blocked', 'Completed', 'Dropped'],
        'channels' => [
            'LinkedIn', 'Email', 'Google Search', 'SEO', 'Website', 'Referral',
            'WhatsApp', 'Facebook', 'Instagram', 'YouTube', 'Events',
            'Cold Calling', 'Partnerships', 'Other',
        ],
        'priorities' => ['High', 'Medium', 'Low'],
        'funnel_stages' => ['Awareness', 'Consideration', 'Conversion', 'Retention', 'Referral'],
        'goal_types' => [
            'Leads', 'Sales', 'Traffic', 'Brand Awareness', 'Engagement',
            'Meetings', 'App Downloads', 'Retention', 'Other',
        ],
        'owners' => [
            'Marketing', 'Business Development', 'Content', 'Design',
            'Sales', 'Founder', 'Agency', 'Other',
        ],
    ];

    /**
     * Summary dashboard metrics & dropdown lists (visible to all authenticated users).
     */
    public function overview(): JsonResponse
    {
        return response()->json([
            'summary' => [
                'strategies_total' => MarketingStrategy::count(),
                'active_strategies' => MarketingStrategy::where('status', 'Active')->count(),
                'campaigns_total' => MarketingCampaign::count(),
                'active_campaigns' => MarketingCampaign::where('status', 'Active')->count(),
                'tactics_total' => MarketingTactic::count(),
                'tactics_in_progress' => MarketingTactic::where('status', 'In Progress')->count(),
                'tactics_completed' => MarketingTactic::where('status', 'Completed')->count(),
                'total_budget' => (float) MarketingCampaign::sum('budget'),
            ],
            'lists' => self::LISTS,
        ]);
    }

    /**
     * Full Strategy -> Campaign -> Tactic Genealogy tree (visible to all users).
     */
    public function genealogy(): JsonResponse
    {
        $strategies = MarketingStrategy::with([
            'campaigns' => fn ($q) => $q->orderBy('campaign_code'),
            'campaigns.tactics' => fn ($q) => $q->orderBy('tactic_code'),
        ])
            ->orderBy('strategy_code')
            ->get();

        return response()->json([
            'genealogy' => $strategies,
        ]);
    }

    public function strategies(): JsonResponse
    {
        $strategies = MarketingStrategy::withCount('campaigns')
            ->orderBy('strategy_code')
            ->get();

        return response()->json(['strategies' => $strategies]);
    }

    public function storeStrategy(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'strategy_code' => ['nullable', 'string', 'max:32', 'unique:marketing_strategies,strategy_code'],
            'name' => ['required', 'string', 'max:255'],
            'target_audience' => ['nullable', 'string'],
            'core_offer' => ['nullable', 'string'],
            'primary_goal' => ['required', 'string', 'max:80'],
            'kpi_metric' => ['nullable', 'string', 'max:120'],
            'target_value' => ['nullable', 'numeric', 'min:0'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date'],
            'owner' => ['required', 'string', 'max:100'],
            'status' => ['required', 'string', 'max:40'],
            'notes' => ['nullable', 'string'],
        ]);

        $validated['strategy_code'] = ($validated['strategy_code'] ?? null)
            ?: $this->nextCode(MarketingStrategy::class, 'strategy_code', 'S');
        $validated['target_value'] = $validated['target_value'] ?? 0;
        $validated['created_by'] = $request->user()?->id;

        $strategy = MarketingStrategy::create($validated);

        return response()->json(['strategy' => $strategy], 201);
    }

    public function updateStrategy(Request $request, MarketingStrategy $strategy): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'target_audience' => ['nullable', 'string'],
            'core_offer' => ['nullable', 'string'],
            'primary_goal' => ['sometimes', 'required', 'string', 'max:80'],
            'kpi_metric' => ['nullable', 'string', 'max:120'],
            'target_value' => ['nullable', 'numeric', 'min:0'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date'],
            'owner' => ['sometimes', 'required', 'string', 'max:100'],
            'status' => ['sometimes', 'required', 'string', 'max:40'],
            'notes' => ['nullable', 'string'],
        ]);

        $strategy->update($validated);

        return response()->json(['strategy' => $strategy]);
    }

    public function destroyStrategy(MarketingStrategy $strategy): JsonResponse
    {
        $strategy->delete();

        return response()->json(['message' => 'Strategy deleted.']);
    }

    public function campaigns(Request $request): JsonResponse
    {
        $query = MarketingCampaign::with('strategy:id,strategy_code,name')
            ->withCount('tactics')
            ->orderBy('campaign_code');

        if ($request->filled('strategy_id')) {
            $query->where('strategy_id', $request->integer('strategy_id'));
        }

        return response()->json(['campaigns' => $query->get()]);
    }

    public function storeCampaign(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'campaign_code' => ['nullable', 'string', 'max:32', 'unique:marketing_campaigns,campaign_code'],
            'strategy_id' => ['required', 'exists:marketing_strategies,id'],
            'name' => ['required', 'string', 'max:255'],
            'objective' => ['nullable', 'string'],
            'target_audience' => ['nullable', 'string'],
            'offer_message' => ['nullable', 'string'],
            'channel' => ['required', 'string', 'max:80'],
            'funnel_stage' => ['required', 'string', 'max:60'],
            'primary_kpi' => ['nullable', 'string', 'max:120'],
            'target_value' => ['nullable', 'numeric', 'min:0'],
            'actual_result' => ['nullable', 'numeric', 'min:0'],
            'budget' => ['nullable', 'numeric', 'min:0'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date'],
            'owner' => ['required', 'string', 'max:100'],
            'status' => ['required', 'string', 'max:40'],
        ]);

        $validated['campaign_code'] = ($validated['campaign_code'] ?? null)
            ?: $this->nextCode(MarketingCampaign::class, 'campaign_code', 'C');
        $validated['target_value'] = $validated['target_value'] ?? 0;
        $validated['actual_result'] = $validated['actual_result'] ?? 0;
        $validated['budget'] = $validated['budget'] ?? 0;
        $validated['created_by'] = $request->user()?->id;

        $campaign = MarketingCampaign::create($validated)->load('strategy:id,strategy_code,name');

        return response()->json(['campaign' => $campaign], 201);
    }

    public function updateCampaign(Request $request, MarketingCampaign $campaign): JsonResponse
    {
        $validated = $request->validate([
            'strategy_id' => ['sometimes', 'required', 'exists:marketing_strategies,id'],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'objective' => ['nullable', 'string'],
            'target_audience' => ['nullable', 'string'],
            'offer_message' => ['nullable', 'string'],
            'channel' => ['sometimes', 'required', 'string', 'max:80'],
            'funnel_stage' => ['sometimes', 'required', 'string', 'max:60'],
            'primary_kpi' => ['nullable', 'string', 'max:120'],
            'target_value' => ['nullable', 'numeric', 'min:0'],
            'actual_result' => ['nullable', 'numeric', 'min:0'],
            'budget' => ['nullable', 'numeric', 'min:0'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date'],
            'owner' => ['sometimes', 'required', 'string', 'max:100'],
            'status' => ['sometimes', 'required', 'string', 'max:40'],
        ]);

        $campaign->update($validated);

        return response()->json(['campaign' => $campaign->load('strategy:id,strategy_code,name')]);
    }

    public function destroyCampaign(MarketingCampaign $campaign): JsonResponse
    {
        $campaign->delete();

        return response()->json(['message' => 'Campaign deleted.']);
    }

    public function tactics(Request $request): JsonResponse
    {
        $query = MarketingTactic::with('campaign:id,campaign_code,name,strategy_id', 'campaign.strategy:id,strategy_code,name')
            ->orderBy('tactic_code');

        if ($request->filled('campaign_id')) {
            $query->where('campaign_id', $request->integer('campaign_id'));
        }

        return response()->json(['tactics' => $query->get()]);
    }

    public function storeTactic(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'tactic_code' => ['nullable', 'string', 'max:32', 'unique:marketing_tactics,tactic_code'],
            'campaign_id' => ['required', 'exists:marketing_campaigns,id'],
            'title' => ['required', 'string', 'max:255'],
            'channel_format' => ['nullable', 'string', 'max:80'],
            'execution_details' => ['nullable', 'string'],
            'owner' => ['required', 'string', 'max:100'],
            'priority' => ['required', 'string', 'max:30'],
            'start_date' => ['nullable', 'date'],
            'due_date' => ['nullable', 'date'],
            'status' => ['required', 'string', 'max:40'],
            'effort_hours' => ['nullable', 'numeric', 'min:0'],
            'output_result' => ['nullable', 'string', 'max:255'],
            'metric_value' => ['nullable', 'numeric', 'min:0'],
            'next_step' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
        ]);

        $validated['tactic_code'] = ($validated['tactic_code'] ?? null)
            ?: $this->nextCode(MarketingTactic::class, 'tactic_code', 'T');
        $validated['effort_hours'] = $validated['effort_hours'] ?? 0;
        $validated['metric_value'] = $validated['metric_value'] ?? 0;
        $validated['created_by'] = $request->user()?->id;

        $tactic = MarketingTactic::create($validated)
            ->load('campaign:id,campaign_code,name,strategy_id', 'campaign.strategy:id,strategy_code,name');

        return response()->json(['tactic' => $tactic], 201);
    }

    public function updateTactic(Request $request, MarketingTactic $tactic): JsonResponse
    {
        $validated = $request->validate([
            'campaign_id' => ['sometimes', 'required', 'exists:marketing_campaigns,id'],
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'channel_format' => ['nullable', 'string', 'max:80'],
            'execution_details' => ['nullable', 'string'],
            'owner' => ['sometimes', 'required', 'string', 'max:100'],
            'priority' => ['sometimes', 'required', 'string', 'max:30'],
            'start_date' => ['nullable', 'date'],
            'due_date' => ['nullable', 'date'],
            'status' => ['sometimes', 'required', 'string', 'max:40'],
            'effort_hours' => ['nullable', 'numeric', 'min:0'],
            'output_result' => ['nullable', 'string', 'max:255'],
            'metric_value' => ['nullable', 'numeric', 'min:0'],
            'next_step' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
        ]);

        $tactic->update($validated);

        return response()->json([
            'tactic' => $tactic->load('campaign:id,campaign_code,name,strategy_id', 'campaign.strategy:id,strategy_code,name'),
        ]);
    }

    public function destroyTactic(MarketingTactic $tactic): JsonResponse
    {
        $tactic->delete();

        return response()->json(['message' => 'Tactic deleted.']);
    }

    private function nextCode(string $modelClass, string $column, string $prefix): string
    {
        $count = $modelClass::count() + 1;
        do {
            $candidate = sprintf('%s-%03d', $prefix, $count);
            $exists = $modelClass::where($column, $candidate)->exists();
            $count++;
        } while ($exists);

        return $candidate;
    }
}
