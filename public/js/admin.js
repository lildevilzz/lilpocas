"use strict";
/* LIL POCAS — UI ADMIN (DEMO)
   Tab: Beranda (aktivitas harian) · Transaksi · Seller (ACC) · Request (WTB) · Laporan penjualan.
   Mock: data contoh disimpan di localStorage browser. Pengajuan seller dibaca dari key
   "pc_sellerapp_<username>" — sama persis dengan yang ditulis halaman buyer, jadi alurnya nyambung:
   buyer ajukan -> muncul di tab Seller -> ACC -> tombol Seller di buyer kebuka.
   Production: ganti semua jget/jset/sellerApps jadi panggilan API + route /admin dilindungi middleware role:2. */
var $=function(id){return document.getElementById(id)};
var MEM={};
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return (k in MEM)?MEM[k]:null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){MEM[k]=v}}
function lsDel(k){try{localStorage.removeItem(k)}catch(e){delete MEM[k]}}
function jget(k,d){try{var v=JSON.parse(lsGet(k)||"null");return v==null?d:v}catch(e){return d}}
function jset(k,v){lsSet(k,JSON.stringify(v))}
var esc=function(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")};
var rp=function(n){return "Rp"+Number(n||0).toLocaleString("id-ID")};
var shortRp=function(n){return n>=1e6?(n/1e6).toFixed(1).replace(".0","")+"jt":n>=1e3?Math.round(n/1e3)+"rb":String(n)};
var sumOf=function(a){return a.reduce(function(x,y){return x+y},0)};

/* ===== WAKTU ===== */
var DAY=864e5,MON=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"],WD=["Min","Sen","Sel","Rab","Kam","Jum","Sab"];
function sod(t){var d=new Date(t);d.setHours(0,0,0,0);return d.getTime()}
function pad(n){return (n<10?"0":"")+n}
function fTime(t){var d=new Date(t);return pad(d.getHours())+":"+pad(d.getMinutes())}
function fDate(t){var d=new Date(t);return d.getDate()+" "+MON[d.getMonth()]+" "+d.getFullYear()}
function dayLabel(t){var df=Math.round((sod(Date.now())-sod(t))/DAY);return df===0?"Hari ini":df===1?"Kemarin":fDate(t)}
function ago(t){var m=Math.max(0,Math.round((Date.now()-t)/6e4));if(m<1)return "baru saja";if(m<60)return m+" menit lalu";var h=Math.round(m/60);if(h<24)return h+" jam lalu";return Math.round(h/24)+" hari lalu"}

/* ===== ICON ===== */
var ic=function(p){return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'};
var I={
 home:ic('<path d="M4 11l8-7 8 7"/><path d="M6 10v9h12v-9"/>'),
 receipt:ic('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
 store:ic('<path d="M4.5 9.5 6 5h12l1.5 4.5"/><path d="M4.5 9.5v10h15v-10"/><path d="M4.5 9.5h15"/><path d="M10 19.5v-5h4v5"/>'),
 chat:ic('<path d="M4 5h16v11H10l-4 4v-4H4z"/>'),
 chart:ic('<path d="M5 20V10M12 20V4M19 20v-7"/>'),
 out:ic('<path d="M10 4H5v16h5"/><path d="M15 8l4 4-4 4M19 12H9"/>')
};

/* ===== DATA ===== */
var CAT=[["Heeseung","Romance: Untold",150000],["Sunghoon","Sweet Venom",120000],["Jay","Dark Blood",95000],["Jake","Border: Day One",180000],["Sunoo","Orange Blood",110000],["Jungwon","Manifesto",85000],["Ni-ki","Memorabilia",210000],["OT7","Fate",260000]];
var BUY=["rin_enha","mika_pcs","dewi_k","raka99","sari_engene","nana_j","budi_s","lia_ot7"];
function rnd(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var SEEDSEL=["mika_pcs","dewi_k","raka99","sari_engene","toko_x"];
function seed(){
 if(lsGet("pc_admin_seeded")==="1")return;
 var R=rnd(7),now=Date.now(),ord=[],d,i,j;
 for(d=29;d>=0;d--){
  var cnt=d===0?5:1+Math.floor(R()*4);
  for(i=0;i<cnt;i++){
   var items=[],k=1+Math.floor(R()*3);
   for(j=0;j<k;j++){var c=CAT[Math.floor(R()*CAT.length)];items.push({m:c[0],era:c[1],qty:1+Math.floor(R()*2),price:c[2]})}
   var at=sod(now)-d*DAY+(9+Math.floor(R()*13))*36e5+Math.floor(R()*60)*6e4;
   if(at>now)at=now-(i+1)*6e5;
   var st="paid",vat=Math.min(now,at+(1+Math.floor(R()*3))*36e5);
   if((d===0&&i<2)||(d===1&&i===0)){st="verifying";vat=0}
   else if(R()<.05){st="rejected"}
   ord.push({at:at,buyer:BUY[Math.floor(R()*BUY.length)],items:items,total:sumOf(items.map(function(x){return x.qty*x.price})),st:st,vat:vat});
  }
 }
 ord.sort(function(a,b){return a.at-b.at});
 ord.forEach(function(o,n){o.id="PC-"+(2000+n)});
 jset("pc_admin_orders",ord);
 var H=36e5;
 jset("pc_admin_wtb",[
  {id:"W1",at:now-2*H,buyer:"nana_j",member:"Jungwon",era:"Dark Blood",ver:"Weverse POB",budget:200000,note:"Mint, dari Korea",status:"new"},
  {id:"W2",at:now-30*H,buyer:"lia_ot7",member:"OT7",era:"Romance: Untold",ver:"Album ver. A",budget:150000,note:"",status:"new"},
  {id:"W3",at:now-3*DAY,buyer:"budi_s",member:"Ni-ki",era:"Orange Blood",ver:"Ktown4u POB",budget:250000,note:"Boleh near mint",status:"proses",upd:now-2*DAY},
  {id:"W4",at:now-6*DAY,buyer:"raka99",member:"Jake",era:"Sweet Venom",ver:"Lucky draw",budget:300000,note:"",status:"done",upd:now-4*DAY}
 ]);
 var S=function(u,o){lsSet("pc_sellerapp_"+u,JSON.stringify(o))};
 S("mika_pcs",{status:"pending",shopee:"https://shopee.co.id/mika_pcs",ig:"@mika.pcs",tt:"@mikapcs",note:"Jual pc ENHYPEN dan SEVENTEEN sejak 2022, rating toko 4.9",at:now-3*H});
 S("dewi_k",{status:"pending",shopee:"https://shopee.co.id/dewi_kpop_trade",ig:"@dewi.kpop",tt:"",note:"Mau titip pc Romance: Untold",at:now-26*H});
 S("raka99",{status:"pending",shopee:"https://shp.ee/raka99store",ig:"",tt:"@raka.trades",note:"",at:now-2*DAY-5*H});
 S("sari_engene",{status:"approved",shopee:"https://shopee.co.id/sari_engene",ig:"@sari.engene",tt:"",note:"",at:now-6*DAY,decidedAt:now-5*DAY});
 S("toko_x",{status:"rejected",shopee:"https://shopee.co.id/toko_x",ig:"",tt:"@tokox",note:"",at:now-4*DAY,decidedAt:now-4*DAY+2*H,reason:"Link toko belum bisa diverifikasi."});
 lsSet("pc_admin_seeded","1");
}
function resetDemo(){
 ["pc_admin_orders","pc_admin_wtb","pc_admin_seeded"].forEach(lsDel);
 SEEDSEL.forEach(function(u){lsDel("pc_sellerapp_"+u)});
 seed();load();
}
var ORD=[],WTB=[];
function load(){ORD=jget("pc_admin_orders",[]);WTB=jget("pc_admin_wtb",[])}
function saveO(){jset("pc_admin_orders",ORD)}
function saveW(){jset("pc_admin_wtb",WTB)}
function sellerApps(){
 var out=[];
 try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);
  if(k&&k.indexOf("pc_sellerapp_")===0){var a=JSON.parse(localStorage.getItem(k)||"null");
   if(a&&a.status&&a.status!=="none"){a.u=k.slice(13);out.push(a)}}}}catch(e){}
 return out;
}
function saveSel(a){var u=a.u,c=JSON.parse(JSON.stringify(a));delete c.u;lsSet("pc_sellerapp_"+u,JSON.stringify(c))}
function selBy(st){return sellerApps().filter(function(a){return a.status===st}).sort(function(x,y){return (y.at||0)-(x.at||0)})}
var nVerify=function(){return ORD.filter(function(o){return o.st==="verifying"}).length};
var nReq=function(){return WTB.filter(function(r){return r.status==="new"}).length};

/* ===== AKSES (DEMO) =====
   Production: /admin dijaga middleware role:2 di server. Tombol demo di bawah dihapus. */
function isAdmin(){
 var s=null;try{s=JSON.parse(lsGet("pc_session")||"null")}catch(e){}
 return (s&&Number(s.role_id)===2)||lsGet("pc_admin_demo")==="1";
}

/* ===== STATE UI ===== */
var cur="dash",hdr=$("hdr"),app=$("app"),tabbar=$("tabbar");
var SS={feed:"all",feedN:12,trx:"all",trxN:20,sel:"pending",req:"all",per:"7"};
function toast(m){var t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(window._t);window._t=setTimeout(function(){t.classList.remove("show")},2200)}
function openSheet(h){$("sheetBox").innerHTML='<div class="grab"></div>'+h;$("sheet").classList.add("on")}
function closeSheet(){$("sheet").classList.remove("on")}
function animateBars(){document.querySelectorAll(".bar i[data-w]").forEach(function(el){el.style.width="0%";requestAnimationFrame(function(){requestAnimationFrame(function(){el.style.width=el.getAttribute("data-w")+"%"})})})}
var _sy=0;
function render(){
 if(!isAdmin())cur="lock";else if(cur==="lock")cur="dash";
 header();
 app.innerHTML='<main class="page-in" style="max-width:1104px;margin:0 auto;padding:22px clamp(18px,4.5vw,48px) 50px">'+V[cur]()+"</main>";
 animateBars();
}
function softRender(){_sy=window.scrollY||document.documentElement.scrollTop||0;render();window.scrollTo(0,_sy)}
function go(v){cur=v;render();window.scrollTo(0,0)}

var TABS=[["dash","Beranda",I.home],["trx","Transaksi",I.receipt],["sel","Seller",I.store],["req","Request",I.chat],["lap","Laporan",I.chart]];
function badgeOf(k){return k==="trx"?nVerify():k==="sel"?selBy("pending").length:k==="req"?nReq():0}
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
 hdr.innerHTML='<header><div class="hd"><div class="logo" data-go="dash"><span>LIL</span><b>POCAS</b></div><span class="tag">ADMIN · DEMO</span><div class="navpills">'+pills+'</div><div class="icons"><a class="ibtn" href="/" title="Ke toko">'+I.store+'</a><button type="button" class="ibtn" data-logout title="Keluar admin">'+I.out+'</button></div></div></header>';
 tabbar.innerHTML=tabs;
}

/* ===== HELPER VIEW ===== */
function stat(k,v){return '<div class="stat"><div class="sk">'+k+'</div><div class="sv">'+v+'</div></div>'}
function seg(key,opts){return '<div class="seg" style="margin-bottom:14px">'+opts.map(function(o){return '<button type="button" class="'+(SS[key]===o[0]?"on":"")+'" data-seg="'+key+':'+o[0]+'">'+o[1]+'</button>'}).join("")+'</div>'}
function head(t,c){return '<div class="pagehead"><h1>'+t+'</h1><span class="c">'+(c||"")+'</span></div>'}
function more(key,n,total){return n<total?'<div style="text-align:center;margin-top:6px"><button type="button" class="btn ghost sm" data-more="'+key+'">Tampilkan lebih banyak</button></div>':""}
var ST={verifying:["Nunggu verifikasi","pink"],paid:["Lunas","ok"],rejected:["Ditolak",""],pending:["Belum bayar",""]};
function chipOf(st){var c=ST[st]||[st,""];return '<span class="chip '+c[1]+'">'+c[0]+'</span>'}
function itemsText(o){var a=o.items.map(function(i){return esc(i.m)+" · "+esc(i.era)+(i.qty>1?" ×"+i.qty:"")});return a.slice(0,2).join(", ")+(a.length>2?" +"+(a.length-2)+" lagi":"")}
function safeUrl(s){s=String(s||"").trim();if(/^(shopee\.|shp\.ee)/i.test(s))s="https://"+s;return /^https?:\/\/([a-z0-9-]+\.)*(shopee\.[a-z.]+|shp\.ee)(\/|$)/i.test(s)?s:""}

/* ===== VIEWS ===== */
var V={};

V.lock=function(){
 return '<div class="auth" style="max-width:520px;grid-template-columns:1fr"><div class="form" style="border:.5px solid var(--line);border-radius:var(--r);text-align:center">'+
 '<div style="font-size:40px;font-weight:800;color:var(--pink2);line-height:1.02;margin-bottom:10px">LIL<br>POCAS</div>'+
 '<h1 style="margin-bottom:6px">Area admin</h1><p class="center" style="margin-top:0">Halaman ini khusus admin LIL POCAS.</p>'+
 '<a class="btn full" href="/" style="margin-top:14px">Kembali ke toko</a>'+
 '<button type="button" class="btn ghost sm full" data-demologin style="margin-top:10px">[Demo] Masuk sebagai admin</button>'+
 '</div></div>';
};

function feedEvents(){
 var ev=[];
 ORD.forEach(function(o){
  ev.push({t:o.at,k:"trx",x:"Order #"+o.id+" masuk · @"+esc(o.buyer)+" · "+rp(o.total)});
  if(o.vat&&o.st==="paid")ev.push({t:o.vat,k:"trx",x:"Order #"+o.id+" diverifikasi — lunas"});
  if(o.vat&&o.st==="rejected")ev.push({t:o.vat,k:"trx",x:"Order #"+o.id+" ditolak admin"});
 });
 sellerApps().forEach(function(a){
  if(a.u==="rin_enha")return;
  if(a.at)ev.push({t:a.at,k:"sel",x:"@"+esc(a.u)+" mengajukan jadi seller"});
  if(a.decidedAt&&a.status==="approved")ev.push({t:a.decidedAt,k:"sel",x:"@"+esc(a.u)+" di-ACC jadi seller"});
  if(a.decidedAt&&a.status==="rejected")ev.push({t:a.decidedAt,k:"sel",x:"Pengajuan seller @"+esc(a.u)+" ditolak"});
 });
 WTB.forEach(function(r){
  ev.push({t:r.at,k:"req",x:"@"+esc(r.buyer)+" request WTB: "+esc(r.member)+" · "+esc(r.era)});
  if(r.upd)ev.push({t:r.upd,k:"req",x:"Request "+esc(r.member)+" · "+esc(r.era)+" "+(r.status==="proses"?"sedang diproses":r.status==="done"?"selesai":"ditolak")});
 });
 return ev.sort(function(a,b){return b.t-a.t});
}
var KCHIP={trx:'<span class="chip pink">Transaksi</span>',sel:'<span class="chip ink">Seller</span>',req:'<span class="chip">Request</span>'};

V.dash=function(){
 var today=sod(Date.now()),tod=ORD.filter(function(o){return sod(o.at)===today});
 var omz=sumOf(tod.filter(function(o){return o.st==="paid"}).map(function(o){return o.total}));
 var nv=nVerify(),ns=selBy("pending").length,nr=nReq();
 function todo(go,t,s,n){return '<div class="srow" data-go="'+go+'" style="cursor:pointer;align-items:center"><div class="grow"><div class="mname">'+t+'</div><div class="ss">'+s+'</div></div><span class="chip ink">'+n+'</span></div>'}
 var todos=(nv?todo("trx","Bukti bayar nunggu verifikasi","Verifikasi biar poin & gudang jalan",nv):"")+
  (ns?todo("sel","Pengajuan seller nunggu ACC","Cek link Shopee dan sosmed-nya",ns):"")+
  (nr?todo("req","Request WTB baru","Cari kartunya atau kabari buyer",nr):"");
 var ev=feedEvents().filter(function(e){return SS.feed==="all"||e.k===SS.feed}),shown=ev.slice(0,SS.feedN),h="",last="";
 shown.forEach(function(e,i){
  var dl=dayLabel(e.t);
  if(dl!==last){if(last)h+='</div></div>';h+='<div class="gname" style="margin:16px 0 8px">'+dl+'</div><div class="panel" style="padding:16px 18px"><div class="steps">';last=dl}
  h+='<div class="step"><span class="sdot on"></span><div style="flex:1"><div class="st">'+e.x+'</div><div class="ss">'+KCHIP[e.k]+' <span style="margin-left:4px">'+fTime(e.t)+' · '+ago(e.t)+'</span></div></div></div>';
 });
 if(last)h+='</div></div>';
 if(!h)h='<div class="panel"><div class="empty">Belum ada aktivitas.</div></div>';
 return head("Halo, Admin","ringkasan hari ini")+
 '<div class="statgrid stag" style="margin-bottom:14px">'+stat("Omzet lunas hari ini",rp(omz))+stat("Order masuk hari ini",tod.length)+stat("Nunggu verifikasi",nv)+stat("Seller nunggu ACC",ns)+'</div>'+
 '<h2>Perlu ditindak</h2>'+(todos||'<div class="panel"><div class="empty" style="padding:26px 20px">Semua sudah beres.</div></div>')+
 '<div style="display:flex;align-items:flex-end;gap:12px;margin:22px 0 10px"><h2 style="margin:0">Aktivitas harian</h2></div>'+
 seg("feed",[["all","Semua"],["trx","Transaksi"],["sel","Seller"],["req","Request"]])+h+more("feed",shown.length,ev.length)+
 '<div class="pink-panel" style="margin-top:22px"><div class="ss" style="margin-bottom:10px"><b>Mode demo.</b> Data transaksi dan request di sini contoh (disimpan di browser). Pengajuan seller dari halaman buyer di browser yang sama muncul beneran di tab Seller.</div><div class="rowbtns"><button type="button" class="btn ghost sm" data-reset>Reset data demo</button><button type="button" class="btn ghost sm" data-logout>Keluar admin</button></div></div>';
};

V.trx=function(){
 var all=ORD.slice().sort(function(a,b){return b.at-a.at});
 var list=all.filter(function(o){return SS.trx==="all"||o.st===SS.trx}),shown=list.slice(0,SS.trxN);
 var rows=shown.map(function(o){
  var act=o.st==="verifying"?'<div class="rowbtns" style="margin-top:9px"><button type="button" class="btn sm" data-vfy="'+o.id+'">Verifikasi</button><button type="button" class="btn ghost sm" data-rjt="'+o.id+'">Tolak</button></div>':"";
  return '<div class="srow" data-ord="'+o.id+'" style="cursor:pointer"><div class="ith">PC</div><div class="grow"><div class="mname">#'+o.id+' · @'+esc(o.buyer)+'</div><div class="ss">'+itemsText(o)+'</div><div class="mono" style="margin-top:3px">'+fDate(o.at)+' · '+fTime(o.at)+'</div>'+act+'</div><div class="rcol"><div class="price">'+rp(o.total)+'</div>'+chipOf(o.st)+'</div></div>';
 }).join("")||'<div class="panel"><div class="empty">Tidak ada transaksi di filter ini.</div></div>';
 return head("Transaksi",list.length+" order")+
 seg("trx",[["all","Semua"],["verifying","Perlu verifikasi ("+nVerify()+")"],["paid","Lunas"],["rejected","Ditolak"]])+rows+more("trx",shown.length,list.length);
};

V.sel=function(){
 var P=selBy("pending"),A=selBy("approved"),R=selBy("rejected"),map={pending:P,approved:A,rejected:R};
 var list=map[SS.sel]||P;
 var rows=list.map(function(a){
  var su=safeUrl(a.shopee),link=su?'<a class="btn ghost sm" href="'+esc(su)+'" target="_blank" rel="noopener noreferrer">Buka Shopee</a>':"";
  var kv='<div class="kv"><span>Shopee</span><b style="word-break:break-all">'+esc(a.shopee||"-")+'</b></div>'+
   (a.ig?'<div class="kv"><span>Instagram</span><b>'+esc(a.ig)+'</b></div>':"")+(a.tt?'<div class="kv"><span>TikTok</span><b>'+esc(a.tt)+'</b></div>':"")+
   (a.note?'<div class="kv"><span>Catatan</span><b>'+esc(a.note)+'</b></div>':"")+(a.status==="rejected"&&a.reason?'<div class="kv"><span>Alasan ditolak</span><b>'+esc(a.reason)+'</b></div>':"");
  var chip=a.status==="pending"?'<span class="chip pink">Menunggu</span>':a.status==="approved"?'<span class="chip ok">Aktif</span>':'<span class="chip">Ditolak</span>';
  var btns=a.status==="pending"?'<button type="button" class="btn sm" data-sok="'+esc(a.u)+'">ACC jadi seller</button><button type="button" class="btn ghost sm" data-sno="'+esc(a.u)+'">Tolak</button>':
   a.status==="approved"?'<button type="button" class="btn ghost sm" data-srev="'+esc(a.u)+'">Cabut akses</button>':'<button type="button" class="btn sm" data-sok="'+esc(a.u)+'">ACC ulang</button>';
  return '<div class="srow" style="flex-direction:column;align-items:stretch;gap:10px"><div style="display:flex;gap:12px;align-items:center"><div class="coin" style="width:40px;height:40px;font-size:13px">'+esc(a.u.slice(0,2).toUpperCase())+'</div><div class="grow"><div class="mname">@'+esc(a.u)+'</div><div class="ss">Diajukan '+(a.at?ago(a.at):"-")+'</div></div>'+chip+'</div>'+
   '<div class="panel" style="box-shadow:none;background:var(--bg2);padding:4px 14px">'+kv+'</div><div class="rowbtns">'+btns+link+'</div></div>';
 }).join("")||'<div class="panel"><div class="empty">Tidak ada pengajuan di sini.</div></div>';
 return head("ACC Seller",P.length+" menunggu")+
 '<p class="fine" style="margin-top:0">Cek link toko Shopee dan akun sosmed calon seller. Setelah di-ACC, tombol Seller di akun buyer-nya langsung kebuka (tanpa login baru).</p>'+
 seg("sel",[["pending","Menunggu ("+P.length+")"],["approved","Disetujui ("+A.length+")"],["rejected","Ditolak ("+R.length+")"]])+rows;
};

V.req=function(){
 var all=WTB.slice().sort(function(a,b){return b.at-a.at}),list=all.filter(function(r){return SS.req==="all"||r.status===SS.req});
 var chipR={new:'<span class="chip pink">Baru</span>',proses:'<span class="chip ink">Diproses</span>',done:'<span class="chip ok">Selesai</span>',rejected:'<span class="chip">Ditolak</span>'};
 var rows=list.map(function(r){
  var b=r.status==="new"?'<button type="button" class="btn sm" data-rq="'+r.id+':proses">Proses</button><button type="button" class="btn ghost sm" data-rq="'+r.id+':rejected">Tolak</button>':
   r.status==="proses"?'<button type="button" class="btn sm" data-rq="'+r.id+':done">Tandai selesai</button>':"";
  return '<div class="srow"><div class="ith">WTB</div><div class="grow"><div class="mname">'+esc(r.member)+' · '+esc(r.era)+'</div><div class="ss">'+esc(r.ver)+' · maks '+rp(r.budget)+'</div>'+(r.note?'<div class="ss">“'+esc(r.note)+'”</div>':"")+'<div class="mono" style="margin-top:3px">@'+esc(r.buyer)+' · '+ago(r.at)+'</div>'+(b?'<div class="rowbtns" style="margin-top:9px">'+b+'</div>':"")+'</div><div class="rcol">'+(chipR[r.status]||"")+'</div></div>';
 }).join("")||'<div class="panel"><div class="empty">Belum ada request.</div></div>';
 return head("Request WTB",nReq()+" baru")+seg("req",[["all","Semua"],["new","Baru"],["proses","Diproses"],["done","Selesai"]])+rows;
};

function range(){
 if(SS.per==="m"){var d=new Date();return{from:new Date(d.getFullYear(),d.getMonth(),1).getTime(),days:d.getDate()}}
 var n=+SS.per;return{from:sod(Date.now())-(n-1)*DAY,days:n};
}
/* LABA ADMIN: fee Rp5.000 per photocard yang terjual (hanya order lunas). */
var FEE=5000;
function cardsOf(o){return sumOf(o.items.map(function(i){return i.qty}))}
function labaOf(o){return cardsOf(o)*FEE}
function barCols(bk,r){
 var mx=Math.max.apply(null,bk.concat([1])),todayIx=r.days-1,showVal=r.days<=10;
 return bk.map(function(v,ix){
  var d=new Date(r.from+ix*DAY),h=Math.max(2,Math.round(v/mx*110));
  return '<div style="flex:1;min-width:'+(r.days>10?24:34)+'px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%">'+
   (showVal?'<div style="font-size:9.5px;color:var(--ink2);font-weight:600;margin-bottom:3px">'+(v?shortRp(v):"")+'</div>':"")+
   '<div title="'+esc(fDate(d.getTime())+" · "+rp(v))+'" style="width:100%;max-width:38px;height:'+h+'px;background:'+(ix===todayIx?"var(--ink)":"var(--pink2)")+';border-radius:8px 8px 3px 3px"></div>'+
   '<div class="mono" style="margin-top:5px;text-align:center;line-height:1.2">'+(r.days<=7?WD[d.getDay()]+"<br>":"")+d.getDate()+'</div></div>';
 }).join("");
}
function chartPanel(t,bk,r){
 return '<div class="panel pad" style="margin-bottom:14px"><h2>'+t+'</h2><div style="overflow-x:auto"><div style="display:flex;align-items:flex-end;gap:6px;height:170px;padding-top:6px;min-width:'+(r.days>10?r.days*30:0)+'px">'+barCols(bk,r)+'</div></div></div>';
}
function periodOrders(all){var r=range(),to=r.from+r.days*DAY;return ORD.filter(function(o){return o.at>=r.from&&o.at<to&&(all||o.st==="paid")})}

V.lap=function(){
 var r=range(),po=periodOrders(),pall=periodOrders(true);
 var omz=sumOf(po.map(function(o){return o.total})),qty=sumOf(po.map(function(o){return sumOf(o.items.map(function(i){return i.qty}))}));
 var buckets=[],lbuckets=[],i;for(i=0;i<r.days;i++){buckets.push(0);lbuckets.push(0)}
 po.forEach(function(o){var ix=Math.round((sod(o.at)-r.from)/DAY);if(ix>=0&&ix<r.days){buckets[ix]+=o.total;lbuckets[ix]+=labaOf(o)}});
 var laba=qty*FEE,labaToday=lbuckets[r.days-1]||0;
 var prod={};po.forEach(function(o){o.items.forEach(function(it){var k=it.m+"|"+it.era;prod[k]=prod[k]||{m:it.m,era:it.era,q:0,t:0};prod[k].q+=it.qty;prod[k].t+=it.qty*it.price})});
 var top=Object.keys(prod).map(function(k){return prod[k]}).sort(function(a,b){return b.t-a.t}).slice(0,5),tmx=top.length?top[0].t:1;
 var topH=top.map(function(p,ix){return '<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><div class="mname">'+(ix+1)+'. '+esc(p.m)+' <span class="ss" style="font-weight:500">· '+esc(p.era)+'</span></div><div class="price">'+rp(p.t)+'</div></div><div class="bar"><i data-w="'+Math.round(p.t/tmx*100)+'"></i></div><div class="ss" style="margin-top:3px">'+p.q+' kartu terjual</div></div>'}).join("")||'<div class="empty" style="padding:22px">Belum ada penjualan di periode ini.</div>';
 var cnt=function(s){return pall.filter(function(o){return o.st===s}).length};
 return head("Laporan penjualan",fDate(r.from)+" – "+fDate(Date.now()))+
 '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px"><div style="flex:1;min-width:240px">'+seg("per",[["7","7 hari"],["30","30 hari"],["m","Bulan ini"]]).replace('margin-bottom:14px','margin-bottom:0')+'</div><button type="button" class="btn ghost sm" data-csv>Unduh CSV</button></div>'+
 '<div class="statgrid stag" style="margin-bottom:14px">'+stat("Omzet (lunas)",rp(omz))+stat("Order lunas",po.length)+stat("Kartu terjual",qty)+stat("Rata-rata / order",rp(po.length?Math.round(omz/po.length):0))+'</div>'+
 '<div class="pink-panel" style="margin-bottom:14px"><div class="ss">Laba admin · periode ini</div><div style="font-size:30px;font-weight:800;line-height:1.1;margin:3px 0 4px">'+rp(laba)+'</div><div class="ss">'+qty+' kartu terjual × '+rp(FEE)+' fee per photocard</div>'+
 '<div class="kv" style="margin-top:10px"><span>Laba hari ini</span><b>'+rp(labaToday)+'</b></div><div class="kv"><span>Rata-rata laba / hari</span><b>'+rp(Math.round(laba/r.days))+'</b></div><p class="fine" style="margin:8px 0 0">Laba cuma dihitung dari order yang sudah lunas.</p></div>'+
 chartPanel("Omzet per hari",buckets,r)+chartPanel("Laba per hari",lbuckets,r)+
 '<div class="split" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px"><div class="panel pad"><h2>Produk terlaris</h2>'+topH+'</div>'+
 '<div class="panel pad"><h2>Status pembayaran</h2><div class="kv"><span>Lunas</span><b>'+cnt("paid")+' order</b></div><div class="kv"><span>Nunggu verifikasi</span><b>'+cnt("verifying")+' order</b></div><div class="kv"><span>Ditolak</span><b>'+cnt("rejected")+' order</b></div><div class="kv total"><span>Total order masuk</span><span>'+pall.length+'</span></div><p class="fine" style="margin-bottom:0">Omzet hanya menghitung order yang sudah lunas.</p></div></div>';
};

/* ===== AKSI ===== */
function findO(id){return ORD.filter(function(o){return o.id===id})[0]}
function verify(id,ok){var o=findO(id);if(!o||o.st!=="verifying")return;o.st=ok?"paid":"rejected";o.vat=Date.now();saveO();closeSheet();softRender();toast(ok?"Order #"+id+" lunas — poin & gudang jalan":"Order #"+id+" ditolak")}
function openOrder(id){
 var o=findO(id);if(!o)return;
 var items=o.items.map(function(i){return '<div class="kv"><span>'+esc(i.m)+' · '+esc(i.era)+(i.qty>1?" ×"+i.qty:"")+'</span><b>'+rp(i.qty*i.price)+'</b></div>'}).join("");
 var act=o.st==="verifying"?'<button type="button" class="btn full" data-vfy="'+o.id+'" style="margin-bottom:8px">Verifikasi — tandai lunas</button><button type="button" class="btn ghost full" data-rjt="'+o.id+'" style="margin-bottom:8px">Tolak bukti</button>':"";
 openSheet('<div style="font-weight:800;font-size:19px;margin-bottom:6px">Order #'+o.id+'</div><div style="margin-bottom:10px">'+chipOf(o.st)+'</div>'+
  '<div class="kv"><span>Buyer</span><b>@'+esc(o.buyer)+'</b></div><div class="kv"><span>Waktu</span><b>'+fDate(o.at)+' · '+fTime(o.at)+'</b></div>'+
  (o.vat?'<div class="kv"><span>Diproses</span><b>'+fDate(o.vat)+' · '+fTime(o.vat)+'</b></div>':"")+
  '<div class="panel" style="box-shadow:none;background:var(--bg2);padding:4px 14px;margin:10px 0 12px">'+items+'<div class="kv total"><span>Total</span><span>'+rp(o.total)+'</span></div></div>'+
  '<div class="drop has" style="cursor:default"><div style="font-size:12px;font-weight:700">Bukti pembayaran</div><div class="ss">(contoh — foto bukti dari buyer tampil di sini)</div></div>'+act+
  '<button type="button" class="btn ghost full" data-sheet-close>Tutup</button>');
}
function selOk(u){var a=sellerApps().filter(function(x){return x.u===u})[0];if(!a)return;a.status="approved";a.decidedAt=Date.now();delete a.reason;saveSel(a);softRender();toast("@"+u+" di-ACC jadi seller")}
function selRev(u){var a=sellerApps().filter(function(x){return x.u===u})[0];if(!a)return;a.status="rejected";a.decidedAt=Date.now();a.reason="Akses seller dicabut admin.";saveSel(a);softRender();toast("Akses @"+u+" dicabut")}
function openReject(u){
 openSheet('<div style="font-weight:800;font-size:19px;margin-bottom:4px">Tolak @'+esc(u)+'</div><div class="ss" style="margin-bottom:12px">Alasannya bakal tampil ke calon seller waktu dia buka pengajuan lagi.</div>'+
  '<div class="field"><label class="l">Alasan</label><select class="f" id="rjWhy"><option>Link toko belum bisa diverifikasi.</option><option>Akun sosmed tidak sesuai dengan toko.</option><option>Data pengajuan kurang lengkap.</option><option>Lainnya</option></select></div>'+
  '<div class="field"><label class="l">Catatan tambahan (opsional)</label><input class="f" id="rjNote" placeholder="Mis. tolong sertakan link IG yang aktif" autocomplete="off"></div>'+
  '<button type="button" class="btn full" data-sdo="'+esc(u)+'" style="margin-bottom:8px">Tolak pengajuan</button><button type="button" class="btn ghost full" data-sheet-close>Batal</button>');
}
function selNo(u){
 var a=sellerApps().filter(function(x){return x.u===u})[0];if(!a)return;
 var why=$("rjWhy").value,note=($("rjNote").value||"").trim();
 a.status="rejected";a.decidedAt=Date.now();a.reason=why+(note?" "+note:"");saveSel(a);closeSheet();softRender();toast("Pengajuan @"+u+" ditolak");
}
function reqSet(id,st){var r=WTB.filter(function(x){return x.id===id})[0];if(!r)return;r.status=st;r.upd=Date.now();saveW();softRender();toast(st==="proses"?"Request diproses":st==="done"?"Request selesai":"Request ditolak")}
function csv(){
 var rows=[["Order","Tanggal","Jam","Buyer","Item","Total","Kartu","Laba"]];
 periodOrders().sort(function(a,b){return a.at-b.at}).forEach(function(o){rows.push([o.id,fDate(o.at),fTime(o.at),o.buyer,o.items.map(function(i){return i.m+" "+i.era+" x"+i.qty}).join("; "),o.total,cardsOf(o),labaOf(o)])});
 var txt=rows.map(function(r){return r.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"'}).join(",")}).join("\n");
 var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+txt],{type:"text/csv;charset=utf-8"}));a.download="laporan-penjualan-lilpocas.csv";document.body.appendChild(a);a.click();
 setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);toast("CSV diunduh");
}

/* ===== EVENT ===== */
document.addEventListener("click",function(e){
 var t=e.target,el;
 if(t.id==="sheet"||t.closest("[data-sheet-close]")){closeSheet();return}
 if(t.closest("[data-demologin]")){lsSet("pc_admin_demo","1");cur="dash";render();return}
 if(t.closest("[data-logout]")){lsDel("pc_admin_demo");window.location.href="/";return}
 if(t.closest("[data-reset]")){resetDemo();softRender();toast("Data demo direset");return}
 if(t.closest("[data-csv]")){csv();return}
 if((el=t.closest("[data-seg]"))){var p=el.getAttribute("data-seg").split(":");SS[p[0]]=p[1];softRender();return}
 if((el=t.closest("[data-more]"))){var k=el.getAttribute("data-more");SS[k+"N"]+=k==="feed"?12:20;softRender();return}
 if((el=t.closest("[data-vfy]"))){verify(el.getAttribute("data-vfy"),true);return}
 if((el=t.closest("[data-rjt]"))){verify(el.getAttribute("data-rjt"),false);return}
 if((el=t.closest("[data-ord]"))){openOrder(el.getAttribute("data-ord"));return}
 if((el=t.closest("[data-sok]"))){selOk(el.getAttribute("data-sok"));return}
 if((el=t.closest("[data-sno]"))){openReject(el.getAttribute("data-sno"));return}
 if((el=t.closest("[data-sdo]"))){selNo(el.getAttribute("data-sdo"));return}
 if((el=t.closest("[data-srev]"))){selRev(el.getAttribute("data-srev"));return}
 if((el=t.closest("[data-rq]"))){var q=el.getAttribute("data-rq").split(":");reqSet(q[0],q[1]);return}
 if((el=t.closest("[data-go]"))){go(el.getAttribute("data-go"));return}
});

/* ===== BOOT ===== */
seed();load();render();