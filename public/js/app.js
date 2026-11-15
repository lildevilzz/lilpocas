"use strict";
var $=function(id){return document.getElementById(id)};
var WA="https://wa.me/6285101404626";
var CART_MAX=100;

var MEM={};
function _st(k){return (k==="pc_session"||k==="pc_admin_demo"||k==="pc_wh_demo")?sessionStorage:localStorage}
function lsGet(k){try{return _st(k).getItem(k)}catch(e){return (k in MEM)?MEM[k]:null}}
function lsSet(k,v){try{_st(k).setItem(k,v)}catch(e){MEM[k]=v}}
function lsDel(k){try{_st(k).removeItem(k)}catch(e){delete MEM[k]}}
function escHtml(v){return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}
var SEARCH_TERM="";
var catalogLoading=true;
var catalogError=false;

var I={
 search:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>',
 cart:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>',
 heart:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9z"/></svg>',
 heartF:'<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9z"/></svg>',
 user:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.8 20a7.4 7.4 0 0 1 14.4 0"/></svg>',
 box:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z"/><path d="M3.5 7.5 12 11.5l8.5-4M12 11.5v9"/></svg>',
 filter:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M7 12h10M10 17h4"/></svg>',
 grid:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/></svg>',
 gift:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M4 10h16M12 10v10M12 10c0 0-4.5.2-4.5-2.7C7.5 5.6 9 5 10 5.6c1.3.7 2 4.4 2 4.4zm0 0c0 0 4.5.2 4.5-2.7C16.5 5.6 15 5 14 5.6c-1.3.7-2 4.4-2 4.4z"/></svg>',
 shield:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.4-3 8.4-7 10-4-1.6-7-5.6-7-10V6z"/><path d="m9 12 2 2 4-4"/></svg>',
 wa:'<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.5 14.1c-.2.7-1.3 1.3-1.9 1.4-.5.1-1.1.2-3.5-.7-2.9-1.2-4.8-4.1-4.9-4.3-.2-.2-1.2-1.6-1.2-3s.7-2.1 1-2.4c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .7.5s.9 2.1.9 2.3c.1.2.1.4 0 .6-.3.7-.7 1-.5 1.4.7 1.2 1.6 2 2.8 2.6.3.2.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.2 1c.3.2.5.3.6.4 0 .2 0 .7-.2 1.4z"/></svg>',
 store:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 9.5 6 5h12l1.5 4.5"/><path d="M4.5 9.5v10h15v-10"/><path d="M4.5 9.5h15"/><path d="M10 19.5v-5h4v5"/></svg>',
 backIco:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>'
};

var CARDS=[]; /* diisi dari /api/products */
var CL={sealed:"Sealed",mint:"Mint",near_mint:"Near Mint",very_good:"Very Good",good:"Good"};
var REWARDS=[
 {id:1,name:"Set Stiker ENHYPEN",sub:"7 member unofficial",code:"ST",cost:100,stock:12},
 {id:2,name:"Gantungan Kunci Akrilik",sub:"unofficial karakter pilihan",code:"GK",cost:100,stock:5},
 {id:3,name:"Mystery Freebie Pack",sub:"3 item kejutan unofficial",code:"MS",cost:150,stock:8},
 {id:4,name:"Binder Photocard A5",sub:"20 pocket LIL POCAS",code:"BD",cost:250,stock:3}
];
var BANNERS=[
 {t:"Restock jumat ini",s:"Photocard Romance: Untold masuk lagi, siapin saldo"},
 {t:"Freebies baru",s:"Binder A5 bisa ditukar 250 poin mulai sekarang"},
 {t:"Gabung kirim, hemat ongkir",s:"Tumpuk beberapa kartu di gudang, checkout sekalian"}
];
var code=function(c){return "ENH-"+c.ec+"-"+(c.type==="official"?"OFF":"UNF")+"-"+(c.m==="OT7"?"OT7":c.m.slice(0,3).toUpperCase())+"-"+String(c.id).padStart(2,"0")};
var rp=function(n){return "Rp"+Number(n||0).toLocaleString("id-ID")};
var rnd5=function(){var s="ABCDEFGHJKMNPQRSTUVWXYZ23456789",r="",i;for(i=0;i<5;i++)r+=s[Math.floor(Math.random()*s.length)];return r};

function loadUsers(){var u=null;try{u=JSON.parse(lsGet("pc_users")||"null")}catch(e){u=null}return Array.isArray(u)?u:[]}
function saveUsers(l){lsSet("pc_users",JSON.stringify(l))}
function session(){try{return JSON.parse(lsGet("pc_session")||"null")}catch(e){return null}}
function setSession(user){
 if(user){lsSet("pc_session",JSON.stringify({user_id:user.user_id||null,username:user.username,full_name:user.full_name||"",city:user.city||"",role_id:user.role_id||null}))}
 else{lsDel("pc_session")}
}
var isLoggedIn=false,USER="",CLAIM="";
function applySession(){var s=session();isLoggedIn=!!(s&&s.username);USER=isLoggedIn?s.username:"";CLAIM=USER?USER.slice(0,3).toUpperCase()+"-"+rnd5():""}
applySession();

var holds=[],ships=[],cart=[],wish=new Map(),ledger=[];
function userKey(u){return "pc_data_"+(u&&u.user_id?"id"+u.user_id:u.username)}
function resetUserState(){holds=[];ships=[];cart=[];wish=new Map();ledger=[]}
function loadUserData(){
 resetUserState();
 var u=session();if(!u||!u.username)return;
 var d=null;try{d=JSON.parse(lsGet(userKey(u))||"null")}catch(e){d=null}
 if(d&&typeof d==="object"){
  holds=Array.isArray(d.holds)?d.holds:[];ships=Array.isArray(d.ships)?d.ships:[];cart=Array.isArray(d.cart)?d.cart:[];
  wish=new Map(Array.isArray(d.wish)?d.wish:[]);ledger=Array.isArray(d.ledger)?d.ledger:[];
 }else{saveUserData()}
}
function saveUserData(){var u=session();if(!u||!u.username)return;lsSet(userKey(u),JSON.stringify({holds:holds,ships:ships,cart:cart,wish:Array.from(wish.entries()),ledger:ledger}))}
loadUserData();

var ORDER=2091,pay={status:"pending",proof:null},needPay=0;

var pts=function(){return ledger.reduce(function(a,b){return a+b.n},0)};
var pickedCart=function(){return cart.filter(function(c){return c.picked})};
var pickedHolds=function(){return holds.filter(function(h){return h.kind==="pc"&&h.picked&&h.st==="stored"})};
var pickedGifts=function(){return holds.filter(function(h){return h.kind==="gift"&&h.picked&&h.st==="stored"})};
var sum=function(){return pickedCart().reduce(function(a,c){var p=CARDS.find(function(x){return x.id===c.pid});return a+(p?p.price*c.qty:0)},0)};
var cartTotalQty=function(){return cart.reduce(function(a,c){return a+c.qty},0)};

var app=$("app"),hdr=$("hdr"),tabbar=$("tabbar");
var cur="landing",detailId=1;
var F={m:new Set(),e:new Set(),o:new Set(),c:new Set(),t:"",p:"",av:false};
var FDraft=null;
var SRTV="new";

function toast(m){var t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(window._t);window._t=setTimeout(function(){t.classList.remove("show")},2200)}
function openSheet(html){$("sheetBox").innerHTML='<div class="grab"></div>'+html;$("sheet").classList.add("on")}
function closeSheet(){$("sheet").classList.remove("on")}
function animateBars(){var b=document.querySelectorAll(".bar i[data-w]");b.forEach(function(el){el.style.width="0%";requestAnimationFrame(function(){requestAnimationFrame(function(){el.style.width=el.getAttribute("data-w")+"%"})})})}

var TABS=[["browse","Katalog",I.grid],["cart","Cart",I.cart],["locker","Gudang",I.box],["freebies","Freebies",I.gift],["me","Akun",I.user]];
function renderTabs(){var h="";if(isLoggedIn){TABS.forEach(function(t){h+='<button type="button" class="tab '+(cur===t[0]?"on":"")+'" data-go="'+t[0]+'"><i>'+t[2]+'</i>'+t[1]+"</button>"})}tabbar.innerHTML=h}
function header(){
 var authBtns=!isLoggedIn
 ?'<button type="button" class="btn ghost sm" data-go="login">Log In</button><button type="button" class="btn sm" data-go="signup">Sign Up</button>'
 :'<button type="button" class="ibtn '+(cur==="cart"?"on":"")+'" data-go="cart" title="Cart">'+I.cart+(cartTotalQty()?'<span class="dot">'+cartTotalQty()+"</span>":"")+"</button>"+
  '<button type="button" class="ibtn '+(cur==="wish"?"on":"")+'" data-go="wish" title="Wishlist">'+I.heart+(wish.size?'<span class="dot">'+wish.size+"</span>":"")+"</button>"+
  '<button type="button" class="ibtn '+(cur==="me"?"on":"")+'" data-go="me" title="Akun">'+I.user+"</button>";
 if(cur==="landing"||cur==="login"||cur==="signup"){
  hdr.innerHTML='<header><div class="hd"><div class="logo" data-go="landing"><span>LIL</span><b>POCAS</b></div><div class="icons"><button type="button" class="ibtn" data-go="browse" title="Katalog">'+I.grid+"</button>"+authBtns+"</div></div></header>";
  tabbar.innerHTML="";return}
 hdr.innerHTML='<header><div class="hd"><div class="logo" data-go="landing"><span>LIL</span><b>POCAS</b></div>'+
  '<label class="search" for="catalogSearch">'+I.search+'<input id="catalogSearch" type="search" autocomplete="off" placeholder="Cari pc, era, atau kode barang" value="'+escHtml(SEARCH_TERM)+'"></label>'+
  '<div class="icons"><button type="button" class="ibtn" data-go="browse" title="Katalog">'+I.grid+"</button>"+authBtns+"</div></div></header>";
 renderTabs();
}

function tile(c){
 var inC=cart.some(function(x){return x.pid===c.id}),h=wish.has(c.id);
 var priceHtml=isLoggedIn?rp(c.price):'<span style="font-size:10px;color:var(--ink2)">Login</span>';
 var plusBtn=isLoggedIn?'<button type="button" class="plus" data-grab="'+c.id+'" '+(inC?"disabled":"")+">+</button>":"";
 return '<article class="card" data-go="detail" data-id="'+c.id+'">'+
  '<div class="thumb">'+(c.image_url?'<img src="/storage/'+encodeURI(c.image_url)+'" alt="" style="width:100%;height:100%;object-fit:cover;display:block">':'<span>foto kartu</span>')+
   '<span class="heart '+(h?"on":"")+'" data-wish="'+c.id+'">'+I.heartF+"</span></div>"+
  '<div class="cb"><div class="gname">'+c.g+'</div><div class="mname">'+c.m+'</div><div class="era2">'+c.era+'</div>'+
  '<div class="badges"><span class="tag">'+CL[c.cond]+'</span><span class="tag ghosty">'+c.org+"</span></div>"+
  '<div class="cbrow"><span class="price">'+priceHtml+"</span>"+plusBtn+"</div></div></article>";
}

function filtered(){
 var a=CARDS.slice();
 if(SEARCH_TERM){var kw=SEARCH_TERM.toLocaleLowerCase();a=a.filter(function(c){return [c.m,c.era,c.ec,c.ver,c.org,c.product_code,c.product_name].some(function(v){return String(v||"").toLocaleLowerCase().includes(kw)})})}
 if(F.m.size)a=a.filter(function(c){return F.m.has(c.m)});
 if(F.e.size)a=a.filter(function(c){return F.e.has(c.era)});
 if(F.o.size)a=a.filter(function(c){return F.o.has(c.org)});
 if(F.c.size)a=a.filter(function(c){return F.c.has(c.cond)});
 if(F.t)a=a.filter(function(c){return c.type===F.t});
 if(F.p==="lt")a=a.filter(function(c){return c.price<100000});
 if(F.p==="mid")a=a.filter(function(c){return c.price>=100000&&c.price<=200000});
 if(F.p==="gt")a=a.filter(function(c){return c.price>200000});
 if(F.av)a=a.filter(function(c){return c.stock>0});
 if(SRTV==="asc")a.sort(function(x,y){return x.price-y.price});
 if(SRTV==="desc")a.sort(function(x,y){return y.price-x.price});
 if(SRTV==="new")a.sort(function(x,y){return y.id-x.id});
 return a;
}
function fCount(){return F.m.size+F.e.size+F.o.size+F.c.size+(F.t?1:0)+(F.p?1:0)+(F.av?1:0)}
function soonPills(){return '<button type="button" class="pill soon" data-soon-group="grup baru">+ Tambah</button>'}
function bannerHtml(){
 var s="";
 BANNERS.forEach(function(b){s+="<div><div><div class='bt'>"+b.t+"</div><div class='bs'>"+b.s+"</div></div></div>"});
 return '<div class="banners"><div class="btrack">'+s+'</div><div class="bdots">'+
  BANNERS.map(function(_,i){return "<i"+(i===0?' class="on"':"")+"></i>"}).join("")+"</div></div>";
}

/* ===== POPUP FILTER (draft dulu, terapkan baru jalan — ala AO3) ===== */
function openFilterModal(){
 FDraft={m:new Set(F.m),e:new Set(F.e),o:new Set(F.o),c:new Set(F.c),t:F.t,p:F.p,av:F.av};
 renderFilterBody();
 $("fmodal").classList.add("on");
}
function closeFilterModal(){$("fmodal").classList.remove("on")}
function renderFilterBody(){
 var eraList=[];CARDS.forEach(function(c){if(eraList.indexOf(c.era)<0)eraList.push(c.era)});
 var html="";
 html+='<div class="fgroup"><div class="flabel">Jenis</div><div class="seg">'+
  '<button type="button" class="'+(FDraft.t===""?"on":"")+'" data-dseg="">Semua</button>'+
  '<button type="button" class="'+(FDraft.t==="official"?"on":"")+'" data-dseg="official">Official</button>'+
  '<button type="button" class="'+(FDraft.t==="unofficial"?"on":"")+'" data-dseg="unofficial">Unofficial</button></div></div>';
 html+='<div class="fgroup"><div class="flabel">Member</div><div class="pills">'+
  ["Heeseung","Jay","Jake","Sunghoon","Sunoo","Jungwon","Ni-ki","OT7"].map(function(m){
   return '<button type="button" class="pill '+(FDraft.m.has(m)?"on":"")+'" data-dfm="'+m+'">'+m+"</button>"}).join("")+"</div></div>";
 html+='<div class="fgroup"><div class="flabel">Era</div>'+eraList.map(function(e2){
  return '<div class="opt '+(FDraft.e.has(e2)?"on":"")+'" data-dfe="'+e2+'"><span class="box"></span>'+e2+"</div>"}).join("")+"</div>";
 html+='<div class="fgroup"><div class="flabel">Negara rilis</div>'+["KR","JP","CN","WEST","ID"].map(function(o){
  return '<div class="opt '+(FDraft.o.has(o)?"on":"")+'" data-dfo="'+o+'"><span class="box"></span>'+o+"</div>"}).join("")+"</div>";
 html+='<div class="fgroup"><div class="flabel">Kondisi</div>'+Object.keys(CL).map(function(k){
  return '<div class="opt '+(FDraft.c.has(k)?"on":"")+'" data-dfc="'+k+'"><span class="box"></span>'+CL[k]+"</div>"}).join("")+"</div>";
 html+='<div class="fgroup"><div class="flabel">Harga</div><div class="pills">'+
  '<button type="button" class="pill '+(FDraft.p==="lt"?"on":"")+'" data-dfp="lt">&lt; 100rb</button>'+
  '<button type="button" class="pill '+(FDraft.p==="mid"?"on":"")+'" data-dfp="mid">100–200rb</button>'+
  '<button type="button" class="pill '+(FDraft.p==="gt"?"on":"")+'" data-dfp="gt">&gt; 200rb</button></div></div>';
 html+='<div class="fgroup" style="display:flex;align-items:center;gap:10px"><span style="font-size:13.5px;font-weight:600;flex:1">Hanya stok tersedia</span>'+
  '<label class="sw"><input type="checkbox" id="dfav" '+(FDraft.av?"checked":"")+'><i></i></label></div>';
 $("fbody").innerHTML=html;
 $("fcount").textContent=FDraft.m.size+FDraft.e.size+FDraft.o.size+FDraft.c.size+(FDraft.t?1:0)+(FDraft.p?1:0)+(FDraft.av?1:0);
}
function applyFilter(){
 F={m:new Set(FDraft.m),e:new Set(FDraft.e),o:new Set(FDraft.o),c:new Set(FDraft.c),t:FDraft.t,p:FDraft.p,av:FDraft.av};
 closeFilterModal();render();
}

var V={};

V.landing=function(){
 var pop=CARDS.slice(0,4).map(tile).join("");
 var s=session();
 var heroBtn='<button type="button" class="btn" data-go="'+(s?"browse":"signup")+'">'+(s?"Buka Katalog":"Buat akun")+"</button>";
 return '<div class="hero"><div class="l"><h1>Nyari photocard tanpa harus ribet nyari sellernya? Lil Pocas hadir untukmu!</h1><p>'+(s?"Halo lagi, <b>"+s.username+"</b>! Siap ngincer pc baru hari ini? ":"")+'Official dan unofficial dari KR sampai Barat. Setiap kartu dicek kondisinya lebih dulu, minus diumumin jujur, kamu beli tenang.</p><div class="rowbtns">'+heroBtn+(s?"":'<button type="button" class="btn ghost" data-go="login">Log In</button>')+'</div></div><div class="r"><div style="font-size:44px;font-weight:800;color:var(--pink2)">LIL<br>POCAS</div></div></div>'+
 '<div class="gstrip" style="margin-top:16px"><button type="button" class="pill on">ENHYPEN</button>'+soonPills()+'</div>'+
 '<div class="feat stag"><div class="panel"><div class="fic">'+I.box+'</div><h2 style="margin:0 0 4px">Kondisi terjamin</h2><div class="ss">Setiap kartu diperiksa sebelum berangkat ke kamu. Kondisi ditulis apa adanya.</div></div><div class="panel"><div class="fic">'+I.heart+'</div><h2 style="margin:0 0 4px">Wishlist nabung</h2><div class="ss">Budget mepet? Simpan pc-nya, nabung pelan-pelan, ambil pas udah cukup.</div></div><div class="panel"><div class="fic">'+I.gift+'</div><h2 style="margin:0 0 4px">Poin dan freebies</h2><div class="ss">Tiap Rp1.000 = 1 poin. Kumpul 100 poin tuker stiker, gantungan kunci, dan teman-temannya.</div></div></div>'+
 '<h2>Alurnya semudah ini</h2><div class="how stag"><div class="panel"><div class="hnum">1</div><div class="st" style="margin-top:4px">Pilih kartu</div><div class="ss">Filter sesuka hati: era, member, kondisi.</div></div><div class="panel"><div class="hnum">2</div><div class="st" style="margin-top:4px">Bayar QRIS</div><div class="ss">Upload bukti, kami verifikasi.</div></div><div class="panel"><div class="hnum">3</div><div class="st" style="margin-top:4px">Nongkrong di gudang</div><div class="ss">Kartu diamanin dulu di gudang kami.</div></div><div class="panel"><div class="hnum">4</div><div class="st" style="margin-top:4px">Kirim sesukamu</div><div class="ss">Gabung beberapa kartu biar hemat, atau langsung jalan.</div></div></div>'+
 '<div style="display:flex;align-items:flex-end;gap:12px;margin:24px 0 12px"><h2 style="margin:0">Sedang dicari-cari</h2><span class="spacer"></span><button type="button" class="btn link" data-go="browse">Lihat semua</button></div>'+
 '<div class="grid stag">'+pop+"</div>"+
 '<div class="hand" style="text-align:center;margin:18px 0 4px">dibuat dengan sayang sama ENGENE, buat ENGENE</div>'+
 '<div style="text-align:center;margin-bottom:10px"><a class="btn ghost sm" style="text-decoration:none" href="'+WA+'" target="_blank">Contact Admin</a></div>';
};

V.signup=function(){
 return '<div class="auth"><div class="art"><div style="font-size:44px;font-weight:800;color:var(--pink2)">LIL<br>POCAS</div></div><div class="form">'+
 '<h1 style="text-align:center;margin-bottom:16px">Buat akun</h1>'+
 '<div class="g2"><div class="field"><label class="l">Nama lengkap</label><input class="f" id="suName" placeholder="Nama kamu"></div>'+
 '<div class="field"><label class="l">Username *</label><input class="f" id="suUser" placeholder="mis. rin_enha"><div class="errmsg" id="suUserErr" style="display:none">Username udah dipakai</div></div></div>'+
 '<div class="field"><label class="l">Email *</label><input class="f" id="suEmail" type="email" placeholder="nama@email.com"><div class="errmsg" id="suEmailErr" style="display:none">Email udah terdaftar</div></div>'+
 '<div class="g2"><div class="field"><label class="l">Password * (min. 6)</label><input class="f" id="suPass" type="password" placeholder="password"></div>'+
 '<div class="field"><label class="l">Ulangi password *</label><input class="f" id="suPass2" type="password" placeholder="password"></div></div>'+
 '<div class="field"><label class="l">Kota pengiriman</label><input class="f" id="suCity" placeholder="mis. Medan"></div>'+
 '<p class="fine">Username kamu nanti jadi bagian kode klaim paket.</p>'+
 '<button type="button" class="btn full" id="doSignup">Daftar</button>'+
 '<p class="center" style="margin-top:13px">Sudah punya akun? <button type="button" class="btn link" data-go="login">Log in</button></p>'+
 '</div></div>';
};

V.login=function(){
 return '<div class="auth"><div class="art"><div style="font-size:44px;font-weight:800;color:var(--pink2)">LIL<br>POCAS</div></div><div class="form">'+
 '<h1 style="text-align:center;margin-bottom:16px">Halo lagi</h1>'+
 '<div style="max-width:320px;width:100%;margin:0 auto">'+
 '<div class="field"><label class="l">Email atau username</label><input class="f" id="liUser" placeholder="username kamu"></div>'+
 '<div class="field"><label class="l">Password</label><input class="f" id="liPass" type="password" placeholder="password"></div>'+
 '<div class="errmsg" id="liErr" style="display:none">Username / password salah</div>'+
 '<button type="button" class="btn full" id="doLogin">Log In</button>'+
 '<p class="center" style="margin-top:12px">Belum punya akun? <button type="button" class="btn link" data-go="signup">Daftar</button></p>'+
 '</div></div></div>';
};

V.browse=function(){
 if(catalogLoading)return '<div class="panel"><div class="empty">Memuat katalog dari database...</div></div>';
 if(catalogError)return '<div class="panel"><div class="empty">Katalog gagal dimuat dari server. Periksa koneksi Laravel, lalu refresh halaman.</div><div style="text-align:center;margin:12px"><button type="button" class="btn" data-reload-catalog>Muat ulang katalog</button></div></div>';
 var a=filtered();
 var tiles=a.map(tile).join("")||'<div class="panel" style="grid-column:1/-1"><div class="empty">'+(SEARCH_TERM?"Tidak ada produk yang cocok dengan “"+escHtml(SEARCH_TERM)+"”.":"Nggak ada yang cocok.")+'<div style="height:12px"></div><button type="button" class="btn sm ghost" id="openf2">Ubah filter</button></div></div>';
 var rail=CARDS.slice().sort(function(x,y){return y.id-x.id}).slice(0,5).map(tile).join("");
 var n=fCount();
 return bannerHtml()+
 '<div class="pagehead" style="margin-top:16px"><h1>Katalog</h1><span class="c">'+a.length+' kartu</span><span class="spacer"></span>'+
 '<select class="btn ghost sm" id="srt"><option value="new"'+(SRTV==="new"?" selected":"")+'>Terbaru</option><option value="asc"'+(SRTV==="asc"?" selected":"")+'>Harga terendah</option><option value="desc"'+(SRTV==="desc"?" selected":"")+'>Harga tertinggi</option></select>'+
 '<button type="button" class="btn '+(n?"pinkb":"ghost")+' sm" id="fopen" style="display:flex;align-items:center;gap:7px">'+I.filter+"Filter"+(n?'<span class="fbadge" style="margin:0 0 0 4px">'+n+"</span>":"")+"</button></div>"+
 '<div class="gstrip"><button type="button" class="pill on">ENHYPEN</button>'+soonPills()+"</div>"+
  '<div class="grid">'+tiles+"</div>";
};

V.detail=function(){
 var c=CARDS.find(function(x){return x.id===detailId});if(!c)return V.browse();
 var inC=cart.some(function(x){return x.pid===c.id}),h=wish.has(c.id);
 return '<button type="button" class="back" data-go="browse" aria-label="Kembali">'+I.backIco+"</button>"+
 '<div class="detail"><div class="img"><div><div class="big" id="zoomImg">'+(c.image_url?'<img src="/storage/'+encodeURI(c.image_url)+'" alt="" style="width:100%;height:100%;object-fit:contain;display:block">':'foto kartu')+'</div>'+
 '<div class="hand" style="text-align:center;margin-top:10px">tap foto buat zoom</div></div></div>'+
 '<div class="info"><div class="gname">'+c.g+" · "+c.m+'</div><h1 style="margin:2px 0 4px">'+c.era+'</h1>'+
 '<div class="mono" style="margin-bottom:4px">'+code(c)+'</div><svg id="bc"></svg>'+
 '<div class="price" style="font-size:23px;margin:10px 0 14px">'+rp(c.price)+'</div>'+
 '<div class="panel pad" style="box-shadow:none;background:var(--bg2);margin-bottom:14px">'+
 '<div class="kv"><span>Versi</span><b>'+c.ver+'</b></div><div class="kv"><span>Negara rilis</span><b>'+c.org+'</b></div>'+
 '<div class="kv"><span>Kondisi</span><b>'+CL[c.cond]+'</b></div><div class="kv"><span>Penjual</span><b>LIL POCAS</b></div>'+
 '<div class="kv"><span>Stok</span><b>'+c.stock+' kartu</b></div><div class="kv"><span>Poin didapat</span><b>+'+Math.floor(c.price/1000)+" poin</b></div></div>"+
 '<div class="rowbtns"><button type="button" class="btn" data-grab="'+c.id+'" data-go="cart" style="flex:1">Buy Now</button>'+
 '<button type="button" class="btn pinkb" data-grab="'+c.id+'" '+(inC?"disabled":"")+' style="flex:1">'+(inC?"Sudah di cart":"Add to Cart")+'</button>'+
 '<button type="button" class="btn ghost" data-wish="'+c.id+'">'+(h?"Diwishlist":"Wishlist")+"</button></div></div></div>";
};

V.cart=function(){
 var it=cart;
 if(!it.length)return '<div class="pagehead"><h1>Cart</h1></div><div class="panel"><div class="empty">Masih kosong nih.<div style="height:14px"></div><button type="button" class="btn" data-go="browse">Gas katalog</button></div></div>';
 var rows="";
 it.forEach(function(c,i){
  var p=CARDS.find(function(x){return x.id===c.pid});if(!p)return;
  rows+='<div class="item"><span class="pick '+(c.picked?"on":"")+'" data-pickcart="'+i+'"></span>'+
   '<div class="ith">img</div><div class="grow"><div class="gname">'+p.g+" · "+p.era+'</div><div class="mname">'+p.m+'</div><div class="mono">'+code(p)+'</div>'+
   '<div class="badges"><span class="tag">'+CL[p.cond]+'</span><span class="tag ghosty">'+p.org+'</span></div></div>'+
   '<div style="text-align:right"><div class="price">'+rp(p.price*c.qty)+'</div><button type="button" class="btn ghost sm" style="margin-top:7px" data-del="'+i+'">Hapus</button></div></div>';
 });
 var picked=pickedCart();
 var subtotal=picked.reduce(function(a,c){var p=CARDS.find(function(x){return x.id===c.pid});return a+(p?p.price*c.qty:0)},0);
 var pts2=Math.floor(subtotal/1000);
 return '<div class="pagehead"><h1>Cart</h1><span class="c">'+cartTotalQty()+' item · maks '+CART_MAX+'</span><span class="spacer"></span>'+
 '<button type="button" class="btn link sm" id="allc">Pilih semua</button> <button type="button" class="btn link sm" id="nonec">Kosongkan pilihan</button></div>'+
 '<div class="split"><div>'+rows+'<button type="button" class="btn ghost" data-go="browse">Lanjut pilih kartu</button></div>'+
 '<div class="stick"><div class="pink-panel" style="margin-bottom:12px"><h2 style="margin:0 0 4px">Alur pengiriman</h2><div class="ss">Kartu dikirim dulu ke gudang. Nanti kamu pilih sendiri mana yang dikirim.</div></div>'+
 '<div class="panel pad"><h2>Ringkasan</h2>'+
 '<div class="kv"><span>Dipilih</span><b>'+picked.length+' jenis</b></div>'+
 '<div class="kv"><span>Subtotal</span><b>'+rp(subtotal)+'</b></div>'+
 '<div class="kv"><span>Poin didapat</span><b>+'+pts2+' poin</b></div>'+
 '<div class="kv total"><span>Total</span><span>'+rp(subtotal)+'</span></div>'+
 '<div style="height:13px"></div>'+
 '<button type="button" class="btn full" id="goqris" '+(picked.length?"":"disabled")+'>Lanjut bayar yang dipilih (QRIS)</button>'+
 '<p class="fine" style="margin-bottom:0">'+(picked.length?"Ongkir dihitung pas kamu minta kirim dari gudang.":"Centang dulu item yang mau dibayar.")+'</p></div></div></div>';
};

V.qris=function(){
 var picked=pickedCart();
 needPay=picked.reduce(function(a,c){var p=CARDS.find(function(x){return x.id===c.pid});return a+(p?p.price*c.qty:0)},0);
 if(!picked.length)return '<div class="pagehead"><h1>Bayar</h1></div><div class="panel"><div class="empty">Nggak ada item yang dipilih.<div style="height:14px"></div><button type="button" class="btn" data-go="cart">Kembali ke cart</button></div></div>';
 var body;
 if(pay.status==="paid"){
  body='<div style="text-align:center;padding:20px"><div class="verbadge">LUNAS</div><div style="font-size:22px;font-weight:800;margin-top:12px">'+rp(needPay)+'</div><div style="height:14px"></div><button type="button" class="btn" data-go="locker">Lihat gudang kamu</button></div>';
 }else if(pay.status==="verifying"){
  body='<div style="text-align:center;padding:20px"><div class="verbadge">MENUNGGU VERIFIKASI ADMIN</div><div style="font-size:22px;font-weight:800;margin-top:12px">'+rp(needPay)+'</div><div class="ss" style="margin-top:6px">Bukti kamu udah masuk.</div><div style="height:14px"></div><button type="button" class="btn ghost sm" data-go="browse">Kembali ke katalog</button></div>';
 }else{
  body='<div class="qr">kode QRIS</div><div style="font-size:22px;font-weight:800;margin-top:15px">'+rp(needPay)+'</div><div class="ss">Berlaku 15 menit</div><div style="height:14px"></div>'+
  '<label class="drop" id="drop"><input type="file" id="proofFile" accept="image/png,image/jpeg,image/webp">'+
  '<div id="dropIc" style="font-size:22px;margin-bottom:4px">Klik / tap di sini</div>'+
  '<div id="dropT1" style="font-size:13px;font-weight:700">Upload bukti pembayaran</div>'+
  '<div id="dropT2" style="font-size:11.5px;color:var(--ink2);margin-top:2px">JPG, PNG, atau WebP · maksimal 2MB</div></label>'+
  '<div style="height:14px"></div><button type="button" class="btn full" id="paidbtn">Kirim Bukti Pembayaran</button>'+
  '<p class="fine" style="margin:12px 0 0">Status setelah ini: <b>menunggu verifikasi Admin</b>.</p>';
 }
 var listHtml=picked.map(function(c){var p=CARDS.find(function(x){return x.id===c.pid});if(!p)return "";return '<div class="kv"><span>'+p.m+" · "+p.era+(c.qty>1?" ×"+c.qty:"")+'</span><b>'+rp(p.price*c.qty)+"</b></div>"}).join("");
 return '<button type="button" class="back" data-go="cart" aria-label="Kembali">'+I.backIco+"</button><div class=\"pagehead\"><h1>Bayar</h1><span class=\"c\">Order #PC-"+ORDER+"</span></div>"+
 '<div class="split"><div class="panel pad" style="text-align:center;padding:30px">'+body+'</div>'+
 '<div class="stick"><div class="pink-panel"><h2>Yang dibayar</h2>'+listHtml+
 '<div class="kv total" style="margin-top:8px"><span>Total</span><span>'+rp(needPay)+'</span></div><div style="height:12px"></div>'+
 '<h2>Cara bayar</h2><div class="steps">'+
 '<div class="step"><span class="sdot on"></span><div><div class="st">Scan QRIS</div><div class="ss">bayar nominal persis</div></div></div>'+
 '<div class="step"><span class="sdot"></span><div><div class="st">Upload bukti</div><div class="ss">JPG/PNG/WebP, maks 2MB</div></div></div>'+
 '<div class="step"><span class="sdot"></span><div><div class="st">Tunggu verifikasi Admin</div><div class="ss">status jadi paid, poin masuk</div></div></div>'+
 "</div></div></div></div>";
};

V.wish=function(){
 if(wish.size===0)return '<div class="pagehead"><h1>Wishlist</h1></div><div class="panel"><div class="empty">Belum ada yang diincar.<div style="height:14px"></div><button type="button" class="btn" data-go="browse">Lihat katalog</button></div></div>';
 var rows="",i=0,total=0;
 wish.forEach(function(saved,id){
  total+=saved;var c=CARDS.find(function(x){return x.id===id});if(!c)return;
  var pct=Math.min(100,Math.round(saved/c.price*100)),can=saved>=c.price&&c.stock>0;
  rows+='<div class="item"><div class="ith">img</div><div class="grow"><div class="gname">'+c.g+" · "+c.era+'</div><div class="mname">'+c.m+'</div><div class="mono">'+code(c)+'</div><div style="max-width:260px"><div class="bar"><i data-w="'+pct+'"></i></div><div class="ss">Terkumpul '+rp(saved)+" dari "+rp(c.price)+'</div></div></div><div style="display:flex;flex-direction:column;gap:7px;min-width:140px"><button type="button" class="btn ghost sm" data-save="'+i+'">+ Nabung</button><button type="button" class="btn sm" data-grab="'+c.id+'" '+(can?"":"disabled")+">"+(can?"Add to Cart":"Belum cukup")+'</button><button type="button" class="btn ghost sm" data-wish="'+id+'">Hapus</button></div></div>';
  i++;
 });
 return '<div class="pagehead"><h1>Wishlist</h1><span class="c">'+wish.size+' kartu diincar</span></div><div class="split"><div>'+rows+'</div><div class="stick"><div class="pink-panel"><h2>Tentang nabung</h2><div class="ss" style="margin-bottom:12px">Kartu di wishlist <b>belum dikunci</b>, bisa keduluan orang. Nabung cuma nambah saldo, bukan booking stok ya.</div><div class="kv"><span>Total saldo nabung</span><b>'+rp(total)+'</b></div><div class="kv"><span>Kartu diincar</span><b>'+wish.size+'</b></div><div style="height:10px"></div><button type="button" class="btn full ghost" data-go="freebies">Lihat freebies</button></div></div></div>';
};

V.freebies=function(){
 var p=(PTSBAL==null?pts():PTSBAL),rows="";
 fetch("/api/my-points",{headers:{"Accept":"application/json"}}).then(function(r){return r.json()}).then(function(j){var el=document.getElementById("fbPts");if(el&&j&&j.data){el.textContent=j.data.point_balance}}).catch(function(){});
 (RW||[]).forEach(function(r){var can=p>=r.cost&&r.stock>0;rows+='<div class="rew"><div class="ric">'+r.code+'</div><div class="grow"><div class="mname">'+r.name+'</div><div class="ss">'+r.sub+'</div><div class="badges" style="margin-top:5px"><span class="tag">'+r.cost+' poin</span><span class="tag ghosty">stok '+r.stock+'</span></div></div><button type="button" class="btn sm '+(can?"":"ghost")+'" data-redeem="'+r.id+'" '+(can?"":"disabled")+">Tukar</button></div>"});
 if(!rows)rows='<div class="panel"><div class="empty">'+(RW===null?'Memuat hadiah...':'Belum ada hadiah.')+'</div></div>';return '<div class="pagehead"><h1>Freebies</h1><span class="c">item unofficial buatan kami</span></div><div class="split"><div><div class="pink-panel" style="display:flex;align-items:center;gap:13px;margin-bottom:14px"><div class="coin"id="fbPts">'+p+'</div><div style="flex:1"><h2 style="margin:0">Poin kamu</h2><div class="ss">Tiap Rp1.000 belanja = 1 poin</div></div></div><div class="bar" style="margin:0 0 6px"><i data-w="'+(p%100)+'"></i></div><div class="ss" style="margin-bottom:16px">'+(p%100)+" / 100 poin ke tukaran berikutnya</div>"+rows+'</div><div class="stick"><div class="pink-panel"><h2>Begini caranya</h2><div class="steps"><div class="step"><span class="sdot on"></span><div><div class="st">Kumpul poin</div><div class="ss">otomatis masuk tiap order lunas</div></div></div><div class="step"><span class="sdot"></span><div><div class="st">Tukar freebie</div><div class="ss">isi alamat, hadiah langsung diproses</div></div></div><div class="step"><span class="sdot"></span><div><div class="st">Gudang mengemas</div><div class="ss">gudang siapin paket hadiahmu</div></div></div><div class="step"><span class="sdot"></span><div><div class="st">Terima</div><div class="ss">dikirim ke alamat yang kamu isi</div></div></div></div><p class="fine" style="margin:12px 0 0">Hadiah yang ditukar dikemas gudang lalu dikirim ke alamat yang kamu isi.</p></div></div></div>';
};

V.locker=function(){
 var rows="";
 holds.forEach(function(h,i){
  var label,meta,st;
  if(h.kind==="gift"){
   var r=REWARDS.find(function(x){return x.id===h.rid});
   label=r?r.name:"Freebie";meta="freebie - masuk gudang "+h.at;
   st=h.st==="stored"?"Siap kirim":"In transit";
  }else{
   var c=CARDS.find(function(x){return x.id===h.c});
   label=c?(c.m+" - "+c.era):(h.name||"Produk");
   meta=(c?code(c):(h.code||""))+" - masuk gudang "+h.at+(h.st==="in_transit"?" - sedang dalam perjalanan":"");
   st=h.st==="stored"?"Siap kirim":"In transit";
  }
  rows+='<div class="item" style="'+(h.st!=="stored"?"opacity:.6":"")+'">'+
   (h.st==="stored"?'<span class="pick '+(h.picked?"on":"")+'" data-pickhold="'+i+'"></span>':'<span style="width:19px;flex:none"></span>')+
   '<div class="ith">'+(h.kind==="gift"?"GFT":"img")+'</div>'+
   '<div class="grow"><div class="mname">'+label+'</div><div class="mono">'+meta+'</div></div>'+
   '<span class="tag" style="'+(h.st==="stored"?"":"background:var(--card);border:.5px solid var(--line)")+'">'+st+"</span></div>";
 });
 if(!rows)rows='<div class="empty">Belum ada barang.</div>';
 var shipsHtml=ships.map(function(s){
  var steps=s.steps.map(function(t){
   return '<div class="step"><span class="sdot '+(t[2]?"on":"")+'"></span><div><div class="st">'+t[0]+'</div><div class="ss">'+t[1]+"</div></div></div>";
  }).join("");
  var names=s.cards.map(function(x){return escHtml(String(x.product_name||"Produk"))}).join(", ");
  return '<div class="panel pad" style="margin-bottom:12px"><div class="kv" style="padding-top:0"><span style="font-weight:700;color:var(--ink)">Paket #'+s.code+"</span><b>"+s.cards.length+' barang</b></div>'+
   '<div class="ss" style="margin-bottom:8px">'+names+'</div><div class="steps">'+steps+"</div></div>";
 }).join("")||'<div class="empty">Belum ada paket.</div>';
 var nPick=pickedHolds().length+pickedGifts().length;
 return '<div class="pagehead"><h1>Gudang</h1><span class="c">'+holds.length+' barang</span><span class="spacer"></span>'+
 '<button type="button" class="btn link sm" id="allh">Pilih semua siap kirim</button></div>'+
 '<div class="split"><div><h2>Barang kamu</h2>'+rows+
 '<div class="rowbtns" style="margin:14px 0 24px"><button type="button" class="btn ghost" data-wait>Tunggu barang lain</button>'+
 '<button type="button" class="btn" id="shipPick" '+(nPick?"":"disabled")+">Minta kirim terpilih ("+nPick+")</button></div>"+
 "<h2>Paket kamu</h2>"+shipsHtml+'</div>'+
 '<div class="stick"><div class="pink-panel"><h2>Cara kerja gudang</h2><div class="ss" style="margin-bottom:10px">Centang barang yang mau dikirim. Yang tidak dicentang tetap aman di gudang.</div>'+
 '<div class="kv"><span>Siap kirim</span><b>'+holds.filter(function(h){return h.st==="stored"}).length+" barang</b></div>"+
 '<div class="kv"><span>Paket diproses</span><b>'+ships.length+" paket</b></div></div></div></div>";
};

V.lockerOld=function(){
 var rows="";
 holds.forEach(function(h,i){
  var label,meta,st;
  if(h.kind==="gift"){var r=REWARDS.find(function(x){return x.id===h.rid});label=r?r.name:"Freebie";meta="freebie · masuk gudang "+h.at;st=h.st==="stored"?"Siap kirim":"In transit"}
  else{var c=CARDS.find(function(x){return x.id===h.c});if(!c)return;label=c.m+" · "+c.era;meta=code(c)+" · masuk gudang "+h.at+(h.st==="in_transit"?" · sedang dalam perjalanan":"");st=h.st==="stored"?"Siap kirim":"In transit"}
  rows+='<div class="item" style="'+(h.st!=="stored"?"opacity:.6":"")+'">'+
   (h.st==="stored"?'<span class="pick '+(h.picked?"on":"")+'" data-pickhold="'+i+'"></span>':'<span style="width:19px;flex:none"></span>')+
   '<div class="ith">'+(h.kind==="gift"?"GFT":"img")+'</div>'+
   '<div class="grow"><div class="mname">'+label+'</div><div class="mono">'+meta+'</div></div>'+
   '<span class="tag" style="'+(h.st==="stored"?"":"background:var(--card);border:.5px solid var(--line)")+'">'+st+"</span></div>";
 });
 if(!rows)rows='<div class="empty">Belum ada barang.</div>';
 var shipsHtml=ships.map(function(s){var steps=s.steps.map(function(t){return '<div class="step"><span class="sdot '+(t[2]?"on":"")+'"></span><div><div class="st">'+t[0]+'</div><div class="ss">'+t[1]+"</div></div></div>"}).join("");return '<div class="panel pad" style="margin-bottom:12px"><div class="kv" style="padding-top:0"><span style="font-weight:700;color:var(--ink)">Paket #'+s.code+"</span><b>"+s.cards.length+' barang</b></div><div class="steps">'+steps+"</div></div>"}).join("")||'<div class="empty">Belum ada paket.</div>';
 var nPick=pickedHolds().length+pickedGifts().length;
 return '<div class="pagehead"><h1>Gudang</h1><span class="c">'+holds.length+' barang</span><span class="spacer"></span>'+
 '<button type="button" class="btn link sm" id="allh">Pilih semua siap kirim</button></div>'+
 '<div class="split"><div><h2>Barang kamu</h2>'+rows+
 '<div class="rowbtns" style="margin:14px 0 24px"><button type="button" class="btn ghost" data-wait>Tunggu barang lain</button>'+
 '<button type="button" class="btn" id="shipPick" '+(nPick?"":"disabled")+">Checkout terpilih ("+nPick+")</button></div>"+
 "<h2>Paket kamu</h2>"+shipsHtml+'</div>'+
 '<div class="stick"><div class="pink-panel"><h2>Cara kerja gudang</h2><div class="ss" style="margin-bottom:10px">Centang barang yang mau dikirim. Yang gak dicentang tetap aman — maksimal 30 hari.</div>'+
 '<div class="kv"><span>Siap kirim</span><b>'+holds.filter(function(h){return h.st==="stored"}).length+" barang</b></div>"+
 '<div class="kv"><span>In transit</span><b>'+holds.filter(function(h){return h.st==="in_transit"}).length+" barang</b></div></div></div></div>";
};

/* ===== PESANAN SAYA + UPLOAD ULANG ===== */
var REUP_ID=0;
function loadMyOrders(){
 fetch("/api/my-orders",{headers:{"Accept":"application/json"}}).then(function(r){return r.json()}).then(function(j){
  var el=document.getElementById("myOrders");if(!el)return;
  var a=(j&&j.data)||[];
  if(!a.length){el.textContent="Belum ada pesanan.";return}
  var SL={pending:"Belum lunas",paid:"Lunas",packed:"Dikemas",shipped:"Dikirim",completed:"Selesai",cancelled:"Dibatalkan"};
  el.innerHTML=a.slice(0,5).map(function(o){
   var info="";
   if(o.status==="cancelled")info="Pesanan dibatalkan.";
   else if(o.payment_status==="verifying")info="Bukti bayar sedang diverifikasi admin.";
   else if(o.payment_status==="pending")info="Menunggu pembayaran.";
   else if(o.reupload_state==="wait")info="Bukti bayar ditolak. Upload ulang bisa mulai pukul "+o.reupload_open_at+" (batas "+o.reupload_deadline+").";
   else if(o.reupload_state==="open")info="Bukti bayar ditolak. Upload ulang sebelum pukul "+o.reupload_deadline+".";
   else if(o.reupload_state==="expired")info="Batas upload ulang habis, pesanan akan dibatalkan.";
   var btn=o.reupload_state==="open"?'<button type="button" class="btn sm" data-reup="'+o.order_id+'">Upload ulang</button>':"";
   return '<div style="padding:10px 0;border-bottom:1px solid var(--bg2)"><div style="display:flex;justify-content:space-between;gap:10px"><b>Pesanan #'+o.order_id+'</b><span>'+rp(o.total)+'</span></div><div class="ss">'+escHtml((o.items||[]).join(", "))+'</div><div class="ss" style="margin-top:2px">'+(SL[o.status]||o.status)+(info?" - "+info:"")+'</div>'+(btn?'<div style="margin-top:6px">'+btn+'</div>':"")+'</div>';
  }).join("");
 }).catch(function(){var el=document.getElementById("myOrders");if(el)el.textContent="Pesanan gagal dimuat."});
}
function doReupload(f){
 if(!f||!REUP_ID){return}
 var fd=new FormData();fd.append("proof",f);
 fetch("/api/orders/"+REUP_ID+"/reupload",{method:"POST",headers:{"Accept":"application/json"},body:fd})
 .then(function(r){return r.json().catch(function(){return {}})})
 .then(function(j){toast((j&&j.message)||"Upload ulang gagal");loadMyOrders()})
 .catch(function(){toast("Upload ulang gagal, coba lagi")});
}
V.me=function(){loadMyOrders();
 var p=pts(),s=session();
 fetch("/api/my-points",{headers:{"Accept":"application/json"}}).then(function(r){return r.json()}).then(function(j){var el=document.getElementById("ptsNum");if(el&&j&&j.data){el.textContent=j.data.point_balance}}).catch(function(){});
 return '<div class="pagehead"><h1>Akun</h1></div>'+
 '<div class="pink-panel" style="display:flex;align-items:center;gap:13px;margin-bottom:14px">'+avWrap(USER,I.user,"width:56px;height:56px")+
 '<div style="flex:1"><h2 style="margin:0">'+USER+'</h2><div class="ss">'+((s&&s.full_name)?s.full_name+" · ":"")+"Verified ENGENE</div></div>"+
 '<button type="button" class="btn ghost sm" data-logout>Log Out</button></div>'+
 '<div class="panel pad" style="margin-bottom:14px"><h2>Poin Kamu</h2><div style="display:flex;align-items:baseline;gap:8px"><span id="ptsNum" style="font-size:28px;font-weight:800">'+p+'</span><span class="ss">poin</span></div><div class="ss" style="margin-top:4px">Tiap Rp1.000 = 1 poin</div></div>'+
 '<div class="panel pad" style="margin-bottom:14px"><h2>Pesanan Saya</h2><div id="myOrders" class="ss">Memuat pesanan...</div><input type="file" id="reupFile" accept="image/png,image/jpeg,image/webp" style="display:none"></div>'+
 '<div class="panel" style="margin-bottom:14px">'+
 '<div class="menu" data-go="wish">'+I.heart+'<span style="margin-left:12px">Wishlist &amp; Nabung</span><span class="spacer"></span><span class="ss">'+wish.size+' item</span></div>'+
 '<div class="menu" data-go="locker">'+I.box+'<span style="margin-left:12px">Cek Status Pengiriman</span><span class="spacer"></span><span class="ss">'+holds.length+' barang</span></div>'+
 '<div class="menu" data-go="freebies">'+I.gift+'<span style="margin-left:12px">Freebies &amp; Loyalty</span></div>'+
 '<div class="menu" data-go="req">'+I.shield+'<span style="margin-left:12px">Ajukan Request (WTB)</span></div>'+
'<div class="menu" data-sellerbtn>'+I.store+'<span style="margin-left:12px">Jadi Seller / Seller Center</span><span class="spacer"></span><span class="ss">'+sellerStatusText()+'</span></div>'+
 '<a class="menu" href="'+WA+'" target="_blank">'+I.wa+'<span style="margin-left:12px">Hubungi Admin (WhatsApp)</span><span class="spacer"></span><span class="ss">›</span></a></div>'+
 '<div class="panel pad"><h2>Kode Klaim Kamu</h2><div class="mono" style="font-size:14px;color:var(--ink)">'+CLAIM+'</div><p class="fine" style="margin:8px 0 0">Dipakai buat cocok-cocokan paket di gudang. Dari username kamu.</p></div>';
};

V.req=function(){
 return '<button type="button" class="back" data-go="me" aria-label="Kembali">'+I.backIco+"</button><div class=\"pagehead\"><h1>Ajukan Request</h1><span class=\"c\">Want To Buy (WTB)</span></div>"+
 '<div class="panel pad"><p class="fine" style="margin-top:0">Kalau kartu yang kamu cari nggak ada di katalog, isi form ini aja. Butuh bantuan? <a class="btn link" href="'+WA+'" target="_blank">Chat Admin</a></p>'+
 '<div class="field"><label class="l">Group</label><input class="f" value="ENHYPEN" readonly></div>'+
 '<div class="field"><label class="l">Member</label><select class="f" id="wtbMember"><option>Heeseung</option><option>Jay</option><option>Jake</option><option>Sunghoon</option><option>Sunoo</option><option>Jungwon</option><option>Ni-ki</option><option>OT7</option></select></div>'+
 '<div class="field"><label class="l">Era / Album</label><input class="f" id="wtbEra" placeholder="Mis. Dark Blood"></div>'+
 '<div class="field"><label class="l">Versi / Tipe</label><input class="f" id="wtbVer" placeholder="Mis. Weverse POB"></div>'+
 '<div class="field"><label class="l">Max Budget</label><input class="f" id="wtbBud" type="number" placeholder="200000"></div>'+
 '<div class="field"><label class="l">Catatan</label><textarea class="f" id="wtbNote" rows="3" placeholder="Mis. Mint, dari Korea"></textarea></div>'+
 '<div style="height:8px"></div><button type="button" class="btn full" data-submitreq>Kirim Request</button></div>';
};

async function loadCatalogFromAPI(){
 catalogLoading=true;catalogError=false;
 try{
  var response=await fetch("/api/products",{headers:{"Accept":"application/json"}});
  if(!response.ok)throw new Error("HTTP "+response.status);
  var result=await response.json();
  if(result.status!=="success"||!Array.isArray(result.data))throw new Error("Format respons API tidak sesuai");
  /* teks dari database di-escape sekali di sini, biar aman dipakai di semua innerHTML */
  CARDS=result.data.map(function(p){
   var id=Number(p.product_id);
   var name=String(p.product_name||"Produk tanpa nama");
   var productCode=String(p.product_code||id);
   var cond=String(p.condition_grade||"mint").toLowerCase().replace(/\s+/g,"_");
   if(!CL[cond])cond="mint";
   return{
    id:id,g:"ENHYPEN",m:escHtml(name),era:escHtml(String(p.description||productCode)),ec:escHtml(productCode),
    ver:escHtml(String(p.description||"")),org:escHtml(String(p.origin_country||"-")),cond:cond,
    type:String(p.type||"official").toLowerCase(),price:Number(p.price||0),consign:false,stock:Number(p.stock||0),
    image_url:p.image_url||null,product_code:escHtml(productCode),product_name:escHtml(name)
   };
  });
 }catch(error){
  console.error("Gagal memuat katalog PostgreSQL:",error);
  catalogError=true;
 }finally{
  catalogLoading=false;if(!catalogError&&CARDS.length){var n0=cart.length;cart=cart.filter(function(c){return CARDS.some(function(x){return x.id===c.pid})});if(cart.length!==n0)saveUserData()}render();
 }
}

function shipSteps(status,carrier,resi){
 var order=["requested","packing","shipped","delivered"];
 var idx=order.indexOf(status);
 var resiTxt=(carrier||resi)?escHtml(String(carrier||"")+" "+String(resi||"")).trim():"Paket sudah dikirim kurir";
 var names=[
  ["Permintaan kirim diterima","Menunggu gudang"],
  ["Sedang dipacking","Gudang menyiapkan paketmu"],
  ["Dalam pengiriman",resiTxt],
  ["Sampai","Paket sudah diterima"]
 ];
 return names.map(function(n,i){return [n[0],n[1],i<=idx]});
}

async function loadLockerFromAPI(){
 if(!isLoggedIn)return;
 var oldPicked={};
 holds.forEach(function(h){if(h.oi)oldPicked[h.oi]=!!h.picked});
 try{
  var hh={"Accept":"application/json"};
  var r1=await fetch("/api/my-items",{headers:hh});
  var r2=await fetch("/api/shipments",{headers:hh});
  if(!r1.ok||!r2.ok)return;
  var j1=await r1.json();
  var j2=await r2.json();
  if(!Array.isArray(j1.data)||!Array.isArray(j2.data))return;
  holds=j1.data.map(function(i){
   return{
    id:"oi"+i.order_item_id,oi:i.order_item_id,kind:"pc",c:Number(i.product_id),
    st:"stored",at:String(i.created_at||"").slice(0,10),picked:!!oldPicked[i.order_item_id],
    qty:Number(i.qty||1),name:escHtml(String(i.product_name||"Produk")),code:escHtml(String(i.product_code||""))
   };
  });
  ships=j2.data.map(function(s){
   return{
    code:escHtml(String(s.claim_code||"")),status:s.status,
    cards:Array.isArray(s.items)?s.items:[],
    steps:shipSteps(s.status,s.carrier,s.tracking_number)
   };
  });
 }catch(err){
  console.error("Gagal memuat gudang:",err);
 }
 if(cur==="locker")render(false);
}

function go(page,id){cur=page;if(id)detailId=id;render();if(page==="locker")loadLockerFromAPI();if(page==="freebies")loadFreebies()}
function render(){
 header();
 if(V[cur]){app.innerHTML='<main class="page-in" style="max-width:1104px;margin:0 auto;padding:22px clamp(18px,4.5vw,48px) 50px">'+V[cur]()+"</main>"}
 if(cur==="detail"){
  var c=CARDS.find(function(x){return x.id===detailId});
  if(c&&typeof JsBarcode!=="undefined"){try{JsBarcode("#bc",code(c),{format:"CODE128",lineColor:"#4A4A4A",width:2,height:50,displayValue:false,margin:0})}catch(e){}}
  var zi=$("zoomImg");if(zi)zi.onclick=function(){zi.classList.toggle("zoom")};
 }
 if(cur==="qris")bindQris();
 if(cur==="login"||cur==="signup")bindAuth();
 if(cur==="cart"){var a=$("allc");if(a)a.onclick=function(){cart.forEach(function(c){c.picked=true});saveUserData();render(false)};
  var n=$("nonec");if(n)n.onclick=function(){cart.forEach(function(c){c.picked=false});saveUserData();render(false)}}
 if(cur==="locker"){var ah=$("allh");if(ah)ah.onclick=function(){holds.forEach(function(h){if(h.st==="stored")h.picked=true});saveUserData();render(false)}}
 animateBars();
}

function doCheckout(){
 var pc=pickedCart(),ph=pickedHolds(),pg=pickedGifts();
 if(!pc.length&&!ph.length&&!pg.length){toast("Pilih dulu barangnya");return}
 needPay=pc.reduce(function(a,c){var p=CARDS.find(function(x){return x.id===c.pid});return a+(p?p.price*c.qty:0)},0);
 window._checkoutCtx={pc:pc,ph:ph,pg:pg};
 go("qris");
}
function bindQris(){
 var inp=$("proofFile");
 if(inp)inp.onchange=function(){
  var f=inp.files[0];if(!f)return;
  if(f.size>2*1024*1024){toast("Maksimal 2MB");inp.value="";return}
  if(["image/jpeg","image/png","image/webp"].indexOf(f.type)<0){toast("Hanya JPG, PNG, atau WebP");inp.value="";return}
  pay.proof=f;
  $("dropIc").textContent="OK";
  $("dropT1").textContent=f.name;
  $("dropT2").textContent=(f.size/1024).toFixed(0)+" KB · siap dikirim";
  $("drop").classList.add("has");
 };
 var paid=$("paidbtn");
 if(paid)paid.onclick=async function(){
  if(!pay.proof){toast("Upload buktinya dulu ya");return}
  if(pay.busy)return;
  var ctx=window._checkoutCtx||{pc:[],ph:[],pg:[]};
  /* ada item cart -> bikin order sungguhan di server (PostgreSQL) */
  if(ctx.pc.length){
   pay.busy=true;paid.disabled=true;
   try{
    var fd=new FormData();
    fd.append("items",JSON.stringify(ctx.pc.map(function(c){return{product_id:c.pid,qty:c.qty}})));
    fd.append("proof",pay.proof);
    fd.append("payment_method","qris_mock");
    var res=await fetch("/api/checkout",{method:"POST",headers:{"Accept":"application/json"},body:fd});
    var out=await res.json().catch(function(){return{}});
    if(res.status===401){toast("Sesi habis, silakan login ulang");saveUserData();setSession(null);applySession();resetUserState();go("login");return}
    if(!res.ok){if(out.detail)console.error("Detail error checkout:",out.detail);toast(out.message||"Checkout gagal");return}
    pay.orderId=out.data.order_id;ORDER=out.data.order_id;cart=cart.filter(function(c){return !c.picked});saveUserData();pay={status:"pending",proof:null};toast("Bukti terkirim, menunggu verifikasi Admin");go("browse");return;
   }catch(err){toast("Error: "+err.message);return}
   finally{pay.busy=false;paid.disabled=false}
  }
  pay.status="verifying";toast("Bukti terkirim — menunggu verifikasi Admin");render();
 };
var sim=null;
 if(sim)sim.onclick=async function(){
  /* demo: tiru admin verifikasi di server (memicu trigger poin & gudang) */
  if(pay.orderId){
   try{
    var vr=await fetch("/api/orders/"+pay.orderId+"/mock-verify",{method:"POST",headers:{"Accept":"application/json"}});
    var vo=await vr.json().catch(function(){return{}});
    if(!vr.ok){toast(vo.message||"Verifikasi gagal");return}
   }catch(err){toast("Error: "+err.message);return}
  }
  pay.status="paid";
  var ctx=window._checkoutCtx||{pc:[],ph:[],pg:[]};
  var p=Math.floor(needPay/1000);
  if(p>0)ledger.push({d:"Order #PC-"+ORDER,n:p});
  ctx.pc.forEach(function(c){for(var q=0;q<c.qty;q++)holds.push({id:Date.now()+Math.random(),kind:"pc",c:c.pid,st:"stored",at:"hari ini",picked:false})});
  ctx.ph.forEach(function(h){h.picked=false;h.st="shipped"});
  ctx.pg.forEach(function(h){h.picked=false;h.st="shipped"});
  if(ctx.pc.length){cart=cart.filter(function(c){return !c.picked})}
  saveUserData();
  pay={status:"pending",proof:null};
  loadCatalogFromAPI(); /* stok baru dari database */
  toast("Paid! Poin +"+p+" · barang & freebie masuk gudang");
  go("locker");
 };
}

function openShipSheetLama(){
 var ids=pickedHolds().map(function(h){return h.oi}).filter(Boolean);
 if(!ids.length){toast("Pilih dulu barangnya");return}
 var s=session()||{};
 openSheet(
  '<div style="font-weight:800;font-size:19px;margin-bottom:4px">Minta kirim ('+ids.length+' barang)</div>'+
  '<div class="ss" style="margin-bottom:12px">Ongkir tetap Rp20.000, dicatat di paketmu.</div>'+
  '<div class="field"><label class="l">Alamat lengkap</label><input class="f" id="shAddr" maxlength="200" placeholder="Jalan, nomor, kecamatan"></div>'+
  '<div class="field"><label class="l">Kota</label><input class="f" id="shCity" maxlength="80" value="'+escHtml(s.city||"")+'" placeholder="mis. Medan"></div>'+
  '<div style="height:8px"></div><button type="button" class="btn full" id="shipGo">Kirim permintaan</button>'
 );
 var go1=$("shipGo");
 go1.onclick=async function(){
  var addr=($("shAddr").value||"").trim(),city=($("shCity").value||"").trim();
  if(!addr||!city){toast("Alamat dan kota wajib diisi");return}
  go1.disabled=true;
  try{
   var res=await fetch("/api/shipments",{method:"POST",headers:{"Accept":"application/json","Content-Type":"application/json"},body:JSON.stringify({order_item_ids:ids,address:addr,city:city,country:"Indonesia"})});
   var out=await res.json().catch(function(){return{}});
   if(res.status===401){closeSheet();toast("Sesi habis, silakan login ulang");return}
   if(!res.ok){toast(out.message||"Permintaan gagal");go1.disabled=false;return}
   closeSheet();
   toast("Permintaan kirim terkirim, kode "+out.data.claim_code);
   loadLockerFromAPI();
  }catch(err){
   toast("Error: "+err.message);go1.disabled=false;
  }
 };
}

/* ===== KIRIM LEWAT SHOPEE (menggantikan openShipSheet di atas) ===== */
function shopeeInfo(code){
 openSheet(
  '<div style="font-weight:800;font-size:19px;margin-bottom:4px">Satu langkah lagi di Shopee</div>'+
  '<div class="ss" style="margin-bottom:12px">Permintaan kirim sudah tercatat. Checkout produk pengiriman di Shopee LIL POCAS, lalu tulis kode klaim ini di kolom catatan pesanan:</div>'+
  '<div class="mono" style="font-size:22px;font-weight:800;text-align:center;margin:10px 0 14px">'+escHtml(code)+'</div>'+
  '<a class="btn full" href="https://id.shp.ee/63gzqCEi" target="_blank" rel="noopener" style="display:block;text-align:center;margin-bottom:8px">Buka Shopee LIL POCAS</a>'+
  '<button type="button" class="btn ghost full" data-sheet-close>Tutup</button>'
 );
}
function openShipSheet(){
 var ids=pickedHolds().map(function(h){return h.oi}).filter(Boolean);
 if(!ids.length){toast("Pilih dulu barangnya");return}
 var s=session()||{};
 openSheet(
  '<div style="font-weight:800;font-size:19px;margin-bottom:4px">Minta kirim ('+ids.length+' barang)</div>'+
  '<div class="ss" style="margin-bottom:12px">Mandiri: ongkir tetap Rp20.000. Shopee: ongkir Rp0 di sini, kamu bayar ongkirnya saat checkout di Shopee.</div>'+
  '<div class="field"><label class="l">Kirim lewat</label><select class="f" id="shChan"><option value="mandiri">Kurir mandiri (Rp20.000)</option><option value="shopee">Shopee (ongkir dibayar di Shopee)</option></select></div>'+
  '<div class="field"><label class="l">Alamat lengkap</label><input class="f" id="shAddr" maxlength="200" placeholder="Jalan, nomor, kecamatan"></div>'+
  '<div class="field"><label class="l">Kota</label><input class="f" id="shCity" maxlength="80" value="'+escHtml(s.city||"")+'" placeholder="mis. Medan"></div>'+
  '<div style="height:8px"></div><button type="button" class="btn full" id="shipGo">Kirim permintaan</button>'
 );
 var go1=$("shipGo");
 go1.onclick=async function(){
  var addr=($("shAddr").value||"").trim(),city=($("shCity").value||"").trim();
  var chan=$("shChan")?$("shChan").value:"mandiri";
  if(!addr||!city){toast("Alamat dan kota wajib diisi");return}
  go1.disabled=true;
  try{
   var res=await fetch("/api/shipments",{method:"POST",headers:{"Accept":"application/json","Content-Type":"application/json"},body:JSON.stringify({order_item_ids:ids,address:addr,city:city,country:"Indonesia",channel:chan})});
   var out=await res.json().catch(function(){return{}});
   if(res.status===401){closeSheet();toast("Sesi habis, silakan login ulang");return}
   if(!res.ok){toast(out.message||"Permintaan gagal");go1.disabled=false;return}
   loadLockerFromAPI();
   if(out.data&&out.data.channel==="shopee"){shopeeInfo(out.data.claim_code);return}
   closeSheet();
   toast("Permintaan kirim terkirim, kode "+out.data.claim_code);
  }catch(err){
   toast("Error: "+err.message);go1.disabled=false;
  }
 };
}

function doRequest(){
 if(!isLoggedIn){toast("Log in atau daftar dulu ya");return}
 var v=function(id){var e=document.getElementById(id);return e?e.value.trim():""};
 var body={member:v("wtbMember"),era:v("wtbEra"),version:v("wtbVer"),budget:v("wtbBud"),note:v("wtbNote")};
 if(body.budget==="")delete body.budget;
 fetch("/api/wtb",{method:"POST",headers:{"Accept":"application/json","Content-Type":"application/json"},body:JSON.stringify(body)})
 .then(function(r){return r.json().catch(function(){return {}})})
 .then(function(j){
  if(j&&j.status==="success"){toast("Request terkirim, admin akan hubungi lewat WhatsApp");go("me")}
  else{toast((j&&j.message)||"Request gagal dikirim")}
 }).catch(function(){toast("Request gagal, coba lagi")});
}
var RW=null,PTSBAL=null;
function loadFreebies(){
 fetch("/api/points",{headers:{"Accept":"application/json"}}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {ok:r.ok,j:j}})}).then(function(x){
  if(x.ok&&x.j&&x.j.data){
   PTSBAL=Number(x.j.data.balance||0);
   RW=(x.j.data.rewards||[]).map(function(w){return{id:Number(w.reward_id),name:escHtml(String(w.reward_name||"")),sub:escHtml(String(w.description||"hadiah unofficial")),code:escHtml(String(w.label_code||"GF")),cost:Number(w.points_cost),stock:Number(w.stock)}});
  }else{RW=[];toast("Gagal memuat freebies")}
  if(cur==="freebies")render(false);
 }).catch(function(){RW=[];toast("Gagal terhubung ke server");if(cur==="freebies")render(false)});
}
function openRedeemSheet(id){
 var r=(RW||[]).filter(function(x){return x.id===id})[0];
 if(!r)return;
 var s=session()||{};
 openSheet(
  '<div style="font-weight:800;font-size:19px;margin-bottom:4px">Tukar '+r.name+'</div>'+
  '<div class="ss" style="margin-bottom:12px">'+r.cost+' poin akan terpakai. Hadiah dikemas dan dikirim dari gudang.</div>'+
  '<div class="field"><label class="l">Alamat lengkap</label><input class="f" id="rdAddr" maxlength="200" placeholder="Jalan, nomor, kecamatan"></div>'+
  '<div class="field"><label class="l">Kota</label><input class="f" id="rdCity" maxlength="80" value="'+escHtml(s.city||"")+'" placeholder="mis. Medan"></div>'+
  '<div style="height:8px"></div><button type="button" class="btn full" id="rdGo">Tukar sekarang</button>'
 );
 var b=$("rdGo");
 b.onclick=async function(){
  var addr=($("rdAddr").value||"").trim(),city=($("rdCity").value||"").trim();
  if(!addr||!city){toast("Alamat dan kota wajib diisi");return}
  b.disabled=true;
  try{
   var res=await fetch("/api/redeem",{method:"POST",headers:{"Accept":"application/json","Content-Type":"application/json"},body:JSON.stringify({reward_id:id,address:addr,city:city})});
   var out=await res.json().catch(function(){return{}});
   if(res.status===401){closeSheet();toast("Sesi habis, silakan login ulang");return}
   if(!res.ok){toast(out.message||"Penukaran gagal");b.disabled=false;return}
   closeSheet();
   toast("Ditukar! Kode klaim "+out.data.claim_code);
   loadFreebies();
  }catch(err){
   toast("Error: "+err.message);b.disabled=false;
  }
 };
}
function openSoonSheet(){
 openSheet(
  '<div style="font-weight:800;font-size:19px;margin-bottom:4px">Coming soon</div>'+
  '<div class="ss" style="margin-bottom:14px">Belum ada grup lain yang buka di LIL POCAS. Usulin lewat Request WTB!</div>'+
  '<button type="button" class="btn full" data-go="req">Usul grup ini</button>'+
  '<div style="height:8px"></div>'+
  '<a class="btn wabtn full" style="text-decoration:none;display:block;margin-bottom:8px" href="'+WA+'?text='+encodeURIComponent("Halo Admin LIL POCAS, aku mau usul grup baru")+'" target="_blank">Tanya dulu via WhatsApp</a>'+
  '<button type="button" class="btn ghost full" data-sheet-close>Tutup</button>'
 );
}
/* ===== AKSES SELLER (DEMO) =====
   Satu akun, dua peran. Buyer -> seller wajib di-ACC admin dulu (submit link Shopee + sosmed).
   Mock: status disimpan di localStorage "pc_sellerapp_<username>".
   status: none -> pending -> approved | rejected   (ACC admin disimulasikan tombol [Demo])
   Production: pindah ke DB (users.seller_status) + middleware di route /seller. */
var esc=escHtml;
function sellerKey(){var s=session();return s?"pc_sellerapp_"+s.username:null}
var DEMO_USER="rin_enha";
var DEMO_SELLER={status:"approved",shopee:"https://shopee.co.id/rin_demo_shop",ig:"@rin_enha",tt:"",note:"Akun demo",at:0,decidedAt:0};
/* akun demo SELALU buyer + seller (di-ACC), walau localStorage-nya sisa data pengajuan lama */
function sellerApp(){var k=sellerKey();if(!k)return {status:"none"};
 var s=session();
 if(s&&String(s.username).toLowerCase()===DEMO_USER){var d=JSON.parse(JSON.stringify(DEMO_SELLER));d.at=d.decidedAt=Date.now();lsSet(k,JSON.stringify(d));return d}
 try{return JSON.parse(lsGet(k)||"null")||{status:"none"}}catch(e){return {status:"none"}}}
function sellerAppSave(x){var k=sellerKey();if(k)lsSet(k,JSON.stringify(x))}
function goSeller(){window.location.href="/seller"}
function sellerStatusText(){
 var st=sellerApp().status;
 return st==="approved"?"Buka ›":st==="pending"?"Menunggu ACC":st==="rejected"?"Ditolak · ajukan lagi":"Ajukan";
}
function openSellerSheet(){
 if(!isLoggedIn){toast("Log in atau daftar dulu ya");return}
 var x=sellerApp();
 if(x.status==="approved"){goSeller();return}
 var wa='<a class="btn wabtn full" style="text-decoration:none;margin-bottom:8px" href="'+WA+'?text='+encodeURIComponent("Halo Admin LIL POCAS, aku mau tanya soal pengajuan seller (@"+USER+")")+'" target="_blank">Tanya Admin via WhatsApp</a>';
 if(x.status==="pending"){
  openSheet(
   '<div style="font-weight:800;font-size:19px;margin-bottom:4px">Pengajuan seller terkirim</div>'+
   '<div style="margin-bottom:10px"><span class="verbadge">MENUNGGU ACC ADMIN</span></div>'+
   '<div class="ss" style="margin-bottom:10px">Admin lagi ngecek toko Shopee dan sosmed kamu. Biasanya 1–2 hari. Kalau udah di-ACC, tombol Seller langsung kebuka.</div>'+
   '<div class="panel" style="box-shadow:none;background:var(--bg2);padding:6px 14px;margin-bottom:12px">'+
   '<div class="kv"><span>Shopee</span><b style="word-break:break-all">'+esc(x.shopee)+'</b></div>'+
   (x.ig?'<div class="kv"><span>Instagram</span><b>'+esc(x.ig)+'</b></div>':'')+
   (x.tt?'<div class="kv"><span>TikTok</span><b>'+esc(x.tt)+'</b></div>':'')+
   '</div>'+wa+
   '<button type="button" class="btn ghost full" data-sheet-close>Tutup</button>');
  return;
 }
 var rej=(x.status==="rejected")
  ?'<div class="pink-panel" style="padding:12px 16px;margin-bottom:12px"><div class="ss"><b>Pengajuan sebelumnya ditolak.</b> '+esc(x.reason||"Silakan cek lagi datanya.")+'</div></div>':'';
 openSheet(
  '<div style="font-weight:800;font-size:19px;margin-bottom:4px">Jadi Seller</div>'+
  '<div class="ss" style="margin-bottom:12px">Akun kamu tetap yang sama, nggak perlu login lagi. Buat jadi seller, admin perlu ngecek toko kamu dulu.</div>'+rej+
  '<div class="field"><label class="l">Link toko Shopee *</label><input class="f" id="slShopee" placeholder="https://shopee.co.id/nama_toko" autocomplete="off" value="'+esc(x.shopee||"")+'"></div>'+
  '<div class="field"><label class="l">Instagram</label><input class="f" id="slIg" placeholder="@username atau link" autocomplete="off" value="'+esc(x.ig||"")+'"></div>'+
  '<div class="field"><label class="l">TikTok</label><input class="f" id="slTt" placeholder="@username atau link" autocomplete="off" value="'+esc(x.tt||"")+'"></div>'+
  '<div class="field"><label class="l">Catatan (opsional)</label><textarea class="f" id="slNote" rows="2" placeholder="Mis. jual pc ENHYPEN sejak 2023">'+esc(x.note||"")+'</textarea></div>'+
  '<p class="fine">Minimal isi satu sosmed (Instagram atau TikTok) biar admin bisa cocokin identitas kamu.</p>'+
  '<button type="button" class="btn full" id="doSellerApply" style="margin-bottom:8px">Kirim pengajuan</button>'+
  '<button type="button" class="btn ghost full" data-sheet-close>Tutup</button>');
}
function doSellerApply(){
 var sh=($("slShopee").value||"").trim(),ig=($("slIg").value||"").trim(),tt=($("slTt").value||"").trim(),note=($("slNote").value||"").trim();
 var okShop=/(^|\/\/|\.)(shopee\.[a-z.]+|shp\.ee)(\/|$)/i.test(sh)&&sh.length>=12;
 $("slShopee").classList.toggle("err",!okShop);
 $("slIg").classList.remove("err");$("slTt").classList.remove("err");
 if(!okShop){toast("Isi link toko Shopee yang valid ya");return}
 if(!ig&&!tt){$("slIg").classList.add("err");$("slTt").classList.add("err");toast("Isi minimal satu sosmed ya");return}
 sellerAppSave({status:"pending",shopee:sh,ig:ig,tt:tt,note:note,at:Date.now()});
 closeSheet();render(false);toast("Pengajuan terkirim — nunggu ACC Admin");
}
/* [DEMO] simulasi keputusan admin — hapus pas production */
function simSeller(act){
 var x=sellerApp();if(x.status!=="pending")return;
 if(act==="approve"){x.status="approved";x.decidedAt=Date.now();sellerAppSave(x);closeSheet();render(false);toast("Di-ACC admin! Tombol Seller sekarang aktif")}
 else{x.status="rejected";x.reason="Link toko belum bisa diverifikasi.";x.decidedAt=Date.now();sellerAppSave(x);closeSheet();render(false);toast("Pengajuan ditolak — bisa diajukan ulang")}
}

/* ===== FOTO PROFIL (shared buyer + seller) =====
   Satu akun, satu foto: disimpan di localStorage "pc_avatar_<username>" sebagai data URL JPEG
   (dipotong persegi & di-resize 256px biar ringan). Halaman /seller baca key yang sama.
   Production: upload ke server/storage (mis. POST /api/profile/avatar) dan simpan URL-nya di users.avatar_url. */
function avKey(u){return "pc_avatar_"+u}
function avGet(u){var v=lsGet(avKey(u));return (v&&/^data:image\/(jpeg|png|webp);base64,/.test(v))?v:""}
function avCoin(u,fallback,style){
 var a=avGet(u);
 return '<div class="coin" style="'+(style||"")+(a?";padding:0;overflow:hidden":"")+'">'+
  (a?'<img src="'+a+'" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block">':fallback)+'</div>';
}
function avWrap(u,fallback,style){
 return '<button type="button" data-avatar title="Ganti foto profil" aria-label="Ganti foto profil" style="position:relative;flex:none;border:0;background:none;padding:0;margin:0;cursor:pointer;color:inherit;font:inherit">'+avCoin(u,fallback,style)+
  '<span style="position:absolute;right:-2px;bottom:-2px;width:20px;height:20px;border-radius:50%;background:var(--ink);color:#fff;border:2px solid #fff;display:grid;place-items:center"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></span></button>';
}
function openAvatarSheet(){
 if(!isLoggedIn)return;
 var has=!!avGet(USER);
 openSheet(
  '<div style="font-weight:800;font-size:19px;margin-bottom:4px">Foto profil</div>'+
  '<div class="ss" style="margin-bottom:14px">Satu foto buat akun buyer dan seller kamu.</div>'+
  '<div style="display:flex;justify-content:center;margin-bottom:16px">'+avCoin(USER,I.user,"width:96px;height:96px")+'</div>'+
  '<input type="file" id="avFile" accept="image/*" style="display:none">'+
  '<button type="button" class="btn full" data-avpick style="margin-bottom:8px">'+(has?"Ganti foto":"Pilih foto")+'</button>'+
  (has?'<button type="button" class="btn ghost full" data-avdel style="margin-bottom:8px">Hapus foto</button>':'')+
  '<p class="fine" style="text-align:center;margin:4px 0 12px">JPG, PNG, atau WebP. Otomatis dipotong persegi.</p>'+
  '<button type="button" class="btn ghost full" data-sheet-close>Tutup</button>');
}
function avProcess(file,done){
 if(!file)return;
 if(!/^image\//.test(file.type)){toast("Pilih file gambar ya");return}
 if(file.size>10*1024*1024){toast("Fotonya kegedean, maksimal 10 MB");return}
 var fr=new FileReader();
 fr.onerror=function(){toast("Foto gagal dibaca, coba lagi")};
 fr.onload=function(){
  var img=new Image();
  img.onerror=function(){toast("Foto nggak bisa dibuka, coba file lain")};
  img.onload=function(){
   var S=256,c=document.createElement("canvas"),w=img.naturalWidth,h=img.naturalHeight,m=Math.min(w,h),x;
   c.width=c.height=S;x=c.getContext("2d");
   x.fillStyle="#fff";x.fillRect(0,0,S,S);
   x.drawImage(img,(w-m)/2,(h-m)/2,m,m,0,0,S,S);
   done(c.toDataURL("image/jpeg",.85));
  };
  img.src=fr.result;
 };
 fr.readAsDataURL(file);
}
function avSave(dataUrl){lsSet(avKey(USER),dataUrl);closeSheet();render(false);toast("Foto profil diperbarui")}
function avDelete(){lsDel(avKey(USER));closeSheet();render(false);toast("Foto profil dihapus")}

function bindAuth(){
 var doReg=$("doSignup");
 if(doReg)doReg.onclick=async function(){
  try{
   var user=($("suUser").value||"").trim().toLowerCase();
   var email=($("suEmail").value||"").trim().toLowerCase();
   var pass=$("suPass").value||"",pass2=$("suPass2").value||"";
   var name=($("suName").value||"").trim(),city=($("suCity").value||"").trim();
   $("suUserErr").style.display="none";$("suEmailErr").style.display="none";
   $("suUser").classList.remove("err");$("suEmail").classList.remove("err");
   if(!user||!/^[a-z0-9_]{3,20}$/.test(user)){toast("Username: 3-20 huruf/angka/underscore");$("suUser").classList.add("err");return}
   if(!/^\S+@\S+\.\S+$/.test(email)){toast("Format email salah");$("suEmail").classList.add("err");return}
   if(pass.length<6){toast("Password minimal 6 karakter");return}
   if(pass!==pass2){toast("Password nggak sama");return}
   var response=await fetch("/api/register",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},
    body:JSON.stringify({username:user,email:email,password:pass,full_name:name,city:city})});
   var result=await response.json();
   if(!response.ok){
    if(result.errors){
     if(result.errors.username){$("suUserErr").style.display="block";$("suUser").classList.add("err")}
     if(result.errors.email){$("suEmailErr").style.display="block";$("suEmail").classList.add("err")}
    }
    toast(result.message||"Registrasi gagal");return;
   }
   toast("Akun berhasil dibuat: "+result.data.username);
   go("login");
  }catch(err){toast("Error: "+err.message)}
 };
 var doLog=$("doLogin");
 if(doLog)doLog.onclick=async function(){
  try{
   var username=($("liUser").value||"").trim().toLowerCase();
   var password=$("liPass").value||"";
   $("liErr").style.display="none";$("liUser").classList.remove("err");$("liPass").classList.remove("err");
   if(!username||!password){$("liErr").style.display="block";return}
   var response=await fetch("/api/login",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},
    body:JSON.stringify({login:username,password:password})});
   var result=await response.json();
   if(!response.ok){$("liErr").style.display="block";$("liUser").classList.add("err");$("liPass").classList.add("err");return}
   var user={user_id:result.data.user_id,username:result.data.username,email:result.data.email,full_name:result.data.full_name,city:result.data.city,role_id:result.data.role_id};
   saveUserData();resetUserState();setSession(user);applySession();loadUserData();
   toast("Selamat datang lagi, "+USER+"!");
   var roleHome={2:"/seller",3:"/admin",4:"/warehouse"};
   if(roleHome[user.role_id]){window.location.href=roleHome[user.role_id];return}
   go("browse");
  }catch(err){toast("Error: "+err.message)}
 };
 var demo=$("demoLogin");
 if(demo)demo.onclick=function(){toast("Login demo tidak menggunakan akun PostgreSQL. Gunakan login akun terdaftar.")};
}
function doLogout(){PTSBAL=null;RW=null;
 saveUserData();
 fetch("/api/logout",{method:"POST",headers:{"Accept":"application/json"}}).catch(function(){});
 setSession(null);applySession();resetUserState();
 pay={status:"pending",proof:null};
 toast("Udah keluar. Sampai jumpa!");
 go("landing");
}


document.addEventListener("click",function(e){
 var t=e.target;
 if(t.closest("[data-reload-catalog]")){loadCatalogFromAPI();return}
 if(t.closest("[data-avatar]")){openAvatarSheet();return}
 if(t.closest("[data-avpick]")){var af=$("avFile");if(af)af.click();return}
 if(t.closest("[data-avdel]")){avDelete();return}
 if(t.closest("[data-sellerbtn]")){openSellerSheet();return}
 if(t.closest("#doSellerApply")){doSellerApply();return}
 var ssm=t.closest("[data-sellersim]");
 if(ssm){simSeller(ssm.getAttribute("data-sellersim"));return}
 if(t.closest("#fopen")||t.closest("#openf2")){openFilterModal();return}
 if(t.closest("#fclose")){closeFilterModal();return}
 if(t.id==="fmodal"){closeFilterModal();return}
 if(t.closest("#fapply")){applyFilter();return}
 if(t.closest("#freset")){FDraft={m:new Set(),e:new Set(),o:new Set(),c:new Set(),t:"",p:"",av:false};renderFilterBody();return}
 var dsg=t.closest("[data-dseg]");
 if(dsg){FDraft.t=dsg.getAttribute("data-dseg");renderFilterBody();return}
 var dfm=t.closest("[data-dfm]");
 if(dfm){var dm=dfm.getAttribute("data-dfm");FDraft.m.has(dm)?FDraft.m.delete(dm):FDraft.m.add(dm);renderFilterBody();return}
 var dfe=t.closest("[data-dfe]");
 if(dfe){var de=dfe.getAttribute("data-dfe");FDraft.e.has(de)?FDraft.e.delete(de):FDraft.e.add(de);renderFilterBody();return}
 var dfo=t.closest("[data-dfo]");
 if(dfo){var dO=dfo.getAttribute("data-dfo");FDraft.o.has(dO)?FDraft.o.delete(dO):FDraft.o.add(dO);renderFilterBody();return}
 var dfc=t.closest("[data-dfc]");
 if(dfc){var dc=dfc.getAttribute("data-dfc");FDraft.c.has(dc)?FDraft.c.delete(dc):FDraft.c.add(dc);renderFilterBody();return}
 var dfp=t.closest("[data-dfp]");
 if(dfp){var dp=dfp.getAttribute("data-dfp");FDraft.p=(FDraft.p===dp)?"":dp;renderFilterBody();return}

 if(t.closest("[data-freset]")){F={m:new Set(),e:new Set(),o:new Set(),c:new Set(),t:"",p:"",av:false};SRTV="new";render();return}
 var sg2=t.closest("[data-soon-group]");
 if(sg2){openSoonSheet();return}
 if(t.closest("[data-wait]")){toast("Oke, ditungguin di gudang dulu");return}
 if(t.closest("[data-logout]")){doLogout();return}
  if(t.closest("#shipPick")){openShipSheet();return}
 if(t.closest("#goqris")){doCheckout();return}
 var pcK=t.closest("[data-pickcart]");
 if(pcK){var ci=+pcK.getAttribute("data-pickcart");if(cart[ci]){cart[ci].picked=!cart[ci].picked;saveUserData();render(false)}return}
 var phK=t.closest("[data-pickhold]");
 if(phK){var hi=+phK.getAttribute("data-pickhold");if(holds[hi]){holds[hi].picked=!holds[hi].picked;saveUserData();render(false)}return}
 var seg=t.closest("[data-seg]");
 if(seg){F.t=seg.getAttribute("data-seg");render();return}
 var fm=t.closest("[data-fm]");
 if(fm){var v1=fm.getAttribute("data-fm");F.m.has(v1)?F.m.delete(v1):F.m.add(v1);render();return}
 var fo=t.closest("[data-fopt]");
 if(fo){var v2=fo.getAttribute("data-fopt");F.e.has(v2)?F.e.delete(v2):F.e.add(v2);render();return}
 var fp=t.closest("[data-fp]");
 if(fp){var v3=fp.getAttribute("data-fp");F.p=(F.p===v3)?"":v3;render();return}
 if(t.closest("[data-sheet-close]")){closeSheet();return}
 if(t.id==="sheet"){closeSheet();return}
 var sv=t.closest("[data-save]");
 if(sv){var arr=Array.from(wish.entries()),idx=+sv.getAttribute("data-save");
  if(arr[idx]){var wid=arr[idx][0],wc=CARDS.find(function(x){return x.id===wid});
   wish.set(wid,Math.min(wc.price,(arr[idx][1]||0)+10000));saveUserData();toast("Nabung +10rb");render(false)}return}
 var rd2=t.closest("[data-redeem]");if(rd2){openRedeemSheet(+rd2.getAttribute("data-redeem"));return}var rd=t.closest("[data-redeem]");
 if(rd){var r=REWARDS.find(function(x){return x.id===+rd.getAttribute("data-redeem")});
  if(r){if(pts()<r.cost){toast("Poinnya belum cukup")}else if(r.stock<1){toast("Stoknya habis")}else{
   r.stock--;ledger.push({d:"Freebie: "+r.name,n:-r.cost});
   holds.push({id:Date.now(),kind:"gift",rid:r.id,st:"stored",at:"hari ini",picked:true});
   saveUserData();toast("Ditukar! "+r.name+" masuk gudang");render(false)}}return}
 var del=t.closest("[data-del]");
 if(del){var di=+del.getAttribute("data-del");cart.splice(di,1);saveUserData();render(false);return}
 var w=t.closest("[data-wish]");
 if(w){if(!isLoggedIn){toast("Log in atau daftar dulu ya");return}
  var id=+w.getAttribute("data-wish");
  if(wish.has(id)){wish.delete(id);toast("Dihapus dari wishlist")}else{wish.set(id,0);toast("Masuk wishlist")}
  saveUserData();render(false);return}
 var ru=t.closest("[data-reup]");
 if(ru){REUP_ID=+ru.getAttribute("data-reup");var rf=document.getElementById("reupFile");if(rf)rf.click();return}
 var sub=t.closest("[data-submitreq]");
 if(sub){doRequest();return}
 var grab=t.closest("[data-grab]");
 var g=t.closest("[data-go]");
 if(grab){if(!isLoggedIn){toast("Log in atau daftar dulu ya");return}
  var gid=+grab.getAttribute("data-grab");
  if(cart.some(function(x){return x.pid===gid})){toast("Udah di cart")}
  else{
   if(cartTotalQty()>=CART_MAX){toast("Cart penuh — maksimal "+CART_MAX+" item");return}
   cart.push({pid:gid,qty:1,picked:true});toast("Masuk cart")}
  saveUserData();
  if(g&&g.getAttribute("data-go")!=="detail"){go(g.getAttribute("data-go"))}else{render(false)}
  return}
 if(g){var dest=g.getAttribute("data-go");
  var needLogin=["cart","locker","freebies","me","wish","qris","req","detail"];
  if(!isLoggedIn&&needLogin.indexOf(dest)>=0){toast("Log in atau daftar dulu ya");return}
  if(g.getAttribute("data-id"))detailId=+g.getAttribute("data-id");
  go(dest)}
});

document.addEventListener("change",function(e){
 if(e.target.id==="reupFile"){var rf2=e.target.files&&e.target.files[0];e.target.value="";doReupload(rf2);return}
 if(e.target.id==="avFile"){var af=e.target.files&&e.target.files[0];e.target.value="";avProcess(af,avSave);return}
 if(e.target.id==="dfav"){FDraft.av=e.target.checked;renderFilterBody();return}
 if(e.target.id==="srt"){SRTV=e.target.value;render();return}
 if(e.target.id==="fav"){F.av=e.target.checked;render();return}
});

document.addEventListener("input",function(e){
 if(e.target.id!=="catalogSearch")return;
 var input=e.target,start=input.selectionStart,end=input.selectionEnd;
 SEARCH_TERM=input.value;
 if(cur!=="browse")cur="browse";
 render();
 var next=$("catalogSearch");
 if(next){next.focus();try{next.setSelectionRange(start,end)}catch(err){}}
});

document.addEventListener("scroll",function(e){
 var sc=e.target;
 if(!(sc instanceof HTMLElement)||!sc.classList.contains("btrack"))return;
 var wrap=sc.closest(".banners");if(!wrap)return;
 var dots=wrap.querySelectorAll(".bdots i");
 var i=Math.round(sc.scrollLeft/sc.clientWidth);
 dots.forEach(function(x,j){x.classList.toggle("on",j===i)});
},true);

render();
loadCatalogFromAPI();
/* pesan dari /seller kalau akses ditolak (belum login / belum di-ACC) */
(function(){var f=lsGet("pc_flash");if(f){lsDel("pc_flash");setTimeout(function(){toast(f)},300)}})();