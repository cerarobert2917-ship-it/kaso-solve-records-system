<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CaseController extends Controller
{
    public function index(Request $request)
    {
        $filter = $request->query('filter', 'All');
        $search = $request->query('search', '');

        $query = DB::table('cases');

        if ($filter !== 'All') {
            $query->where('status', $filter);
        }

        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('case_number', 'LIKE', "%{$search}%")
                  ->orWhere('complainant_name', 'LIKE', "%{$search}%")
                  ->orWhere('offender_name', 'LIKE', "%{$search}%");
            });
        }

        $cases = $query->orderByDesc('created_at')->get();
        return response()->json(['cases' => $cases]);
    }

    public function store(Request $request)
    {
        // Get existing columns to avoid inserting non-existent ones
        $data = [
            'case_number'         => $request->input('case_number'),
            'complainant_name'    => $request->input('complainant_name'),
            'complainant_address' => $request->input('complainant_address'),
            'offender_name'       => $request->input('offender_name'),
            'offender_address'    => $request->input('offender_address'),
            'complaint_type'      => $request->input('complaint_type'),
            'date_filed'          => $request->input('date_filed'),
            'status'              => $request->input('status', 'Pending'),
            'created_at'          => now(),
        ];

        // Add complainant_number only if column exists
        $columns = DB::getSchemaBuilder()->getColumnListing('cases');
        if (in_array('complainant_number', $columns)) {
            $data['complainant_number'] = $request->input('complainant_number');
        }
        if (in_array('updated_at', $columns)) {
            $data['updated_at'] = now();
        }

        $id = DB::table('cases')->insertGetId($data);
        return response()->json(['success' => true, 'id' => $id]);
    }

    public function show($id)
    {
        $case = DB::table('cases')->find($id);
        if (!$case) return response()->json(['error' => 'Not found'], 404);

        $hearings  = DB::table('hearing_schedules')->where('case_id', $id)->get();
        $witnesses = DB::table('witnesses')->where('case_id', $id)->get();
        $docs      = DB::table('documents')->where('case_id', $id)->get();

        return response()->json([
            'success'            => true,
            'case'               => $case,
            'hearings'           => $hearings,
            'witnesses'          => $witnesses,
            'witness_documents'  => $docs,
        ]);
    }

    public function update(Request $request, $id)
    {
        $dateFiled = $request->input('date_filed');

        $updateData = [
            'complainant_name'    => $request->input('complainant_name'),
            'complainant_address' => $request->input('complainant_address'),
            'offender_name'       => $request->input('offender_name'),
            'offender_address'    => $request->input('offender_address'),
            'complaint_type'      => $request->input('complaint_type'),
            'status'              => $request->input('status'),
        ];

        // Only update date_filed if not empty (prevents 0000-00-00 bug)
        if (!empty($dateFiled)) {
            $updateData['date_filed'] = $dateFiled;
        }

        // Add optional columns only if they exist in the table
        $columns = DB::getSchemaBuilder()->getColumnListing('cases');
        if (in_array('complainant_number', $columns)) {
            $updateData['complainant_number'] = $request->input('complainant_number');
        }
        if (in_array('updated_at', $columns)) {
            $updateData['updated_at'] = now();
        }

        DB::table('cases')->where('id', $id)->update($updateData);

        return response()->json(['success' => true]);
    }

    public function destroy($id)
    {
        DB::table('cases')->where('id', $id)->delete();
        return response()->json(['success' => true]);
    }

    public function lookup(Request $request)
    {
        $caseNumber = $request->query('case_number', '');
        $case = DB::table('cases')->where('case_number', $caseNumber)->first();

        if (!$case) return response()->json(['success' => false, 'error' => 'Not found']);
        return response()->json(['success' => true, 'case' => $case]);
    }
}