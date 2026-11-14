"use strict";
/* LIL POCAS — UI GUDANG (DEMO)
   Tab: Beranda · Masuk (paket dari seller) · Stok · Kirim (paket ke buyer).
   Alur: seller input resi -> paket "Otw" -> gudang terima & cek kondisi -> masuk rak (tayang di katalog)
         buyer checkout dari gudang -> "Perlu packing" -> "Siap kirim" -> input resi kurir -> "Terkirim".
   Mock: data contoh disimpan di localStorage browser (key pc_wh_*), sama polanya dengan admin.js.
   Production: ganti semua jget/jset jadi panggilan API + route /warehouse dilindungi middleware role gudang/admin. */
var $=function(id){return document.getElementById(id)};
var MEM={};
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return (k in MEM)?MEM[k]:null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){MEM[k]=v}}
function lsDel(k){try{localStorage.removeItem(k)}catch(e){delete MEM[k]}}
function jget(k,d){try{var v=JSON.parse(lsGet(k)||"null");return v==null?d:v}catch(e){return d}}
function jset(k,v){lsSet(k,JSON.stringify(v))}
var esc=function(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")};

/* ===== WAKTU ===== */
var DAY=864e5,H=36e5,MON=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
function pad(n){return (n<10?"0":"")+n}
function fTime(t){var d=new Date(t);return pad(d.getHours())+":"+pad(d.getMinutes())}
function fDate(t){var d=new Date(t);return d.getDate()+" "+MON[d.getMonth()]+" "+d.getFullYear()}
function ago(t){var m=Math.max(0,Math.round((Date.now()-t)/6e4));if(m<1)return "baru saja";if(m<60)return m+" menit lalu";var h=Math.round(m/60);if(h<24)return h+" jam lalu";return Math.round(h/24)+" hari lalu"}

/* ===== ICON ===== */
var ic=function(p){return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'};
var I={
 home:ic('<path d="M4 11l8-7 8 7"/><path d="M6 10v9h12v-9"/>'),
 box:ic('<path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z"/><path d="M3.5 7.5 12 11.5l8.5-4M12 11.5v9"/>'),
 shelf:ic('<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>'),
 truck:ic('<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>'),
 store:ic('<path d="M4.5 9.5 6 5h12l1.5 4.5"/><path d="M4.5 9.5v10h15v-10"/><path d="M4.5 9.5h15"/><path d="M10 19.5v-5h4v5"/>'),
 out:ic('<path d="M10 4H5v16h5"/><path d="M15 8l4 4-4 4M19 12H9"/>')
};

/* ===== DATA ===== */
var RACKS=["A-01","A-02","A-03","A-04","B-01","B-02","B-03","B-04"];
var COURIER=["J&T","JNE","SiCepat","Pos Indonesia"];
var CHECKS=["Kartu sesuai nama dan era di pengajuan","Kondisi sesuai deskripsi seller","Sudah di-sleeve + toploader","Kode paket cocok dengan label"];
var WHY=["Kondisi tidak sesuai deskripsi.","Kartu tidak sesuai pengajuan.","Kartu terindikasi palsu / bukan official.","Paket rusak atau isi tidak lengkap."];
var HOLD_MAX=30;

function seed(){
 if(lsGet("pc_wh_seeded")==="1")return;
 var now=Date.now();
 jset("pc_wh_in",[
  {id:"KSN-4F7K2",seller:"rin_enha",name:"PC Ni-ki Orange Blood JP",member:"Ni-ki",era:"Orange Blood",ver:"JP Ver.",resi:"JX0031192445",at:now-26*H,status:"otw"},
  {id:"KSN-9HM3X",seller:"mika_pcs",name:"PC Heeseung Weverse POB",member:"Heeseung",era:"Romance: Untold",ver:"Weverse POB",resi:"JX0034410982",at:now-5*H,status:"otw"},
  {id:"KSN-2TQ8P",seller:"dewi_k",name:"PC Jay Dark Blood Lucky Draw",member:"Jay",era:"Dark Blood",ver:"Lucky Draw",resi:"JX0033871204",at:now-2*DAY,status:"otw"},
  {id:"KSN-7WC5N",seller:"sari_engene",name:"PC Sunoo Weverse Gift",member:"Sunoo",era:"Memorabilia",ver:"Weverse Gift",resi:"JX002987110",at:now-4*DAY,status:"stored",rack:"A-02",recv:now-3*DAY},
  {id:"KSN-5BR9D",seller:"raka99",name:"PC Jungwon Manifesto Fansign",member:"Jungwon",era:"Manifesto",ver:"Fansign",resi:"JX0029012233",at:now-6*DAY,status:"stored",rack:"B-01",recv:now-5*DAY},
  {id:"KSN-8KX3J",seller:"mika_pcs",name:"PC Jake Border: Day One Makestar",member:"Jake",era:"Border: Day One",ver:"Makestar POB",resi:"JX0028771560",at:now-9*DAY,status:"stored",rack:"A-04",recv:now-8*DAY},
  {id:"KSN-3NP6V",seller:"dewi_k",name:"PC Sunghoon Sweet Venom POB",member:"Sunghoon",era:"Sweet Venom",ver:"Weverse POB",resi:"JX0030019987",at:now-5*DAY,status:"rejected",recv:now-4*DAY,reason:"Kondisi tidak sesuai deskripsi."}
 ]);
 jset("pc_wh_out",[
  {id:"SHP-1042",buyer:"nana_j",claim:"NAN-K7R2M",items:[{m:"Jungwon",era:"Dark Blood",qty:1},{m:"Sunoo",era:"Orange Blood",qty:2}],city:"Bandung",addr:"Jl. Setiabudi No. 14, Bandung 40141",at:now-3*H,status:"pack"},
  {id:"SHP-1041",buyer:"lia_ot7",claim:"LIA-2M6CB",items:[{m:"OT7",era:"Fate",qty:1}],city:"Medan",addr:"Jl. Gatot Subroto No. 88, Medan 20112",at:now-9*H,status:"pack"},
  {id:"SHP-1039",buyer:"budi_s",claim:"BUD-6Q4ZT",items:[{m:"Ni-ki",era:"Memorabilia",qty:1},{m:"Jake",era:"Border: Day One",qty:1},{m:"Jay",era:"Dark Blood",qty:1}],city:"Surabaya",addr:"Jl. Darmo Permai III No. 7, Surabaya 60189",at:now-1*DAY,status:"packed",packedAt:now-20*H},
  {id:"SHP-1036",buyer:"raka99",claim:"RAK-9T3HE",items:[{m:"Heeseung",era:"Romance: Untold",qty:2}],city:"Jakarta",addr:"Jl. Kemang Raya No. 31, Jakarta 12730",at:now-3*DAY,status:"shipped",packedAt:now-3*DAY+2*H,shippedAt:now-2*DAY,courier:"J&T",resi:"JX0045517203"},
  {id:"SHP-1034",buyer:"dewi_k",claim:"DEW-4V8NK",items:[{m:"Sunghoon",era:"Sweet Venom",qty:1}],city:"Yogyakarta",addr:"Jl. Kaliurang Km 5 No. 22, Sleman 55281",at:now-5*DAY,status:"shipped",packedAt:now-5*DAY+3*H,shippedAt:now-4*DAY,courier:"JNE",resi:"0112203300981"}
 ]);
 jset("pc_wh_hold",[
  {buyer:"mika_pcs",claim:"MIK-3D9XA",n:3,since:now-27*DAY},
  {buyer:"rin_enha",claim:"RIN-5P7TV",n:2,since:now-25*DAY},
  {buyer:"sari_engene",claim:"SAR-8K2WQ",n:1,since:now-12*DAY},
  {buyer:"lia_ot7",claim:"LIA-2M6CB",n:4,since:now-4*DAY}
 ]);
 jset("pc_wh_log",[]);
 lsSet("pc_wh_seeded","1");
}
function resetDemo(){["pc_wh_in","pc_wh_out","pc_wh_hold","pc_wh_log","pc_wh_seeded"].forEach(lsDel);seed();load()}

var IN=[],OUT=[],HOLD=[],LOG=[];
function load(){IN=jget("pc_wh_in",[]);OUT=jget("pc_wh_out",[]);HOLD=jget("pc_wh_hold",[]);LOG=jget("pc_wh_log",[])}
function saveI(){jset("pc_wh_in",IN)}
function saveO(){jset("pc_wh_out",OUT)}
function log(x){LOG.unshift({t:Date.now(),x:x});LOG=LOG.slice(0,60);jset("pc_wh_log",LOG)}
function findI(id){return IN.filter(function(p){return p.id===id})[0]}
function findO(id){return OUT.filter(function(o){return o.id===id})[0]}
var nOtw=function(){return IN.filter(function(p){return p.status==="otw"}).length};
var nPack=function(){return OUT.filter(function(o){return o.status==="pack"}).length};
var nReady=function(){return OUT.filter(function(o){return o.status==="packed"}).length};
function daysLeft(h){return HOLD_MAX-Math.floor((Date.now()-h.since)/DAY)}
function nCards(o){return o.items.reduce(function(a,i){return a+i.qty},0)}
function itemsText(o){var a=o.items.map(function(i){return esc(i.m)+" · "+esc(i.era)+(i.qty>1?" ×"+i.qty:"")});return a.slice(0,2).join(", ")+(a.length>2?" +"+(a.length-2)+" lagi":"")}

/* ===== AKSES (DEMO) =====
   Production: /warehouse dijaga middleware di server (role gudang / admin). Tombol demo di bawah dihapus. */
function isStaff(){
 var s=null;try{s=JSON.parse(lsGet("pc_session")||"null")}catch(e){}
 return (s&&[2,3].indexOf(Number(s.role_id))>=0)||lsGet("pc_wh_demo")==="1";
}

/* ===== STATE UI ===== */
var cur="dash",hdr=$("hdr"),app=$("app"),tabbar=$("tabbar");
var SS={inb:"otw",stk:"seller",out:"pack",q:""},_sy=0;
function toast(m){var t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(window._t);window._t=setTimeout(function(){t.classList.remove("show")},2200)}
function openSheet(h){$("sheetBox").innerHTML='<div class="grab"></div>'+h;$("sheet").classList.add("on")}
function closeSheet(){$("sheet").classList.remove("on")}
function render(){
 if(!isStaff())cur="lock";else if(cur==="lock")cur="dash";
 header();
 app.innerHTML='<main class="page-in" style="max-width:1104px;margin:0 auto;padding:22px clamp(18px,4.5vw,48px) 50px">'+V[cur]()+"</main>";
}
function softRender(){_sy=window.scrollY||document.documentElement.scrollTop||0;render();window.scrollTo(0,_sy)}
function go(v){cur=v;SS.q="";render();window.scrollTo(0,0)}

var TABS=[["dash","Beranda",I.home],["inb","Masuk",I.box],["stk","Stok",I.shelf],["out","Kirim",I.truck]];
function badgeOf(k){return k==="inb"?nOtw():k==="out"?nPack():0}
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
 hdr.innerHTML='<header><div class="hd"><div class="logo" data-go="dash"><span>LIL</span><b>POCAS</b></div><span class="tag">GUDANG · DEMO</span><div class="navpills">'+pills+'</div><div class="icons"><a class="ibtn" href="/" title="Ke toko">'+I.store+'</a><button type="button" class="ibtn" data-logout title="Keluar">'+I.out+'</button></div></div></header>';
 tabbar.innerHTML=tabs;
}

/* ===== HELPER VIEW ===== */
function stat(k,v){return '<div class="stat"><div class="sk">'+k+'</div><div class="sv">'+v+'</div></div>'}
function seg(key,opts){return '<div class="seg" style="margin-bottom:14px">'+opts.map(function(o){return '<button type="button" class="'+(SS[key]===o[0]?"on":"")+'" data-seg="'+key+':'+o[0]+'">'+o[1]+'</button>'}).join("")+'</div>'}
function head(t,c){return '<div class="pagehead"><h1>'+t+'</h1><span class="c">'+(c||"")+'</span></div>'}
function chip(t,k){return '<span class="chip '+(k||"")+'">'+t+'</span>'}
function searchBox(ph){return '<div class="field" style="margin-bottom:12px"><input class="f" id="whQ" type="search" autocomplete="off" placeholder="'+ph+'" value="'+esc(SS.q)+'"></div>'}
function hit(txt){var q=SS.q.trim().toLowerCase();return !q||String(txt).toLowerCase().indexOf(q)>=0}
function emptyBox(t){return '<div class="panel"><div class="empty">'+t+'</div></div>'}
function opts(a,sel){return a.map(function(x){return '<option'+(x===sel?' selected="selected"':"")+'>'+esc(x)+'</option>'}).join("")}

/* ===== VIEWS ===== */
var V={};

V.lock=function(){
 return '<div class="auth" style="max-width:520px;grid-template-columns:1fr"><div class="form" style="border:.5px solid var(--line);border-radius:var(--r);text-align:center">'+
 '<div style="font-size:40px;font-weight:800;color:var(--pink2);line-height:1.02;margin-bottom:10px">LIL<br>POCAS</div>'+
 '<h1 style="margin-bottom:6px">Area gudang</h1><p class="center" style="margin-top:0">Halaman ini khusus tim gudang LIL POCAS.</p>'+
 '<a class="btn full" href="/" style="margin-top:14px">Kembali ke toko</a>'+
 '<button type="button" class="btn ghost sm full" data-demologin style="margin-top:10px">[Demo] Masuk sebagai tim gudang</button>'+
 '</div></div>';
};

V.dash=function(){
 var nv=nOtw(),np=nPack(),nr=nReady(),stored=IN.filter(function(p){return p.status==="stored"}).length;
 var soon=HOLD.filter(function(h){return daysLeft(h)<=7}).length;
 function todo(go,t,s,n){return '<div class="srow" data-go="'+go+'" style="cursor:pointer;align-items:center"><div class="grow"><div class="mname">'+t+'</div><div class="ss">'+s+'</div></div><span class="chip ink">'+n+'</span></div>'}
 var todos=(nv?todo("inb","Paket seller menuju gudang","Cocokkan resi dan kode paket saat datang, lalu cek kondisinya",nv):"")+
  (np?todo("out","Pesanan perlu dipacking","Siapkan kartu sesuai daftar, lalu tandai sudah dipacking",np):"")+
  (nr?todo("out","Paket siap kirim","Input resi kurir biar buyer bisa lacak",nr):"")+
  (soon?todo("stk","Titipan buyer hampir 30 hari","Hubungi buyer sebelum batas penyimpanan",soon):"");
 var feed=LOG.slice(0,10).map(function(e){return '<div class="step"><span class="sdot on"></span><div style="flex:1"><div class="st">'+esc(e.x)+'</div><div class="ss">'+fTime(e.t)+' · '+ago(e.t)+'</div></div></div>'}).join("");
 return head("Halo, Tim Gudang","ringkasan hari ini")+
 '<div class="statgrid stag" style="margin-bottom:14px">'+stat("Paket otw ke gudang",nv)+stat("Perlu dipacking",np)+stat("Siap kirim",nr)+stat("Kartu di stok",stored)+'</div>'+
 '<h2>Perlu ditindak</h2>'+(todos||'<div class="panel"><div class="empty" style="padding:26px 20px">Semua sudah beres.</div></div>')+
 '<h2 style="margin:22px 0 10px">Aktivitas gudang</h2>'+
 (feed?'<div class="panel" style="padding:16px 18px"><div class="steps">'+feed+'</div></div>':emptyBox("Belum ada aktivitas. Terima paket atau kirim pesanan, dan riwayatnya muncul di sini."))+
 '<div class="pink-panel" style="margin-top:22px"><div class="ss" style="margin-bottom:10px"><b>Mode demo.</b> Data paket di sini contoh (disimpan di browser). Production: terhubung ke data seller, buyer, dan stok katalog.</div><div class="rowbtns"><button type="button" class="btn ghost sm" data-reset>Reset data demo</button><button type="button" class="btn ghost sm" data-logout>Keluar</button></div></div>';
};

/* --- Masuk: paket dari seller --- */
function listInb(){
 var rows=IN.filter(function(p){return p.status===SS.inb&&hit([p.id,p.resi,p.seller,p.name,p.member,p.era].join(" "))})
  .sort(function(a,b){return (b.recv||b.at)-(a.recv||a.at)}).map(function(p){
  var info=p.status==="stored"?"Rak "+esc(p.rack)+" · diterima "+ago(p.recv):p.status==="rejected"?esc(p.reason):"Resi "+esc(p.resi)+" · dikirim "+ago(p.at);
  var c=p.status==="stored"?chip("Di stok","ok"):p.status==="rejected"?chip("Ditolak",""):chip("Otw","pink");
  var act=p.status==="otw"?'<div class="rowbtns" style="margin-top:9px"><button type="button" class="btn sm" data-qc="'+esc(p.id)+'">Terima &amp; cek</button></div>':"";
  return '<div class="srow"><div class="ith">KSN</div><div class="grow"><div class="mname">'+esc(p.name)+'</div><div class="ss">'+esc(p.member)+' · '+esc(p.era)+' · '+esc(p.ver)+'</div><div class="mono" style="margin-top:3px">'+esc(p.id)+' · @'+esc(p.seller)+'</div><div class="ss" style="margin-top:3px">'+info+'</div>'+act+'</div><div class="rcol">'+c+'</div></div>';
 }).join("");
 return rows||emptyBox("Tidak ada paket di filter ini.");
}
V.inb=function(){
 var n=function(s){return IN.filter(function(p){return p.status===s}).length};
 return head("Paket masuk",n("otw")+" otw")+
 seg("inb",[["otw","Otw ("+n("otw")+")"],["stored","Di stok ("+n("stored")+")"],["rejected","Ditolak ("+n("rejected")+")"]])+
 searchBox("Cari kode paket, resi, atau username seller")+'<div id="whList">'+listInb()+'</div>';
};

/* --- Stok --- */
function listStk(){
 if(SS.stk==="buyer"){
  var hs=HOLD.filter(function(h){return hit(h.buyer+" "+h.claim)}).sort(function(a,b){return daysLeft(a)-daysLeft(b)});
  return hs.map(function(h){
   var d=daysLeft(h),c=d<=0?chip("Lewat batas","pink"):d<=7?chip(d+" hari lagi","pink"):chip(d+" hari lagi","");
   return '<div class="srow" style="align-items:center"><div class="coin" style="width:40px;height:40px;font-size:13px">'+esc(h.buyer.slice(0,2).toUpperCase())+'</div><div class="grow"><div class="mname">@'+esc(h.buyer)+'</div><div class="ss">'+h.n+' barang · sejak '+fDate(h.since)+'</div><div class="mono" style="margin-top:3px">'+esc(h.claim)+'</div></div><div class="rcol">'+c+'</div></div>';
  }).join("")||emptyBox("Tidak ada titipan buyer di sini.");
 }
 var st=IN.filter(function(p){return p.status==="stored"&&hit([p.id,p.seller,p.name,p.member,p.era,p.rack].join(" "))}).sort(function(a,b){return String(a.rack).localeCompare(String(b.rack))});
 return st.map(function(p){
  return '<div class="srow"><div class="ith">KSN</div><div class="grow"><div class="mname">'+esc(p.name)+'</div><div class="ss">'+esc(p.member)+' · '+esc(p.era)+' · '+esc(p.ver)+'</div><div class="mono" style="margin-top:3px">'+esc(p.id)+' · @'+esc(p.seller)+' · masuk '+fDate(p.recv)+'</div></div><div class="rcol">'+chip("Rak "+esc(p.rack),"ink")+'</div></div>';
 }).join("")||emptyBox("Belum ada kartu di stok.");
}
V.stk=function(){
 var ns=IN.filter(function(p){return p.status==="stored"}).length;
 return head("Stok gudang",ns+" kartu seller · "+HOLD.length+" titipan buyer")+
 seg("stk",[["seller","Kartu seller"],["buyer","Titipan buyer"]])+
 (SS.stk==="buyer"?'<p class="fine" style="margin-top:0">Buyer boleh menitip maksimal '+HOLD_MAX+' hari. Yang mendekati batas ada di paling atas.</p>':"")+
 searchBox(SS.stk==="buyer"?"Cari username atau kode klaim":"Cari kode paket, rak, atau nama kartu")+'<div id="whList">'+listStk()+'</div>';
};

/* --- Kirim: paket ke buyer --- */
function listOut(){
 var rows=OUT.filter(function(o){return o.status===SS.out&&hit([o.id,o.buyer,o.claim,o.resi||"",o.city].join(" "))})
  .sort(function(a,b){return (b.shippedAt||b.at)-(a.shippedAt||a.at)}).map(function(o){
  var c=o.status==="pack"?chip("Packing","pink"):o.status==="packed"?chip("Siap kirim","ink"):chip("Terkirim","ok");
  var info=o.status==="shipped"?esc(o.courier)+" · "+esc(o.resi):nCards(o)+" kartu · "+esc(o.city);
  return '<div class="srow" data-pk="'+esc(o.id)+'" style="cursor:pointer"><div class="ith">PKT</div><div class="grow"><div class="mname">#'+esc(o.id)+' · @'+esc(o.buyer)+'</div><div class="ss">'+itemsText(o)+'</div><div class="ss" style="margin-top:3px">'+info+'</div><div class="mono" style="margin-top:3px">'+esc(o.claim)+' · '+ago(o.shippedAt||o.at)+'</div></div><div class="rcol">'+c+'</div></div>';
 }).join("");
 return rows||emptyBox("Tidak ada paket di filter ini.");
}
V.out=function(){
 var n=function(s){return OUT.filter(function(o){return o.status===s}).length};
 return head("Kirim ke buyer",nPack()+" perlu packing")+
 seg("out",[["pack","Perlu packing ("+n("pack")+")"],["packed","Siap kirim ("+n("packed")+")"],["shipped","Terkirim ("+n("shipped")+")"]])+
 searchBox("Cari nomor paket, username, kode klaim, atau resi")+'<div id="whList">'+listOut()+'</div>';
};
var LISTS={inb:listInb,stk:listStk,out:listOut};

/* ===== SHEET ===== */
function openQC(id){
 var p=findI(id);if(!p)return;
 var chk=CHECKS.map(function(c){return '<div class="opt" data-chk style="text-align:left"><span class="box"></span><span>'+esc(c)+'</span></div>'}).join("");
 openSheet('<div style="font-weight:800;font-size:19px;margin-bottom:4px">Terima &amp; cek paket</div>'+
  '<div class="ss" style="margin-bottom:10px">'+esc(p.name)+'</div>'+
  '<div class="panel" style="box-shadow:none;background:var(--bg2);padding:4px 14px;margin-bottom:12px">'+
  '<div class="kv"><span>Kode paket</span><b class="mono" style="font-size:12px">'+esc(p.id)+'</b></div>'+
  '<div class="kv"><span>Seller</span><b>@'+esc(p.seller)+'</b></div>'+
  '<div class="kv"><span>No. resi</span><b>'+esc(p.resi)+'</b></div>'+
  '<div class="kv"><span>Kartu</span><b>'+esc(p.member)+' · '+esc(p.era)+'</b></div></div>'+
  '<div style="margin-bottom:10px">'+chk+'</div>'+
  '<div class="field"><label class="l">Simpan di rak</label><select class="f" id="qcRack">'+opts(RACKS)+'</select></div>'+
  '<button type="button" class="btn full" data-qcok="'+esc(p.id)+'" style="margin-bottom:8px">Lolos cek — masuk stok</button>'+
  '<div class="field" style="margin-top:6px"><label class="l">Kalau gagal cek, alasannya</label><select class="f" id="qcWhy">'+opts(WHY)+'</select></div>'+
  '<button type="button" class="btn ghost full" data-qcno="'+esc(p.id)+'" style="margin-bottom:8px">Gagal cek — retur ke seller</button>'+
  '<button type="button" class="btn ghost full" data-sheet-close>Tutup</button>');
}
function openOut(id){
 var o=findO(id);if(!o)return;
 var items=o.items.map(function(i){return '<div class="kv"><span>'+esc(i.m)+' · '+esc(i.era)+'</span><b>×'+i.qty+'</b></div>'}).join("");
 var act="";
 if(o.status==="pack")act='<button type="button" class="btn full" data-packed="'+esc(o.id)+'" style="margin-bottom:8px">Sudah dipacking</button>';
 else if(o.status==="packed")act='<div class="field"><label class="l">Kurir</label><select class="f" id="shCour">'+opts(COURIER)+'</select></div>'+
  '<div class="field"><label class="l">No. resi *</label><input class="f" id="shResi" placeholder="mis. JX0045517203" autocomplete="off"></div>'+
  '<button type="button" class="btn full" data-shipped="'+esc(o.id)+'" style="margin-bottom:8px">Tandai dikirim</button>';
 var c=o.status==="pack"?chip("Packing","pink"):o.status==="packed"?chip("Siap kirim","ink"):chip("Terkirim","ok");
 openSheet('<div style="font-weight:800;font-size:19px;margin-bottom:6px">Paket #'+esc(o.id)+'</div><div style="margin-bottom:10px">'+c+'</div>'+
  '<div class="kv"><span>Buyer</span><b>@'+esc(o.buyer)+'</b></div><div class="kv"><span>Kode klaim</span><b class="mono" style="font-size:12px">'+esc(o.claim)+'</b></div>'+
  '<div class="kv"><span>Alamat</span><b>'+esc(o.addr)+'</b></div>'+
  (o.status==="shipped"?'<div class="kv"><span>Kurir</span><b>'+esc(o.courier)+'</b></div><div class="kv"><span>No. resi</span><b>'+esc(o.resi)+'</b></div><div class="kv"><span>Dikirim</span><b>'+fDate(o.shippedAt)+' · '+fTime(o.shippedAt)+'</b></div>':"")+
  '<div class="panel" style="box-shadow:none;background:var(--bg2);padding:4px 14px;margin:10px 0 12px"><div class="ss" style="padding-top:8px">Daftar packing</div>'+items+'<div class="kv total"><span>Total kartu</span><span>'+nCards(o)+'</span></div></div>'+act+
  '<button type="button" class="btn ghost full" data-sheet-close>Tutup</button>');
}

/* ===== AKSI ===== */
function qcOk(id){
 var p=findI(id);if(!p||p.status!=="otw")return;
 if(document.querySelectorAll("#sheetBox [data-chk].on").length<CHECKS.length){toast("Centang semua poin cek dulu");return}
 p.status="stored";p.rack=$("qcRack").value;p.recv=Date.now();saveI();
 log("Paket "+p.id+" lolos cek — masuk rak "+p.rack);closeSheet();softRender();toast("Paket "+p.id+" masuk rak "+p.rack);
}
function qcNo(id){
 var p=findI(id);if(!p||p.status!=="otw")return;
 p.status="rejected";p.reason=$("qcWhy").value;p.recv=Date.now();saveI();
 log("Paket "+p.id+" gagal cek — retur ke @"+p.seller);closeSheet();softRender();toast("Paket "+p.id+" diretur ke seller");
}
function doPacked(id){
 var o=findO(id);if(!o||o.status!=="pack")return;
 o.status="packed";o.packedAt=Date.now();saveO();
 log("Pesanan "+o.id+" selesai dipacking");closeSheet();softRender();toast("Pesanan "+o.id+" siap kirim");
}
function doShipped(id){
 var o=findO(id);if(!o||o.status!=="packed")return;
 var r=($("shResi").value||"").trim();
 if(r.length<5){$("shResi").classList.add("err");toast("Resi kayaknya belum lengkap");return}
 o.status="shipped";o.courier=$("shCour").value;o.resi=r;o.shippedAt=Date.now();saveO();
 log("Pesanan "+o.id+" dikirim via "+o.courier+" ("+r+")");closeSheet();softRender();toast("Pesanan "+o.id+" dikirim");
}

/* ===== EVENT ===== */
document.addEventListener("click",function(e){
 var t=e.target,el;
 if(t.id==="sheet"||t.closest("[data-sheet-close]")){closeSheet();return}
 if(t.closest("[data-demologin]")){lsSet("pc_wh_demo","1");cur="dash";render();return}
 if(t.closest("[data-logout]")){lsDel("pc_wh_demo");window.location.href="/";return}
 if(t.closest("[data-reset]")){resetDemo();softRender();toast("Data demo direset");return}
 if((el=t.closest("[data-seg]"))){var p=el.getAttribute("data-seg").split(":");SS[p[0]]=p[1];SS.q="";softRender();return}
 if((el=t.closest("[data-chk]"))){el.classList.toggle("on");return}
 if((el=t.closest("[data-qc]"))){openQC(el.getAttribute("data-qc"));return}
 if((el=t.closest("[data-qcok]"))){qcOk(el.getAttribute("data-qcok"));return}
 if((el=t.closest("[data-qcno]"))){qcNo(el.getAttribute("data-qcno"));return}
 if((el=t.closest("[data-pk]"))){openOut(el.getAttribute("data-pk"));return}
 if((el=t.closest("[data-packed]"))){doPacked(el.getAttribute("data-packed"));return}
 if((el=t.closest("[data-shipped]"))){doShipped(el.getAttribute("data-shipped"));return}
 if((el=t.closest("[data-go]"))){go(el.getAttribute("data-go"));return}
});
/* pencarian: ganti isi daftar saja, biar kolom ketik nggak kehilangan fokus */
document.addEventListener("input",function(e){
 if(e.target.id!=="whQ")return;
 SS.q=e.target.value;
 var L=$("whList");if(L&&LISTS[cur])L.innerHTML=LISTS[cur]();
});

/* ===== BOOT ===== */
seed();load();render();