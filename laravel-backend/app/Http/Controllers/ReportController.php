<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $type      = $request->query('type', 'hearing_schedule');
        $startDate = $request->query('start_date');
        $endDate   = $request->query('end_date');

        $reports = match ($type) {
            'settled'   => $this->settledReports($startDate, $endDate),
            'unsettled' => $this->unsettledReports($startDate, $endDate),
            'pending'   => $this->pendingReports($startDate, $endDate),
            'monthly'   => $this->monthlyReports($startDate, $endDate),
            default     => $this->hearingReports($startDate, $endDate),
        };

        return response()->json([
            'reports' => $reports,
            'total'   => count($reports),
            'type'    => $type,
        ]);
    }

    private function hearingReports($start, $end)
    {
        $q = DB::table('hearing_schedules as h')
            ->join('cases as c', 'h.case_id', '=', 'c.id')
            ->select('c.case_number','c.complainant_name','c.complainant_address',
                     'c.offender_name','c.offender_address','c.complaint_type',
                     'h.hearing_date','h.time as hearing_time','h.status','c.date_filed');
        if ($start) $q->whereDate('h.hearing_date', '>=', $start);
        if ($end)   $q->whereDate('h.hearing_date', '<=', $end);
        return $q->orderByDesc('h.hearing_date')->get()->toArray();
    }

    private function settledReports($start, $end)
    {
        $q = DB::table('cases')
            ->select('case_number','complainant_name','complainant_address',
                     'offender_name','offender_address','complaint_type',
                     'date_filed','date_filed as display_date','status',
                     DB::raw("'' as hearing_time"))
            ->whereRaw('LOWER(TRIM(status)) = ?', ['settled']);
        if ($start) $q->whereDate('date_filed', '>=', $start);
        if ($end)   $q->whereDate('date_filed', '<=', $end);
        return $q->orderByDesc('date_filed')->get()->toArray();
    }

    private function unsettledReports($start, $end)
    {
        $q = DB::table('cases')
            ->select('case_number','complainant_name','complainant_address',
                     'offender_name','offender_address','complaint_type',
                     'date_filed','date_filed as display_date','status',
                     DB::raw("'' as hearing_time"))
            ->whereRaw('LOWER(TRIM(status)) = ?', ['unsettled']);
        if ($start) $q->whereDate('date_filed', '>=', $start);
        if ($end)   $q->whereDate('date_filed', '<=', $end);
        return $q->orderByDesc('date_filed')->get()->toArray();
    }

    private function pendingReports($start, $end)
    {
        $q = DB::table('cases')
            ->select('case_number','complainant_name','complainant_address',
                     'offender_name','offender_address','complaint_type',
                     'date_filed','date_filed as display_date','status',
                     DB::raw("'' as hearing_time"))
            ->whereRaw('LOWER(TRIM(status)) = ?', ['pending']);
        if ($start) $q->whereDate('date_filed', '>=', $start);
        if ($end)   $q->whereDate('date_filed', '<=', $end);
        return $q->orderByDesc('date_filed')->get()->toArray();
    }

    private function monthlyReports($start, $end)
    {
        $q = DB::table('cases')
            ->select('case_number','complainant_name','complainant_address',
                     'offender_name','offender_address','complaint_type',
                     'date_filed','date_filed as display_date','status',
                     DB::raw("'' as hearing_time"));
        if ($start) $q->whereDate('date_filed', '>=', $start);
        if ($end)   $q->whereDate('date_filed', '<=', $end);
        return $q->orderByDesc('date_filed')->get()->toArray();
    }
}