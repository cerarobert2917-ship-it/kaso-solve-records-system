<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class DocumentController extends Controller
{
    public function index(Request $request)
    {
        $caseId = $request->query('case_id');

        $query = DB::table('documents as d')
            ->leftJoin('cases as c', 'd.case_id', '=', 'c.id')
            ->select('d.*', 'c.case_number')
            ->orderByDesc('d.date_uploaded');

        if ($caseId) {
            $query->where('d.case_id', $caseId);
        }

        $documents = $query->get()->map(function ($doc) {
            if (empty($doc->status)) {
                $days = now()->diffInDays($doc->date_uploaded);
                $doc->status = $days <= 7 ? 'Pending Approval' : 'Finalized';
            }
            return $doc;
        });

        return response()->json(['documents' => $documents]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'document_file' => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120',
        ]);

        $file     = $request->file('document_file');
        $filename = 'doc_' . uniqid() . '.' . $file->getClientOriginalExtension();
        $path     = $file->storeAs('uploads/documents', $filename, 'local');

        $caseRef  = $request->input('case_reference', '');
        $case     = DB::table('cases')->where('case_number', $caseRef)->first();
        $caseId   = $case ? $case->id : null;

        DB::table('documents')->insert([
            'document_name'  => $request->input('document_title'),
            'file_path'      => 'uploads/documents/' . $filename,
            'case_id'        => $caseId,
            'case_reference' => $caseRef,
            'status'         => $request->input('status', 'Pending Approval'),
            'date_uploaded'  => now(),
        ]);

        return response()->json(['success' => true]);
    }

    public function update(Request $request, $id)
    {
        DB::table('documents')->where('id', $id)->update([
            'document_name'  => $request->input('document_title'),
            'case_reference' => $request->input('case_reference'),
            'status'         => $request->input('status'),
        ]);

        return response()->json(['success' => true]);
    }

    public function destroy($id)
    {
        $doc = DB::table('documents')->find($id);
        if ($doc && $doc->file_path) {
            Storage::disk('local')->delete($doc->file_path);
        }
        DB::table('documents')->where('id', $id)->delete();
        return response()->json(['success' => true]);
    }

    public function download($id)
    {
        $doc = DB::table('documents')->find($id);
        if (!$doc || !Storage::disk('local')->exists($doc->file_path)) {
            return response()->json(['error' => 'File not found'], 404);
        }

        return Storage::disk('local')->download($doc->file_path, $doc->document_name);
    }
}
