"use strict";
/* LIL POCAS - UI GUDANG (terhubung ke API)
   Tab: Beranda, Masuk (terima titipan), Stok (titipan tayang), Keluar (pack/kirim/sampai). */
var $=function(id){return document.getElementById(id)};
var esc=function(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")};
var rp=function(n){return "Rp"+Number(n||0).toLocaleString("id-ID")};

var ic=function(p){return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'};
var I={
 home:ic('<path d="M4 11l8-7 8 7"/><path d="M6 10v9h12v-9"/>'),
 inb:ic('<path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/>'),
 box:ic('<path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z"/><path d="M3.5 7.5 12 11.5l8.5-4M12 11.5v9"/>'),
 out:ic('<path d="M10 4H5v16h5"/><path d="M15 8l4 4-4 4M19 12H9"/>'),
 refresh:ic('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/>')
};

/* ===== API ===== */
function api(url,method,body){
 var o={method:method||"GET",headers:{"Accept":"application/json"}};
 if(body){o.headers["Content-Type"]="application/json";o.body=JSON.stringify(body)}
 return fetch(url,o).then(function(r){
  return r.json().catch(function(){return {}}).then(function(j){return {ok:r.ok,status:r.status,j:j}});
 });
}

/* ===== STATE ===== */
var INB=[],STK=[],OUT=[],NREQ=0;
var cur="dash",hdr=$("hdr"),app=$("app"),tabbar=$("tabbar");
var SS={out:"requested"};
var CARRIERS=["JNE","J&T","SiCepat","Pos Indonesia","AnterAja","Lainnya"];

function isStaff(){
 var s=null;try{s=JSON.parse(sessionStorage.getItem("pc_session")||"null")}catch(e){}
 return !!s&&Number(s.role_id)===4;
}
function toast(m){var t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(window._t);window._t=setTimeout(function(){t.classList.remove("show")},2200)}
function openSheet(h){$("sheetBox").innerHTML='<div class="grab"></div>'+h;$("sheet").classList.add("on")}
function closeSheet(){$("sheet").classList.remove("on")}

function loadInb(cb){
 api("/api/warehouse/consignments?status=in_transit").then(function(x){
  if(x.ok)INB=x.j.data||[];else toast(x.j.message||"Gagal ambil titipan masuk");
  if(cb)cb();
 }).catch(function(){toast("Gagal terhubung ke server")});
}
function loadStk(cb){
 api("/api/warehouse/consignments?status=listed").then(function(x){
  if(x.ok)STK=x.j.data||[];else toast(x.j.message||"Gagal ambil stok");
  if(cb)cb();
 }).catch(function(){toast("Gagal terhubung ke server")});
}
function loadOut(cb){
 api("/api/warehouse/shipments?status="+encodeURIComponent(SS.out)).then(function(x){
  if(x.ok)OUT=x.j.data||[];else toast(x.j.message||"Gagal ambil kiriman");
  if(cb)cb();
 }).catch(function(){toast("Gagal terhubung ke server")});
}
function loadReq(cb){
 api("/api/warehouse/shipments?status=requested").then(function(x){
  if(x.ok)NREQ=(x.j.data||[]).length;
  if(cb)cb();
 }).catch(function(){});
}
function refreshAll(){
 loadInb(function(){loadStk(function(){loadReq(function(){loadOut(function(){softRender()})})})});
}

/* ===== RENDER ===== */
var _sy=0;
function render(){
 if(!isStaff())cur="lock";else if(cur==="lock")cur="dash";
 header();
 app.innerHTML='<main class="page-in" style="max-width:1104px;margin:0 auto;padding:22px clamp(18px,4.5vw,48px) 50px">'+V[cur]()+"</main>";
}
function softRender(){_sy=window.scrollY||document.documentElement.scrollTop||0;render();window.scrollTo(0,_sy)}
function go(v){cur=v;render();window.scrollTo(0,0)}

var TABS=[["dash","Beranda",I.home],["inb","Masuk",I.inb],["stk","Stok",I.box],["out","Keluar",I.out]];
function badgeOf(k){return k==="inb"?INB.length:k==="out"?NREQ:0}
function header(){
 if(!isStaff()){
  hdr.innerHTML='<header><div class="hd"><div class="logo"><span>LIL</span><b>POCAS</b></div><div class="icons"><span class="tag">GUDANG</span></div></div></header>';
  tabbar.innerHTML="";return;
 }
 var pills="",tabs="";
 TABS.forEach(function(t){
  var b=badgeOf(t[0]),bd=b?'<span style="position:absolute;top:-5px;right:-8px;min-width:16px;height:16px;padding:0 4px;border-radius:99px;background:var(--ink);color:#fff;font-size:9px;font-weight:700;display:grid;place-items:center">'+b+'</span>':"";
  pills+='<button type="button" class="'+(cur===t[0]?"on":"")+'" data-go="'+t[0]+'">'+t[1]+(b?' · '+b:"")+'</button>';
  tabs+='<button type="button" class="tab '+(cur===t[0]?"on":"")+'" data-go="'+t[0]+'"><i style="position:relative">'+t[2]+bd+'</i>'+t[1]+'</button>';
 });
 hdr.innerHTML='<header><div class="hd"><div class="logo" data-go="dash"><span>LIL</span><b>POCAS</b></div><span class="tag">GUDANG</span><div class="navpills">'+pills+'</div><div class="icons"><button type="button" class="ibtn" data-refresh title="Muat ulang data">'+I.refresh+'</button><button type="button" class="ibtn" data-logout title="Keluar">'+I.out+'</button></div></div></header>';
 tabbar.innerHTML=tabs;
}

/* ===== HELPER VIEW ===== */
function stat(k,v){return '<div class="stat"><div class="sk">'+k+'</div><div class="sv">'+v+'</div></div>'}
function seg(key,opts){return '<div class="seg" style="margin-bottom:14px">'+opts.map(function(o){return '<button type="button" class="'+(SS[key]===o[0]?"on":"")+'" data-seg="'+key+':'+o[0]+'">'+o[1]+'</button>'}).join("")+'</div>'}
function head(t,c){return '<div class="pagehead"><h1>'+t+'</h1><span class="c">'+(c||"")+'</span></div>'}
function emptyBox(t){return '<div class="panel"><div class="empty">'+t+'</div></div>'}

/* ===== VIEWS ===== */
var V={};

V.lock=function(){
 return '<div class="auth" style="max-width:520px;grid-template-columns:1fr"><div class="form" style="border:.5px solid var(--line);border-radius:var(--r);text-align:center">'+
 '<div style="font-size:40px;font-weight:800;color:var(--pink2);line-height:1.02;margin-bottom:10px">LIL<br>POCAS</div>'+
 '<h1 style="margin-bottom:6px">Area gudang</h1><p class="center" style="margin-top:0">Halaman ini khusus tim gudang LIL POCAS. Login dulu lewat halaman toko.</p>'+
 '<a class="btn full" href="/" style="margin-top:14px">Kembali ke toko</a>'+
 '</div></div>';
};

V.dash=function(){
 function todo(g,t,s,n){return '<div class="srow" data-go="'+g+'" style="cursor:pointer;align-items:center"><div class="grow"><div class="mname">'+t+'</div><div class="ss">'+s+'</div></div><span class="chip ink">'+n+'</span></div>'}
 var todos=(INB.length?todo("inb","Titipan otw ke gudang","Terima dan cek barangnya",INB.length):"")+
  (NREQ?todo("out","Kiriman minta diproses","Packing lalu kirim ke buyer",NREQ):"");
 return head("Halo, Gudang","ringkasan")+
 '<div class="statgrid stag" style="margin-bottom:14px">'+stat("Titipan otw",INB.length)+stat("Stok tayang",STK.length)+stat("Kiriman nunggu",NREQ)+'</div>'+
 '<h2>Perlu ditindak</h2>'+(todos||emptyBox("Semua sudah beres."))+
 '<div class="rowbtns" style="margin-top:22px"><button type="button" class="btn ghost sm" data-refresh>Muat ulang data</button><button type="button" class="btn ghost sm" data-logout>Keluar</button></div>';
};

V.inb=function(){
 var rows=INB.map(function(c){
  return '<div class="srow"><div class="ith" style="overflow:hidden;padding:0">'+(c.image_url?'<a href="/storage/'+encodeURI(c.image_url)+'" target="_blank" rel="noopener"><img src="/storage/'+encodeURI(c.image_url)+'" alt="foto" style="width:100%;height:100%;object-fit:cover;display:block"></a>':'KSN')+'</div><div class="grow"><div class="mname">'+esc(c.product_name)+'</div><div class="mono" style="margin-top:3px">'+esc(c.product_code)+' · seller #'+c.seller_id+'</div>'+
  '<div class="rowbtns" style="margin-top:9px"><button type="button" class="btn sm" data-recv="'+c.consignment_id+'">Terima &amp; tayangkan</button></div></div>'+
  '<div class="rcol"><div class="price">'+rp(c.agreed_price)+'</div><span class="chip pink">Otw ke gudang</span></div></div>';
 }).join("")||emptyBox("Tidak ada titipan yang sedang dalam perjalanan.");
 return head("Titipan masuk",INB.length+" paket")+'<p class="fine" style="margin-top:0">Cek barangnya dulu. Setelah diterima, produk langsung tayang di katalog.</p>'+rows;
};

V.stk=function(){
 var rows=STK.map(function(c){
  return '<div class="srow"><div class="ith" style="overflow:hidden;padding:0">'+(c.image_url?'<a href="/storage/'+encodeURI(c.image_url)+'" target="_blank" rel="noopener"><img src="/storage/'+encodeURI(c.image_url)+'" alt="foto" style="width:100%;height:100%;object-fit:cover;display:block"></a>':'KSN')+'</div><div class="grow"><div class="mname">'+esc(c.product_name)+'</div><div class="mono" style="margin-top:3px">'+esc(c.product_code)+' · stok '+c.stock+'</div></div>'+
  '<div class="rcol"><div class="price">'+rp(c.agreed_price)+'</div><span class="chip ok">Tayang</span></div></div>';
 }).join("")||emptyBox("Belum ada titipan yang tayang.");
 return head("Stok titipan",STK.length+" barang")+rows;
};

function outText(s){return (s.items||[]).map(function(i){return esc(i.product_name)+(i.qty>1?" ×"+i.qty:"")}).join(", ")}
V.out=function(){
 var rows=OUT.map(function(s){
  var btn="";
  if(s.status==="requested")btn='<button type="button" class="btn sm" data-pack="'+s.shipment_id+'">Mulai packing</button>';
  else if(s.status==="packing")btn='<button type="button" class="btn sm" data-shipsheet="'+s.shipment_id+'">Input resi &amp; kirim</button>';
  else if(s.status==="shipped")btn='<button type="button" class="btn sm" data-deliver="'+s.shipment_id+'">Tandai sampai</button>';
  var track=s.tracking_number?'<div class="mono" style="margin-top:3px">'+esc(s.carrier||"")+' · '+esc(s.tracking_number)+'</div>':"";
  return '<div class="srow"><div class="ith">OUT</div><div class="grow"><div class="mname">'+esc(s.claim_code)+' · @'+esc(s.username)+'</div><div class="ss">'+outText(s)+'</div><div class="ss">'+esc(s.address||"")+', '+esc(s.city||"")+'</div>'+track+(btn?'<div class="rowbtns" style="margin-top:9px">'+btn+'</div>':"")+'</div>'+
  '<div class="rcol"><div class="price">'+rp(s.shipping_cost)+'</div><span class="chip ink">'+esc(s.status)+'</span></div></div>';
 }).join("")||emptyBox("Tidak ada kiriman di status ini.");
 return head("Kiriman keluar",OUT.length+" kiriman")+
 seg("out",[["requested","Diminta"],["packing","Packing"],["shipped","Dikirim"],["delivered","Sampai"]])+rows;
};

/* ===== KIRIMAN SHOPEE (menggantikan V.out, openShip, doShip di atas) ===== */
V.out=function(){
 var rows=OUT.map(function(s){
  var btn="";
  if(s.status==="requested")btn='<button type="button" class="btn sm" data-pack="'+s.shipment_id+'">Mulai packing</button>';
  else if(s.status==="packing")btn='<button type="button" class="btn sm" data-shipsheet="'+s.shipment_id+'">Input resi &amp; kirim</button>';
  else if(s.status==="shipped")btn='<button type="button" class="btn sm" data-deliver="'+s.shipment_id+'">Tandai sampai</button>';
  var track=(s.tracking_number?'<div class="mono" style="margin-top:3px">'+esc(s.carrier||"")+' &middot; '+esc(s.tracking_number)+'</div>':"")+
   (s.channel==="shopee"?'<div class="ss" style="margin-top:3px"><b>SHOPEE</b> - cocokkan kode klaim di catatan pesanan Shopee'+(s.shopee_order_ref?' &middot; pesanan '+esc(s.shopee_order_ref):'')+'</div>':"");
  return '<div class="srow"><div class="ith">OUT</div><div class="grow"><div class="mname">'+esc(s.claim_code)+' &middot; @'+esc(s.username)+'</div><div class="ss">'+outText(s)+'</div><div class="ss">'+esc(s.address||"")+', '+esc(s.city||"")+'</div>'+track+(btn?'<div class="rowbtns" style="margin-top:9px">'+btn+'</div>':"")+'</div>'+
  '<div class="rcol"><div class="price">'+rp(s.shipping_cost)+'</div><span class="chip ink">'+esc(s.status)+'</span></div></div>';
 }).join("")||emptyBox("Tidak ada kiriman di status ini.");
 return head("Kiriman keluar",OUT.length+" kiriman")+
 seg("out",[["requested","Diminta"],["packing","Packing"],["shipped","Dikirim"],["delivered","Sampai"]])+rows;
};
function openShip(id){
 var shp=(OUT||[]).filter(function(x){return String(x.shipment_id)===String(id)})[0];
 var isSp=!!(shp&&shp.channel==="shopee");
 var opts=CARRIERS.map(function(c){return '<option>'+esc(c)+'</option>'}).join("");
 openSheet('<div style="font-weight:800;font-size:19px;margin-bottom:10px">Kirim paket</div>'+
  (isSp?'<div class="ss" style="margin-bottom:10px">Kiriman Shopee. Salin nomor pesanan dan resi dari Shopee Seller, setelah mencocokkan kode klaim '+esc(shp.claim_code)+' di catatan pesanan.</div>':'')+
  '<div class="field"><label class="l">Kurir</label><select class="f" id="wsCarrier">'+opts+'</select></div>'+
  '<div class="field"><label class="l">No. resi kurir *</label><input class="f" id="wsTrack" placeholder="mis. JX0099887766" autocomplete="off"></div>'+
  (isSp?'<div class="field"><label class="l">No. pesanan Shopee *</label><input class="f" id="wsRef" placeholder="mis. 2611151ABCDEFG" autocomplete="off"></div>':'')+
  '<button type="button" class="btn full" data-doship="'+id+'" style="margin-bottom:8px">Tandai sudah dikirim</button>'+
  '<button type="button" class="btn ghost full" data-sheet-close>Batal</button>');
}
function doShip(id){
 var tr=($("wsTrack").value||"").trim(),ca=$("wsCarrier").value;
 var rf=$("wsRef")?($("wsRef").value||"").trim():"";
 if(tr.length<5){$("wsTrack").classList.add("err");toast("Resi minimal 5 karakter");return}
 if($("wsRef")&&!rf){$("wsRef").classList.add("err");toast("No. pesanan Shopee wajib diisi");return}
 api("/api/warehouse/shipments/"+id+"/ship","POST",{tracking_number:tr,carrier:ca,shopee_order_ref:rf}).then(function(x){
  if(!x.ok){toast((x.j&&x.j.message)||"Gagal menandai terkirim");return}
  closeSheet();toast(x.j.message||"Berhasil");refreshAll();
 }).catch(function(){toast("Gagal terhubung ke server")});
}

/* ===== AKSI ===== */
function recv(id){
 api("/api/warehouse/consignments/"+id+"/receive","POST").then(function(x){
  toast(x.j.message||(x.ok?"Berhasil":"Gagal"));
  if(x.ok)refreshAll();
 }).catch(function(){toast("Gagal terhubung ke server")});
}
function shipAct(id,path){
 api("/api/warehouse/shipments/"+id+"/"+path,"POST").then(function(x){
  toast(x.j.message||(x.ok?"Berhasil":"Gagal"));
  if(x.ok)refreshAll();
 }).catch(function(){toast("Gagal terhubung ke server")});
}
function openShipLama(id){
 var opts=CARRIERS.map(function(c){return '<option>'+esc(c)+'</option>'}).join("");
 openSheet('<div style="font-weight:800;font-size:19px;margin-bottom:10px">Kirim paket</div>'+
  '<div class="field"><label class="l">Kurir</label><select class="f" id="wsCarrier">'+opts+'</select></div>'+
  '<div class="field"><label class="l">No. resi kurir *</label><input class="f" id="wsTrack" placeholder="mis. JX0099887766" autocomplete="off"></div>'+
  '<button type="button" class="btn full" data-doship="'+id+'" style="margin-bottom:8px">Tandai sudah dikirim</button>'+
  '<button type="button" class="btn ghost full" data-sheet-close>Batal</button>');
}
function doShipLama(id){
 var tr=($("wsTrack").value||"").trim(),ca=$("wsCarrier").value;
 if(tr.length<5){$("wsTrack").classList.add("err");toast("Resi minimal 5 karakter");return}
 api("/api/warehouse/shipments/"+id+"/ship","POST",{tracking_number:tr,carrier:ca}).then(function(x){
  if(!x.ok){toast((x.j&&x.j.message)||"Gagal menandai terkirim");return}
  closeSheet();toast(x.j.message||"Berhasil");refreshAll();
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
 if(t.closest("[data-refresh]")){refreshAll();toast("Data dimuat ulang");return}
 if((el=t.closest("[data-seg]"))){var p=el.getAttribute("data-seg").split(":");SS[p[0]]=p[1];loadOut(function(){softRender()});return}
 if((el=t.closest("[data-recv]"))){recv(el.getAttribute("data-recv"));return}
 if((el=t.closest("[data-pack]"))){shipAct(el.getAttribute("data-pack"),"pack");return}
 if((el=t.closest("[data-shipsheet]"))){openShip(el.getAttribute("data-shipsheet"));return}
 if((el=t.closest("[data-doship]"))){doShip(el.getAttribute("data-doship"));return}
 if((el=t.closest("[data-deliver]"))){shipAct(el.getAttribute("data-deliver"),"deliver");return}
 if((el=t.closest("[data-go]"))){go(el.getAttribute("data-go"));return}
});
var _sh=$("sheet");if(_sh)_sh.addEventListener("click",function(e){if(e.target===this)closeSheet()});

/* ===== BOOT ===== */
render();
if(isStaff())refreshAll();