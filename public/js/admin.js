"use strict";
/* LIL POCAS - UI ADMIN (terhubung ke API)
   Tab: Beranda, Transaksi (verifikasi bukti bayar), Titipan (ACC/tolak konsinyasi). */
var $=function(id){return document.getElementById(id)};
var esc=function(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")};
var rp=function(n){return "Rp"+Number(n||0).toLocaleString("id-ID")};

/* ===== WAKTU ===== */
var MON=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
function pad(n){return (n<10?"0":"")+n}
function toD(s){var d=new Date(String(s||"").replace(" ","T"));return isNaN(d.getTime())?null:d}
function fWhen(s){var d=toD(s);return d?d.getDate()+" "+MON[d.getMonth()]+" "+d.getFullYear()+" "+pad(d.getHours())+":"+pad(d.getMinutes()):"-"}

/* ===== ICON ===== */
var ic=function(p){return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'};
var I={
 home:ic('<path d="M4 11l8-7 8 7"/><path d="M6 10v9h12v-9"/>'),
 receipt:ic('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
 box:ic('<path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z"/><path d="M3.5 7.5 12 11.5l8.5-4M12 11.5v9"/>'),
 store:ic('<path d="M4.5 9.5 6 5h12l1.5 4.5"/><path d="M4.5 9.5v10h15v-10"/><path d="M4.5 9.5h15"/><path d="M10 19.5v-5h4v5"/>'),
 out:ic('<path d="M10 4H5v16h5"/><path d="M15 8l4 4-4 4M19 12H9"/>')
};

/* ===== API ===== */
function api(url,method){
 return fetch(url,{method:method||"GET",headers:{"Accept":"application/json"}}).then(function(r){
  return r.json().catch(function(){return {}}).then(function(j){return {ok:r.ok,status:r.status,j:j}});
 });
}

/* ===== STATE ===== */
var PAY=[],CON=[],NPEND=0,WTB=[];
var cur="dash",hdr=$("hdr"),app=$("app"),tabbar=$("tabbar");
hdr.style.cssText="position:sticky;top:0;z-index:40";
var SS={con:"pending",per:"30"};var REP=null;var SUM=null;

function isAdmin(){
 var s=null;try{s=JSON.parse(sessionStorage.getItem("pc_session")||"null")}catch(e){}
 return !!s&&Number(s.role_id)===3;
}
function loadPay(cb){
 api("/api/admin/payments").then(function(x){
  if(x.ok)PAY=x.j.data||[];else toast(x.j.message||"Gagal ambil bukti bayar");
  if(cb)cb();
 }).catch(function(){toast("Gagal terhubung ke server")});
}
function loadCon(cb){
 api("/api/admin/consignments?status="+encodeURIComponent(SS.con)).then(function(x){
  if(x.ok)CON=x.j.data||[];else toast(x.j.message||"Gagal ambil titipan");
  if(cb)cb();
 }).catch(function(){toast("Gagal terhubung ke server")});
}
function loadPend(cb){
 api("/api/admin/consignments?status=pending").then(function(x){
  if(x.ok)NPEND=(x.j.data||[]).length;
  if(cb)cb();
 }).catch(function(){});
}
function loadWtb(cb){
 api("/api/admin/wtb").then(function(x){
  if(x.ok)WTB=Array.isArray(x.j)?x.j:(x.j.data||[]);else toast(x.j.message||"Gagal ambil request WTB");
  if(cb)cb();
 }).catch(function(){toast("Gagal terhubung ke server")});
}
function nOpenWtb(){return WTB.filter(function(w){return w.status==="open"}).length}
function refreshAll(){
 loadPay(function(){loadPend(function(){loadWtb(function(){loadCon(function(){softRender()})})})});
}

/* ===== UI ===== */
function toast(m){var t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(window._t);window._t=setTimeout(function(){t.classList.remove("show")},2200)}
function openSheet(h){$("sheetBox").innerHTML='<div class="grab"></div>'+h;$("sheet").classList.add("on")}
function closeSheet(){$("sheet").classList.remove("on")}
var _sy=0;
function render(){
 if(!isAdmin())cur="lock";else if(cur==="lock")cur="dash";
 header();
 app.innerHTML='<main class="page-in" style="max-width:1104px;margin:0 auto;padding:22px clamp(18px,4.5vw,48px) 50px">'+V[cur]()+"</main>";
}
function softRender(){_sy=window.scrollY||document.documentElement.scrollTop||0;render();window.scrollTo(0,_sy)}
function go(v){cur=v;render();window.scrollTo(0,0);if(v==="rep"){loadRep();loadSum()}}

var TABS=[["dash","Beranda",I.home],["trx","Transaksi",I.receipt],["con","Titipan",I.box],["wtb","Request",I.store],["rep","Laporan",I.receipt]];
function badgeOf(k){return k==="trx"?PAY.length:k==="con"?NPEND:k==="wtb"?nOpenWtb():0}
function header(){
 if(!isAdmin()){
  hdr.innerHTML='<header><div class="hd"><div class="logo"><span>LIL</span><b>POCAS</b></div><div class="icons"><span class="tag">ADMIN</span></div></div></header>';
  tabbar.innerHTML="";return;
 }
 var pills="",tabs="";
 TABS.forEach(function(t){
  var b=badgeOf(t[0]),bd=b?'<span style="position:absolute;top:-5px;right:-8px;min-width:16px;height:16px;padding:0 4px;border-radius:99px;background:var(--ink);color:#fff;font-size:9px;font-weight:700;display:grid;place-items:center">'+b+'</span>':"";
  pills+='<button type="button" class="'+(cur===t[0]?"on":"")+'" data-go="'+t[0]+'">'+t[1]+(b?' · '+b:"")+'</button>';
  tabs+='<button type="button" class="tab '+(cur===t[0]?"on":"")+'" data-go="'+t[0]+'"><i style="position:relative">'+t[2]+bd+'</i>'+t[1]+'</button>';
 });
 hdr.innerHTML='<header><div class="hd"><div class="logo" data-go="dash"><span>LIL</span><b>POCAS</b></div><span class="tag">ADMIN</span><div class="navpills">'+pills+'</div><div class="icons"><button type="button" class="ibtn" data-refresh title="Muat ulang data">'+I.store+'</button><button type="button" class="ibtn" data-logout title="Keluar admin">'+I.out+'</button></div></div></header>';
 tabbar.innerHTML=tabs;
}

/* ===== HELPER VIEW ===== */
function stat(k,v){return '<div class="stat"><div class="sk">'+k+'</div><div class="sv">'+v+'</div></div>'}
function seg(key,opts){return '<div class="seg" style="margin-bottom:14px">'+opts.map(function(o){return '<button type="button" class="'+(SS[key]===o[0]?"on":"")+'" data-seg="'+key+':'+o[0]+'">'+o[1]+'</button>'}).join("")+'</div>'}
function head(t,c){return '<div class="pagehead"><h1>'+t+'</h1><span class="c">'+(c||"")+'</span></div>'}
var CST={pending:["Nunggu ACC","pink"],approved:["Di-ACC","ink"],in_transit:["Otw ke gudang","ink"],listed:["Tayang","ok"],settled:["Dana cair","ok"],rejected:["Ditolak",""]};
function cchip(st){var c=CST[st]||[st,""];return '<span class="chip '+c[1]+'">'+c[0]+'</span>'}
function payItems(p){
 var a=(p.items||[]).map(function(i){return esc(i.product_name)+(i.qty>1?" ×"+i.qty:"")});
 return a.slice(0,2).join(", ")+(a.length>2?" +"+(a.length-2)+" lagi":"");
}

/* ===== VIEWS ===== */
var V={};

V.lock=function(){
 return '<div class="auth" style="max-width:520px;grid-template-columns:1fr"><div class="form" style="border:.5px solid var(--line);border-radius:var(--r);text-align:center">'+
 '<div style="font-size:40px;font-weight:800;color:var(--pink2);line-height:1.02;margin-bottom:10px">LIL<br>POCAS</div>'+
 '<h1 style="margin-bottom:6px">Area admin</h1><p class="center" style="margin-top:0">Halaman ini khusus admin LIL POCAS. Login dulu lewat halaman toko.</p>'+
 '<a class="btn full" href="/" style="margin-top:14px">Kembali ke toko</a>'+
 '</div></div>';
};

V.dash=function(){
 function todo(g,t,s,n){return '<div class="srow" data-go="'+g+'" style="cursor:pointer;align-items:center"><div class="grow"><div class="mname">'+t+'</div><div class="ss">'+s+'</div></div><span class="chip ink">'+n+'</span></div>'}
 var todos=(PAY.length?todo("trx","Bukti bayar nunggu verifikasi","Verifikasi biar poin & gudang jalan",PAY.length):"")+
  (NPEND?todo("con","Pengajuan titipan nunggu ACC","Cek barangnya, lalu ACC atau tolak",NPEND):"");
 return head("Halo, Admin","ringkasan")+
 '<div class="statgrid stag" style="margin-bottom:14px">'+stat("Nunggu verifikasi",PAY.length)+stat("Titipan nunggu ACC",NPEND)+'</div>'+
 '<h2>Perlu ditindak</h2>'+(todos||'<div class="panel"><div class="empty" style="padding:26px 20px">Semua sudah beres.</div></div>')+
 '<div class="rowbtns" style="margin-top:22px"><button type="button" class="btn ghost sm" data-refresh>Muat ulang data</button><button type="button" class="btn ghost sm" data-logout>Keluar admin</button></div>';
};

V.trx=function(){
 var rows=PAY.map(function(p){
  return '<div class="srow" data-ord="'+p.payment_id+'" style="cursor:pointer"><div class="ith">PC</div><div class="grow"><div class="mname">Order #'+p.order_id+' · @'+esc(p.username)+'</div><div class="ss">'+payItems(p)+'</div><div class="mono" style="margin-top:3px">'+fWhen(p.order_created_at)+' · '+esc(p.method)+'</div>'+
  '<div class="rowbtns" style="margin-top:9px"><button type="button" class="btn sm" data-vfy="'+p.payment_id+'">Verifikasi</button><button type="button" class="btn ghost sm" data-rjt="'+p.payment_id+'">Tolak</button></div></div>'+
  '<div class="rcol"><div class="price">'+rp(p.amount)+'</div><span class="chip pink">Nunggu verifikasi</span></div></div>';
 }).join("")||'<div class="panel"><div class="empty">Tidak ada bukti bayar yang menunggu verifikasi.</div></div>';
 return head("Transaksi",PAY.length+" menunggu")+'<p class="fine" style="margin-top:0">Klik satu baris untuk melihat bukti bayarnya.</p>'+rows;
};

V.con=function(){
 var rows=CON.map(function(c){
  var btns=c.status==="pending"?'<div class="rowbtns" style="margin-top:9px"><button type="button" class="btn sm" data-cok="'+c.consignment_id+'">ACC</button><button type="button" class="btn ghost sm" data-cno="'+c.consignment_id+'">Tolak</button></div>':"";
  return '<div class="srow"><div class="ith" style="overflow:hidden;padding:0">'+(c.image_url?'<a href="/storage/'+encodeURI(c.image_url)+'" target="_blank" rel="noopener"><img src="/storage/'+encodeURI(c.image_url)+'" alt="foto" style="width:100%;height:100%;object-fit:cover;display:block"></a>':'KSN')+'</div><div class="grow"><div class="mname">'+esc(c.product_name)+'</div><div class="ss">@'+esc(c.seller_username)+' · '+esc(c.condition_grade)+' · '+esc(c.origin_country)+' · '+esc(c.type)+'</div><div class="mono" style="margin-top:3px">'+esc(c.product_code)+' · diajukan '+fWhen(c.submitted_at)+'</div>'+btns+'</div>'+
  '<div class="rcol"><div class="price">'+rp(c.agreed_price)+'</div><div class="mono">katalog '+rp(c.price)+'</div>'+cchip(c.status)+'</div></div>';
 }).join("")||'<div class="panel"><div class="empty">Tidak ada titipan di status ini.</div></div>';
 return head("Titipan",CON.length+" barang")+
 seg("con",[["pending","Nunggu ACC"],["approved","Di-ACC"],["in_transit","Otw gudang"],["listed","Tayang"],["settled","Dana cair"],["rejected","Ditolak"]])+rows;
};

/* ===== REQUEST WTB ===== */
var WST={open:["Baru","pink"],fulfilled:["Terpenuhi","ok"],closed:["Ditutup",""]};
V.wtb=function(){
 var rows=WTB.map(function(w){
  var st=WST[w.status]||[w.status,""];
  var wa=String(w.phone||"").replace(/\D/g,"");
  if(wa.charAt(0)==="0")wa="62"+wa.slice(1);
  return '<div class="srow"><div class="ith">WTB</div><div class="grow"><div class="mname">'+esc(w.item_description)+'</div><div class="ss">@'+esc(w.username)+' \u00b7 '+esc(w.phone||"-")+'</div><div class="mono" style="margin-top:3px">#'+w.buy_request_id+' \u00b7 '+fWhen(w.created_at)+'</div>'+
  (wa?'<div class="rowbtns" style="margin-top:9px"><a class="btn sm" href="https://wa.me/'+wa+'" target="_blank" rel="noopener">WhatsApp</a></div>':"")+'</div>'+
  '<div class="rcol"><div class="price">'+rp(w.budget_max)+'</div><div class="mono">budget maks</div><span class="chip '+st[1]+'">'+st[0]+'</span></div></div>';
 }).join("")||'<div class="panel"><div class="empty">Belum ada request WTB.</div></div>';
 return head("Request WTB",WTB.length+" request")+'<p class="fine" style="margin-top:0">Request dari buyer. Hubungi lewat WhatsApp.</p>'+rows;
};

/* ===== LAPORAN ===== */
function tbl(h,rows){
 if(!rows.length)return '<div class="panel"><div class="empty">Belum ada data.</div></div>';
 var td='padding:8px 6px;border-bottom:.5px solid var(--line)';
 return '<div class="panel" style="overflow-x:auto;padding:6px 14px;margin-bottom:18px"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr>'+h.map(function(x){return '<th style="text-align:left;'+td+'">'+x+'</th>'}).join("")+'</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+r.map(function(c){return '<td style="'+td+'">'+c+'</td>'}).join("")+'</tr>'}).join("")+'</tbody></table></div>';
}
function rpn(n){return n==null?"-":rp(n)}
function fBulan(s){var d=toD(s);return d?MON[d.getMonth()]+" "+d.getFullYear():"-"}
function loadRep(){
 var u=["monthly-sales","shipping","supply","settlement","points"];
 Promise.all(u.map(function(k){return api("/api/admin/reports/"+k)})).then(function(a){
  REP={};u.forEach(function(k,i){REP[k]=(a[i].ok&&Array.isArray(a[i].j))?a[i].j:[]});
  if(cur==="rep")softRender();
 }).catch(function(){toast("Gagal ambil laporan")});
}
V.rep=function(){
 if(!REP)return head("Laporan","memuat...")+'<div class="panel"><div class="empty">Memuat laporan...</div></div>';
 return head("Laporan","5 laporan")+
 '<h2>Penjualan bulanan</h2>'+tbl(["Bulan","Order","Omzet"],REP["monthly-sales"].map(function(r){return [fBulan(r.bulan),r.jumlah_order,rpn(r.omzet)]}))+
 '<h2>Pengiriman per kota</h2>'+tbl(["Kota","Negara","Kiriman","Total ongkir"],REP.shipping.map(function(r){return [esc(r.city),esc(r.country),r.jumlah_kiriman,rpn(r.total_ongkir)]}))+
 '<h2>Rekap suplai</h2>'+tbl(["Sumber","Negara","Produk","Total stok"],REP.supply.map(function(r){return [esc(r.sumber),esc(r.negara),r.jml_produk,r.total_stok]}))+
 '<h2>Settlement konsinyasi</h2>'+tbl(["ID","Seller","Produk","Harga sepakat","Dibayar buyer","Fee","Settlement"],REP.settlement.map(function(r){return [r.consignment_id,"@"+esc(r.username),esc(r.product_name),rpn(r.agreed_price),rpn(r.buyer_paid),rpn(r.fee_amount),rpn(r.settlement)]}))+
 '<h2>Saldo poin</h2>'+tbl(["User ID","Poin"],REP.points.map(function(r){return [r.user_id,r.point_balance]}));
};

/* ===== CSV + GRAFIK ===== */
function csvOf(rows){
 var h=Object.keys(rows[0]);
 var q=function(v){return '"'+String(v==null?"":v).replace(/"/g,'""')+'"'};
 return [h.map(q).join(",")].concat(rows.map(function(r){return h.map(function(k){return q(r[k])}).join(",")})).join("\r\n");
}
function downloadSum(){
 if(!SUM||SUM.err){toast("Ringkasan belum dimuat");return}
 var r=perRange(),t=SUM.totals||{};
 var S='border:1px solid #999;padding:4px 8px;';
 var HD=S+'background:#e8508a;color:#fff;font-weight:bold;';
 var cell=function(v,st){return '<td style="'+st+'">'+esc(String(v==null?"":v))+'</td>'};
 var row=function(a,st){return '<tr>'+a.map(function(v){return cell(v,st)}).join("")+'</tr>'};
 var sec=function(n){return '<tr><td colspan="3" style="font-weight:bold;font-size:14pt;padding-top:14px">'+esc(n)+'</td></tr>'};
 var H='<html><head><meta charset="utf-8"></head><body><table><col style="width:260px"><col style="width:130px"><col style="width:150px">';
 H+='<tr><td colspan="3" style="font-weight:bold;font-size:16pt">Laporan Penjualan Lil Pocas</td></tr>';
 H+='<tr><td colspan="3">Periode: '+esc(r.fs)+' s/d '+esc(r.ts)+'</td></tr>';
 H+=sec("Ringkasan");
 H+=row(["Omzet (lunas)",rpn(t.omzet),""],S)+row(["Order lunas",t.order,""],S)+row(["Kartu terjual",t.kartu,""],S)+row(["Laba admin",rpn(t.laba),""],S);
 H+=sec("Omzet per hari")+row(["Tanggal","Order","Omzet"],HD);
 (SUM.daily||[]).forEach(function(d){H+=row([String(d.tanggal).slice(0,10),d.jumlah_order,rpn(d.omzet)],S)});
 H+=sec("Produk terlaris")+row(["Produk","Kartu","Total"],HD);
 (SUM.top||[]).forEach(function(p){H+=row([p.product_name,p.qty,rpn(p.total)],S)});
 H+=sec("Status pembayaran")+row(["Status","Jumlah order",""],HD);
 (SUM.status||[]).forEach(function(s){H+=row([STL[s.status]||s.status,s.jumlah,""],S)});
 H+='</table></body></html>';
 var b=new Blob(["\ufeff"+H],{type:"application/vnd.ms-excel;charset=utf-8"});
 var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="laporan-penjualan-"+r.fs+"_"+r.ts+".xls";
 document.body.appendChild(a);a.click();document.body.removeChild(a);
 setTimeout(function(){URL.revokeObjectURL(a.href)},1000);
  
}
function downloadCsv(key){
 if(key==="sum"){downloadSum();return}
 var rows=REP&&REP[key];
 if(!rows||!rows.length){toast("Belum ada data untuk diunduh");return}
 var b=new Blob(["\ufeff"+csvOf(rows)],{type:"text/csv;charset=utf-8"});
 var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="laporan-"+key+".csv";
 document.body.appendChild(a);a.click();document.body.removeChild(a);
 setTimeout(function(){URL.revokeObjectURL(a.href)},1000);
}
function bars(items){return "";
 if(!items.length)return "";
 var mx=Math.max.apply(null,items.map(function(i){return i[1]}).concat([1]));
 return '<div class="panel" style="padding:10px 14px;margin-bottom:10px">'+items.map(function(i){return '<div style="display:flex;align-items:center;gap:10px;margin:6px 0;font-size:12.5px"><div style="width:90px;flex:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+i[0]+'</div><div style="flex:1;background:var(--bg2);border-radius:6px;height:16px"><div style="width:'+Math.max(2,Math.round(i[1]/mx*100))+'%;height:100%;background:var(--pink2);border-radius:6px"></div></div><div style="width:90px;flex:none;text-align:right;font-weight:600">'+i[2]+'</div></div>'}).join("")+'</div>';
}
function sec(t,key,chart,table){
 return '<div style="display:flex;align-items:center;gap:10px;margin:18px 0 8px"><h2 style="margin:0">'+t+'</h2></div>'+chart+table;
}
V.rep=function(){
 if(!REP)return head("Laporan","memuat...")+'<div class="panel"><div class="empty">Memuat laporan...</div></div>';
 var ms=REP["monthly-sales"],sh=REP.shipping,pt=REP.points;
 return head("Laporan","5 laporan")+
 sec("Penjualan bulanan","monthly-sales",bars(ms.map(function(r){return [fBulan(r.bulan),Number(r.omzet),rpn(r.omzet)]})),tbl(["Bulan","Order","Omzet"],ms.map(function(r){return [fBulan(r.bulan),r.jumlah_order,rpn(r.omzet)]})))+
 sec("Pengiriman per kota","shipping",bars(sh.map(function(r){return [esc(r.city),Number(r.total_ongkir),rpn(r.total_ongkir)]})),tbl(["Kota","Negara","Kiriman","Total ongkir"],sh.map(function(r){return [esc(r.city),esc(r.country),r.jumlah_kiriman,rpn(r.total_ongkir)]})))+
 sec("Rekap suplai","supply","",tbl(["Sumber","Negara","Produk","Total stok"],REP.supply.map(function(r){return [esc(r.sumber),esc(r.negara),r.jml_produk,r.total_stok]})))+
 sec("Settlement konsinyasi","settlement","",tbl(["ID","Seller","Produk","Harga sepakat","Dibayar buyer","Fee","Settlement"],REP.settlement.map(function(r){return [r.consignment_id,"@"+esc(r.username),esc(r.product_name),rpn(r.agreed_price),rpn(r.buyer_paid),rpn(r.fee_amount),rpn(r.settlement)]})))+
 sec("Saldo poin","points",bars(pt.map(function(r){return ["User "+r.user_id,Number(r.point_balance),r.point_balance]})),tbl(["User ID","Poin"],pt.map(function(r){return [r.user_id,r.point_balance]})));
};

/* ===== RINGKASAN PENJUALAN ===== */
function shortRp(n){return n>=1e6?(n/1e6).toFixed(1).replace(".0","")+"jt":n>=1e3?Math.round(n/1e3)+"rb":String(n)}
function ymd(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function perRange(){
 var n=new Date(),from;
 if(SS.per==="m"){from=new Date(n.getFullYear(),n.getMonth(),1)}
 else{from=new Date(n.getTime()-(Number(SS.per)-1)*86400000)}
 return {fs:ymd(from),ts:ymd(n)};
}
function loadSum(){
 var r=perRange();
 SUM=null;if(cur==="rep")softRender();
 api("/api/admin/reports/sales-summary?from="+r.fs+"&to="+r.ts).then(function(x){
  SUM=x.ok?x.j:{err:1};
  if(cur==="rep")softRender();
 }).catch(function(){SUM={err:1};if(cur==="rep")softRender()});
}
function dayChart(r,daily){
 var map={};daily.forEach(function(d){map[String(d.tanggal).slice(0,10)]=Number(d.omzet)});
 var t0=new Date(r.fs+"T00:00:00").getTime(),days=Math.round((new Date(r.ts+"T00:00:00").getTime()-t0)/86400000)+1,vals=[],labs=[],i;
 for(i=0;i<days;i++){var d=new Date(t0+i*86400000);vals.push(map[ymd(d)]||0);labs.push(d.getDate())}
 var mx=Math.max.apply(null,vals.concat([1])),showVal=days<=10;
 var cols=vals.map(function(v,ix){
  var h=Math.max(2,Math.round(v/mx*110));
  return '<div style="flex:1;min-width:'+(days>10?24:34)+'px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%">'+
   (showVal?'<div style="font-size:9.5px;color:var(--ink2);font-weight:600;margin-bottom:3px">'+(v?shortRp(v):"")+'</div>':"")+
   '<div title="'+esc(rp(v))+'" style="width:100%;max-width:38px;height:'+h+'px;background:'+(ix===days-1?"var(--ink)":"var(--pink2)")+';border-radius:8px 8px 3px 3px"></div>'+
   '<div class="mono" style="margin-top:5px;text-align:center;line-height:1.2">'+labs[ix]+'</div></div>';
 }).join("");
 return '<div class="panel" style="padding:14px 18px;margin-bottom:14px"><h2>Omzet per hari</h2><div style="overflow-x:auto"><div style="display:flex;align-items:flex-end;gap:6px;height:170px;padding-top:6px;min-width:'+(days>10?days*30:0)+'px">'+cols+'</div></div></div>';
}
var STL={paid:"Lunas",verifying:"Nunggu verifikasi",rejected:"Ditolak",pending:"Belum bayar"};
function sumHtml(){
 var sg='<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px"><div style="flex:1;min-width:240px">'+seg("per",[["7","7 hari"],["30","30 hari"],["m","Bulan ini"]]).replace('margin-bottom:14px','margin-bottom:0')+'</div><button type="button" class="btn ghost sm" data-csv="sum">Unduh Excel</button></div>';
 if(!SUM)return sg+'<div class="panel"><div class="empty">Memuat ringkasan...</div></div>';
 if(SUM.err)return sg+'<div class="panel"><div class="empty">Ringkasan gagal dimuat.</div></div>';
 var r=perRange(),t=SUM.totals||{},omz=Number(t.omzet||0),ord=Number(t.order||0),kartu=Number(t.kartu||0),laba=Number(t.laba||0);
 var top=SUM.top||[],tmx=top.length?Number(top[0].total)||1:1;
 var topH=top.map(function(p,i){return '<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;gap:10px"><div class="mname">'+(i+1)+'. '+esc(p.product_name)+'</div><div class="price">'+rp(p.total)+'</div></div><div style="background:var(--bg2);border-radius:6px;height:8px;margin:5px 0 3px"><div style="width:'+Math.round(Number(p.total)/tmx*100)+'%;height:100%;background:var(--pink2);border-radius:6px"></div></div><div class="ss">'+p.qty+' kartu terjual</div></div>'}).join("")||'<div class="empty" style="padding:22px">Belum ada penjualan di periode ini.</div>';
 var st=SUM.status||[],stTot=0;
 var stH=st.map(function(s){stTot+=Number(s.jumlah);return '<div class="kv"><span>'+esc(STL[s.status]||s.status)+'</span><b>'+s.jumlah+' order</b></div>'}).join("")||'<div class="ss">Belum ada data.</div>';
 return sg+
 '<div class="statgrid stag" style="margin-bottom:14px">'+stat("Omzet (lunas)",rp(omz))+stat("Order lunas",ord)+stat("Kartu terjual",kartu)+stat("Rata-rata / order",rp(ord?Math.round(omz/ord):0))+'</div>'+
 '<div class="pink-panel" style="margin-bottom:14px"><div class="ss">Laba admin · periode ini</div><div style="font-size:26px;font-weight:800">'+rp(laba)+'</div><div class="ss">'+kartu+' kartu terjual · fee dari database</div></div>'+
 dayChart(r,SUM.daily||[])+
 '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin-bottom:14px"><div class="panel" style="padding:14px 18px"><h2>Produk terlaris</h2>'+topH+'</div>'+
 '<div class="panel" style="padding:14px 18px"><h2>Status pembayaran</h2>'+stH+'<div class="kv total"><span>Total order masuk</span><span>'+stTot+'</span></div><p class="fine" style="margin-bottom:0">Omzet dan laba hanya menghitung order lunas.</p></div></div>';
}
var _repTables=V.rep;
V.rep=function(){
 var r=perRange();
 var t=REP?_repTables().replace(head("Laporan","5 laporan"),""):'<div class="panel"><div class="empty">Memuat laporan...</div></div>';
 return head("Laporan",r.fs+" – "+r.ts)+sumHtml()+'<h2 style="margin-top:26px">Tabel laporan</h2>'+t;
};

/* ===== AKSI ===== */
function findP(id){return PAY.filter(function(p){return String(p.payment_id)===String(id)})[0]}
function openPay(id){
 var p=findP(id);if(!p)return;
 var items=(p.items||[]).map(function(i){return '<div class="kv"><span>'+esc(i.product_name)+(i.qty>1?" ×"+i.qty:"")+'</span><b>'+rp(i.qty*i.price_at_purchase)+'</b></div>'}).join("");
 var proof=p.proof_url?'<img src="'+esc(p.proof_url)+'" alt="Bukti bayar" style="width:100%;max-height:340px;object-fit:contain;border-radius:12px;background:var(--bg2);margin-bottom:12px">':'<div class="ss" style="margin-bottom:12px">Belum ada gambar bukti.</div>';
 openSheet('<div style="font-weight:800;font-size:19px;margin-bottom:6px">Order #'+p.order_id+'</div>'+
  '<div class="kv"><span>Buyer</span><b>@'+esc(p.username)+'</b></div><div class="kv"><span>Metode</span><b>'+esc(p.method)+'</b></div><div class="kv"><span>Waktu order</span><b>'+fWhen(p.order_created_at)+'</b></div>'+
  '<div class="panel" style="box-shadow:none;background:var(--bg2);padding:4px 14px;margin:10px 0 12px">'+items+'<div class="kv total"><span>Total</span><span>'+rp(p.amount)+'</span></div></div>'+
  proof+
  '<button type="button" class="btn full" data-vfy="'+p.payment_id+'" style="margin-bottom:8px">Verifikasi: tandai lunas</button>'+
  '<button type="button" class="btn ghost full" data-rjt="'+p.payment_id+'" style="margin-bottom:8px">Tolak bukti</button>'+
  '<button type="button" class="btn ghost full" data-sheet-close>Tutup</button>');
}
function payAct(id,ok){
 api("/api/admin/payments/"+id+(ok?"/approve":"/reject"),"POST").then(function(x){
  closeSheet();
  toast(x.j.message||(x.ok?"Berhasil":"Gagal"));
  if(x.ok)refreshAll();
 }).catch(function(){toast("Gagal terhubung ke server")});
}
function conAct(id,ok){
 api("/api/admin/consignments/"+id+(ok?"/approve":"/reject"),"POST").then(function(x){
  toast(x.j.message||(x.ok?"Berhasil":"Gagal"));
  if(x.ok)refreshAll();
 }).catch(function(){toast("Gagal terhubung ke server")});
}
function doLogout(){
 try{sessionStorage.removeItem("pc_session")}catch(err){}
 fetch("/api/logout",{method:"POST",headers:{"Accept":"application/json"}}).catch(function(){}).then(function(){window.location.href="/"});
}

/* ===== EVENT ===== */
document.addEventListener("click",function(e){
 var t=e.target,el;
 if(t.id==="sheet"||t.closest("[data-sheet-close]")){closeSheet();return}
 if(t.closest("[data-logout]")){doLogout();return}
 if((el=t.closest("[data-csv]"))){downloadCsv(el.getAttribute("data-csv"));return}
 if(t.closest("[data-refresh]")){refreshAll();toast("Data dimuat ulang");return}
 if((el=t.closest("[data-seg]"))){var p=el.getAttribute("data-seg").split(":");SS[p[0]]=p[1];if(p[0]==="per"){loadSum();return}loadCon(function(){softRender()});return}
 if((el=t.closest("[data-vfy]"))){payAct(el.getAttribute("data-vfy"),true);return}
 if((el=t.closest("[data-rjt]"))){payAct(el.getAttribute("data-rjt"),false);return}
 if((el=t.closest("[data-ord]"))){openPay(el.getAttribute("data-ord"));return}
 if((el=t.closest("[data-cok]"))){conAct(el.getAttribute("data-cok"),true);return}
 if((el=t.closest("[data-cno]"))){conAct(el.getAttribute("data-cno"),false);return}
 if((el=t.closest("[data-go]"))){go(el.getAttribute("data-go"));return}
});

/* ===== BOOT ===== */
render();
if(isAdmin())refreshAll();