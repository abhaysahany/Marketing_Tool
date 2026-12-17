<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MarketingPlanner;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MarketingPlannerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = MarketingPlanner::with('user:id,name')->latest('id');
        if (! $request->user()->is_admin) {
            $query->where('user_id', $request->user()->id);
        }

        return response()->json(['planners' => $query->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:180'],
            'aim' => ['nullable', 'string', 'max:255'],
            'plan_type' => ['required', 'string', 'max:80'],
            'budget' => ['nullable', 'numeric', 'min:0'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date'],
            'primary_goal' => ['required', 'string', 'max:100'],
            'status' => ['required', 'string', 'max:40'],
        ]);

        $validated['user_id'] = $request->user()->id;
        $validated['budget'] = $validated['budget'] ?? 0;

        $planner = MarketingPlanner::create($validated)->load('user:id,name');

        return response()->json(['planner' => $planner], 201);
    }

    public function update(Request $request, MarketingPlanner $planner): JsonResponse
    {
        if (! $request->user()->is_admin && $planner->user_id !== $request->user()->id) {
            abort(403, 'Forbidden.');
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:180'],
            'aim' => ['nullable', 'string', 'max:255'],
            'plan_type' => ['sometimes', 'required', 'string', 'max:80'],
            'budget' => ['nullable', 'numeric', 'min:0'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date'],
            'primary_goal' => ['sometimes', 'required', 'string', 'max:100'],
            'status' => ['sometimes', 'required', 'string', 'max:40'],
        ]);

        $planner->update($validated);

        return response()->json(['planner' => $planner->load('user:id,name')]);
    }

    public function destroy(Request $request, MarketingPlanner $planner): JsonResponse
    {
        if (! $request->user()->is_admin && $planner->user_id !== $request->user()->id) {
            abort(403, 'Forbidden.');
        }

        $planner->delete();

        return response()->json(['message' => 'Planner deleted.']);
    }
}
