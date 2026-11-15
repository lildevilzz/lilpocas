<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class AdminConsignmentController extends Controller
{
    // GET /api/admin/consignments?status=pending (default pending)
    public function index(Request $request)
    {
        $status = $request->query('status', 'pending');

        $rows = DB::table('consignments as c')
            ->join('products as p', 'p.product_id', '=', 'c.product_id')
            ->join('users as u', 'u.user_id', '=', 'c.seller_id')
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
                'p.product_id',
                'p.product_code',
                'p.product_name',
                'p.price',
                'p.stock',
                'p.type',
                'p.origin_country',
                'p.condition_grade',
                'p.image_url'
            )
            ->get();

        return response()->json(['status' => 'success', 'data' => $rows]);
    }

    // POST /api/admin/consignments/{id}/approve
    public function approve($id)
    {
        return $this->decide($id, 'approved', 'Pengajuan disetujui.');
    }

    // POST /api/admin/consignments/{id}/reject
    public function reject($id)
    {
        return $this->decide($id, 'rejected', 'Pengajuan ditolak.');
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