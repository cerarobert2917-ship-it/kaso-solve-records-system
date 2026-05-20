<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $year = $request->query('year', date('Y'));

        $statusCounts = DB::table('cases')
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        $totalCases       = $statusCounts->sum();
        $pending          = $statusCounts->get('Pending', 0);
        $settled          = $statusCounts->get('Settled', 0);
        $unsettled        = $statusCounts->get('Unsettled', 0);

        $upcomingHearings = DB::table('hearing_schedules')
            ->where('status', 'Scheduled')
            ->count();

        $monthlyRaw = DB::table('cases')
            ->selectRaw('MONTH(date_filed) as month, COUNT(*) as count')
            ->whereYear('date_filed', $year)
            ->groupByRaw('MONTH(date_filed)')
            ->pluck('count', 'month');

        $monthlyCounts = [];
        for ($i = 1; $i <= 12; $i++) {
            $monthlyCounts[] = (int) ($monthlyRaw->get($i, 0));
        }

        return response()->json([
            'success'          => true,
            'totalCases'       => $totalCases,
            'pending'          => $pending,
            'settled'          => $settled,
            'unsettled'        => $unsettled,
            'upcomingHearings' => $upcomingHearings,
            'monthlyCounts'    => $monthlyCounts,
            'year'             => (int) $year,
        ]);
    }
}
