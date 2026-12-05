<?php

namespace App\Http\Controllers;

use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AdminReportPdfController extends Controller
{
    public function sales(Request $request)
    {
        $from = $request->query('from');
        $to   = $request->query('to');
        foreach ([$from, $to] as $d) {
            if ($d && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $d)) {
                return response()->json(['message' => 'Format tanggal harus YYYY-MM-DD'], 422);
            }
        }

        // Data dihitung ulang dari database (bukan dari browser)
        $range = function ($q) use ($from, $to) {
            if ($from) { $q->where('o.created_at', '>=', $from . ' 00:00:00'); }
            if ($to)   { $q->where('o.created_at', '<=', $to . ' 23:59:59'); }
            return $q;
        };
        $daily = $range(DB::table('orders as o')->whereRaw("o.status::text = 'paid'"))
            ->selectRaw('o.created_at::date as tanggal, count(*) as jumlah_order, sum(o.total) as omzet')
            ->groupByRaw('o.created_at::date')->orderByRaw('o.created_at::date')->get();
        $top = $range(DB::table('order_items as oi')
            ->join('orders as o', 'o.order_id', '=', 'oi.order_id')
            ->join('products as p', 'p.product_id', '=', 'oi.product_id')
            ->whereRaw("o.status::text = 'paid'"))
            ->selectRaw('p.product_name, sum(oi.qty) as qty, sum(oi.qty * oi.price_at_purchase) as total')
            ->groupBy('p.product_name')->orderByDesc('total')->limit(5)->get();
        $status = $range(DB::table('payments as pay')->join('orders as o', 'o.order_id', '=', 'pay.order_id'))
            ->selectRaw('pay.status::text as status, count(*) as jumlah')
            ->groupByRaw('pay.status::text')->get();
        $sold = $range(DB::table('order_items as oi')
            ->join('orders as o', 'o.order_id', '=', 'oi.order_id')
            ->whereRaw("o.status::text = 'paid'"))
            ->selectRaw('coalesce(sum(oi.qty), 0) as kartu, coalesce(sum(oi.fee_amount), 0) as laba')->first();
        $settlement = DB::table('v_consigner_settlement as v')
            ->leftJoin('seller_profiles as sp', 'sp.user_id', '=', 'v.seller_id')
            ->select('v.*', 'sp.shop_name')->get();

        $statusLabel = ['paid' => 'Lunas', 'verifying' => 'Menunggu verifikasi', 'rejected' => 'Ditolak', 'failed' => 'Ditolak', 'pending' => 'Belum bayar'];

        $e  = fn ($v) => htmlspecialchars((string) $v, ENT_QUOTES, 'UTF-8');
        $rp = fn ($n) => 'Rp' . number_format((float) $n, 0, ',', '.');

        $table = function (array $head, array $rows) use ($e) {
            $h = '<table><thead><tr>';
            foreach ($head as $c) { $h .= '<th>' . $e($c) . '</th>'; }
            $h .= '</tr></thead><tbody>';
            if (!$rows) {
                $h .= '<tr><td colspan="' . count($head) . '" class="muted">Tidak ada data.</td></tr>';
            }
            foreach ($rows as $r) {
                $h .= '<tr>';
                foreach ($r as $c) { $h .= '<td>' . $e($c) . '</td>'; }
                $h .= '</tr>';
            }
            return $h . '</tbody></table>';
        };

        $periode = ($from ?: 'awal') . ' s/d ' . ($to ?: 'sekarang');
        $oleh    = '@' . (Auth::user()->username ?? '-');
        $waktu   = now()->format('d-m-Y H:i') . ' WIB';

        $html = '<html><head><meta charset="utf-8"><style>
            body{font-family:"DejaVu Sans",sans-serif;font-size:10.5px;color:#222}
            h1{font-size:18px;margin:0 0 4px}
            h2{font-size:13px;margin:18px 0 6px}
            .meta{color:#555;margin-bottom:4px}
            .muted{color:#888}
            table{width:100%;border-collapse:collapse;margin-bottom:6px}
            th{background:#e8508a;color:#fff;text-align:left;padding:5px 7px}
            td{border-bottom:1px solid #ddd;padding:5px 7px}
            .kv td{border:1px solid #ddd}
            .foot{margin-top:22px;padding-top:8px;border-top:1px solid #999;color:#555;font-size:9.5px}
        </style></head><body>'
        . '<h1>Laporan Penjualan Lil Pocas</h1>'
        . '<div class="meta">Periode: ' . $e($periode) . '</div>'

        . '<h2>Ringkasan</h2>'
        . '<table class="kv"><tbody>'
        . '<tr><td>Omzet (lunas)</td><td>' . $e($rp($daily->sum('omzet'))) . '</td></tr>'
        . '<tr><td>Order lunas</td><td>' . $e((int) $daily->sum('jumlah_order')) . '</td></tr>'
        . '<tr><td>Kartu terjual</td><td>' . $e((int) $sold->kartu) . '</td></tr>'
        . '<tr><td>Laba admin</td><td>' . $e($rp($sold->laba)) . '</td></tr>'
        . '</tbody></table>'

        . '<h2>Omzet per hari</h2>'
        . $table(['Tanggal', 'Order', 'Omzet'], $daily->map(fn ($d) => [substr((string) $d->tanggal, 0, 10), (int) $d->jumlah_order, $rp($d->omzet)])->all())

        . '<h2>Produk terlaris</h2>'
        . $table(['Produk', 'Kartu', 'Total'], $top->map(fn ($p) => [$p->product_name, (int) $p->qty, $rp($p->total)])->all())

        . '<h2>Status pembayaran</h2>'
        . $table(['Status', 'Jumlah order'], $status->map(fn ($s) => [$statusLabel[$s->status] ?? $s->status, (int) $s->jumlah])->all())

        . '<h2>Settlement konsinyasi</h2>'
        . $table(['Seller', 'Toko', 'Produk', 'Settlement'], $settlement->map(fn ($s) => ['@' . ($s->username ?? '-'), $s->shop_name ?? '-', $s->product_name ?? '-', $rp($s->settlement ?? 0)])->all())

        . '<div class="foot">Dokumen ini dibuat otomatis oleh sistem Lil Pocas oleh ' . $e($oleh) . ' pada ' . $e($waktu)
        . '. Data diambil langsung dari database saat dokumen dibuat. Perubahan manual pada dokumen ini tidak sah.</div>'
        . '</body></html>';

        $options = new Options();
        $options->set('isRemoteEnabled', false);
        $options->set('defaultFont', 'DejaVu Sans');

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html, 'UTF-8');
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        try {
            $dompdf->getCanvas()->get_cpdf()->setEncryption('', Str::random(32), ['print']);
        } catch (\Throwable $ex) {
            // abaikan
        }

        $filename = 'laporan-penjualan-' . ($from ?: 'awal') . '_' . ($to ?: 'sekarang') . '.pdf';

        return response($dompdf->output(), 200, [
            'Content-Type'        => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ]);
    }
}