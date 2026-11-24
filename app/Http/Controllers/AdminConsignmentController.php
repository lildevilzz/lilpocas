<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class AdminConsignmentController extends Controller
{
    public function index(Request $request)
    {
        $status = $request->query('status', 'pending');

        $rows = DB::table('consignments as c')
            ->join('products as p', 'p.product_id', '=', 'c.product_id')
            ->join('users as u', 'u.user_id', '=', 'c.seller_id')
            ->leftJoin('seller_profiles as sp', 'sp.user_id', '=', 'c.seller_id')
            ->leftJoin('consignment_inspections as ci', 'ci.consignment_id', '=', 'c.consignment_id')
            ->where('c.status', $status)
            ->orderBy('c.consignment_id')
            ->select(
                'c.consignment_id',
                'c.status',
                'c.agreed_price',
                'c.fee_amount',
                'c.submitted_at',
                'c.approved_by',
                'u.username as seller_username',
                'sp.shop_name as seller_shop',
                'sp.bank_name as seller_bank',
                'sp.bank_account_no as seller_bank_no',
                'p.product_id',
                'p.product_code',
                'p.product_name',
                'p.price',
                'p.stock',
                'p.type',
                'p.origin_country',
                'p.condition_grade',
                'p.image_url',
                'ci.result as inspect_result',
                'ci.note as inspect_note',
                'ci.confirmed_at as inspect_confirmed_at'
            )
            ->get();

        return response()->json(['status' => 'success', 'data' => $rows]);
    }

    public function approve($id)
    {
        return $this->decide($id, 'approved', 'Pengajuan disetujui.');
    }

    public function reject($id)
    {
        return $this->decide($id, 'rejected', 'Pengajuan ditolak.');
    }

    public function publish($id)
    {
        try {
            DB::transaction(function () use ($id) {
                DB::statement('CALL sp_admin_list_consignment(?, ?)', [(int) $id, (int) Auth::id()]);

                $productId = DB::table('consignments')
                    ->where('consignment_id', $id)
                    ->value('product_id');

                DB::table('products')
                    ->where('product_id', $productId)
                    ->update(['is_active' => true]);
            });
        } catch (\Illuminate\Database\QueryException $e) {
            \Log::warning('publish consignment gagal: ' . $e->getMessage());
            return response()->json(['status' => 'error', 'message' => 'Gagal menayangkan titipan.'], 422);
        }

        return response()->json(['status' => 'success', 'message' => 'Titipan ditayangkan di katalog.']);
    }

    public function confirm(Request $request, $id)
    {
        $note = trim((string) $request->input('note', ''));

        try {
            DB::statement('CALL sp_admin_confirm_inspection(?, ?, ?::varchar)', [
                (int) $id,
                (int) Auth::id(),
                $note === '' ? null : $note,
            ]);
        } catch (\Illuminate\Database\QueryException $e) {
            \Log::warning('konfirmasi inspeksi gagal: ' . $e->getMessage());
            return response()->json(['status' => 'error', 'message' => 'Gagal mengonfirmasi hasil cek.'], 422);
        }

        return response()->json(['status' => 'success', 'message' => 'Hasil cek dikonfirmasi.']);
    }

    public function settle($id)
    {
        try {
            DB::statement('CALL sp_settle_consignment(?, ?)', [(int) $id, (int) Auth::id()]);
        } catch (\Illuminate\Database\QueryException $e) {
            \Log::warning('settle consignment gagal: ' . $e->getMessage());
            return response()->json(['status' => 'error', 'message' => 'Belum bisa di-settle. Pastikan kiriman ke buyer sudah delivered.'], 422);
        }

        return response()->json(['status' => 'success', 'message' => 'Titipan selesai, dana seller cair.']);
    }

    private function decide($id, string $newStatus, string $okMessage)
    {
        try {
            DB::transaction(function () use ($id, $newStatus) {
                $row = DB::table('consignments')
                    ->where('consignment_id', $id)
                    ->lockForUpdate()
                    ->first();

                if (!$row) {
                    throw new \DomainException('Pengajuan tidak ditemukan.');
                }

                if ($row->status !== 'pending') {
                    throw new \UnexpectedValueException('Pengajuan ini tidak sedang menunggu persetujuan.');
                }

                $update = ['status' => $newStatus];
                if ($newStatus === 'approved') {
                    $update['approved_by'] = Auth::id();
                }

                DB::table('consignments')
                    ->where('consignment_id', $id)
                    ->update($update);
            });
        } catch (\DomainException $e) {
            return response()->json(['status' => 'error', 'message' => $e->getMessage()], 404);
        } catch (\UnexpectedValueException $e) {
            return response()->json(['status' => 'error', 'message' => $e->getMessage()], 422);
        }

        return response()->json(['status' => 'success', 'message' => $okMessage]);
    }
}