<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ScheduleController extends Controller
{
    public function index()
    {
        try {
            $schedules = DB::table('hearing_schedules as hs')
                ->join('cases as c', 'hs.case_id', '=', 'c.id')
                ->select('hs.*','c.case_number','c.complainant_name','c.complainant_address','c.offender_name','c.offender_address','c.status as case_status')
                ->orderBy('hs.hearing_date')->orderBy('hs.time')->get();

            $scheduleIds = $schedules->pluck('id')->toArray();
            $allWitnesses = count($scheduleIds)
                ? DB::table('witnesses')->whereIn('schedule_id', $scheduleIds)->get()->groupBy('schedule_id')
                : collect();

            $schedules = $schedules->map(function($s) use ($allWitnesses) {
                $s->witnesses = $allWitnesses->get($s->id, collect())->values();
                return $s;
            });

            return response()->json(['schedules' => $schedules]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function store(Request $request)
    {
        try {
            // Find case by case_number
            $case = DB::table('cases')->where('case_number', $request->input('case_number'))->first();
            if (!$case) {
                return response()->json(['success' => false, 'error' => 'Case not found: ' . $request->input('case_number')], 404);
            }

            // Fix date format: convert MM/DD/YYYY or any format → YYYY-MM-DD
            $rawDate = $request->input('hearing_date');
            $hearingDate = null;
            if ($rawDate) {
                try {
                    $hearingDate = date('Y-m-d', strtotime($rawDate));
                    if ($hearingDate === '1970-01-01' || $hearingDate === false) {
                        // Try parsing MM/DD/YYYY explicitly
                        $d = \DateTime::createFromFormat('m/d/Y', $rawDate);
                        if (!$d) $d = \DateTime::createFromFormat('Y-m-d', $rawDate);
                        $hearingDate = $d ? $d->format('Y-m-d') : $rawDate;
                    }
                } catch (\Exception $e) {
                    $hearingDate = $rawDate;
                }
            }

            // Fix time format: convert 10:01 AM → 10:01 (24h for MySQL)
            $rawTime = $request->input('time');
            $hearingTime = null;
            if ($rawTime) {
                try {
                    // If already HH:MM (24h), use as-is
                    if (preg_match('/^\d{2}:\d{2}$/', $rawTime)) {
                        $hearingTime = $rawTime;
                    } else {
                        // Parse AM/PM format
                        $t = \DateTime::createFromFormat('g:i A', strtoupper($rawTime));
                        if (!$t) $t = \DateTime::createFromFormat('H:i', $rawTime);
                        $hearingTime = $t ? $t->format('H:i') : $rawTime;
                    }
                } catch (\Exception $e) {
                    $hearingTime = $rawTime;
                }
            }

            $id = DB::table('hearing_schedules')->insertGetId([
                'case_id'             => $case->id,
                'complainant_name'    => $request->input('complainant'),
                'complainant_number'  => $request->input('complainant_number', ''),
                'complainant_address' => $request->input('complainant_address'),
                'offender_name'       => $request->input('offender'),
                'offender_address'    => $request->input('offender_address'),
                'hearing_date'        => $hearingDate,
                'time'                => $hearingTime,
                'lupon_name'          => $request->input('lupon_name'),
                'hearing_type'        => $request->input('hearing_type'),
                'hearing_phase'       => $request->input('hearing_phase', 'First Hearing'),
                'status'              => $request->input('status', 'Scheduled'),
                'created_at'          => now(),
                'updated_at'          => now(),
            ]);

            // Save witnesses
            $witnesses = json_decode($request->input('witnesses', '[]'), true);
            if (is_array($witnesses)) {
                foreach ($witnesses as $i => $w) {
                    if (!empty($w['full_name'])) {
                        $photoPath = null;
                        if ($request->hasFile("witness_photo_{$i}")) {
                            $file = $request->file("witness_photo_{$i}");
                            $filename = 'witness_' . time() . '_' . $i . '.' . $file->getClientOriginalExtension();
                            $file->storeAs('uploads/witnesses', $filename, 'local');
                            $photoPath = 'uploads/witnesses/' . $filename;
                        }
                        DB::table('witnesses')->insert([
                            'case_id'     => $case->id,
                            'schedule_id' => $id,
                            'full_name'   => $w['full_name'],
                            'address'     => $w['address'] ?? '',
                            'statement'   => $w['statement'] ?? '',
                            'photo'       => $photoPath,
                            'created_at'  => now(),
                            'updated_at'  => now(),
                        ]);
                    }
                }
            }

            return response()->json(['success' => true, 'id' => $id]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, $id)
    {
        try {
            // Fix date/time formats same as store()
            $rawDate = $request->input('hearing_date');
            $hearingDate = null;
            if ($rawDate) {
                $d = \DateTime::createFromFormat('m/d/Y', $rawDate)
                    ?: \DateTime::createFromFormat('Y-m-d', $rawDate)
                    ?: null;
                $hearingDate = $d ? $d->format('Y-m-d') : date('Y-m-d', strtotime($rawDate));
            }

            $rawTime = $request->input('time');
            $hearingTime = null;
            if ($rawTime) {
                if (preg_match('/^\d{2}:\d{2}$/', $rawTime)) {
                    $hearingTime = $rawTime;
                } else {
                    $t = \DateTime::createFromFormat('g:i A', strtoupper($rawTime))
                        ?: \DateTime::createFromFormat('H:i', $rawTime)
                        ?: null;
                    $hearingTime = $t ? $t->format('H:i') : $rawTime;
                }
            }

            DB::table('hearing_schedules')->where('id', $id)->update([
                'complainant_name'    => $request->input('complainant'),
                'complainant_number'  => $request->input('complainant_number', ''),
                'complainant_address' => $request->input('complainant_address'),
                'offender_name'       => $request->input('offender'),
                'offender_address'    => $request->input('offender_address'),
                'hearing_date'        => $hearingDate,
                'time'                => $hearingTime,
                'lupon_name'          => $request->input('lupon_name'),
                'hearing_type'        => $request->input('hearing_type'),
                'hearing_phase'       => $request->input('hearing_phase'),
                'status'              => $request->input('status'),
                'updated_at'          => now(),
            ]);

            $schedule = DB::table('hearing_schedules')->find($id);
            if ($schedule) {
                $witnesses = json_decode($request->input('witnesses', '[]'), true);
                if (is_array($witnesses) && count($witnesses) > 0) {
                    $existing = DB::table('witnesses')->where('schedule_id', $id)->get()->keyBy('full_name');
                    DB::table('witnesses')->where('schedule_id', $id)->delete();
                    foreach ($witnesses as $i => $w) {
                        if (!empty($w['full_name'])) {
                            $photoPath = $w['existing_photo'] ?? null;
                            if ($request->hasFile("witness_photo_{$i}")) {
                                $file = $request->file("witness_photo_{$i}");
                                $filename = 'witness_' . time() . '_' . $i . '.' . $file->getClientOriginalExtension();
                                $file->storeAs('uploads/witnesses', $filename, 'local');
                                $photoPath = 'uploads/witnesses/' . $filename;
                            } elseif (!$photoPath && isset($existing[$w['full_name']])) {
                                $photoPath = $existing[$w['full_name']]->photo;
                            }
                            DB::table('witnesses')->insert([
                                'case_id'     => $schedule->case_id,
                                'schedule_id' => $id,
                                'full_name'   => $w['full_name'],
                                'address'     => $w['address'] ?? '',
                                'statement'   => $w['statement'] ?? '',
                                'photo'       => $photoPath,
                                'created_at'  => now(),
                                'updated_at'  => now(),
                            ]);
                        }
                    }
                }
            }

            return response()->json(['success' => true]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    public function destroy($id)
    {
        try {
            DB::table('witnesses')->where('schedule_id', $id)->delete();
            DB::table('hearing_schedules')->where('id', $id)->delete();
            return response()->json(['success' => true]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }
}