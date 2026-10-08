"use strict";
var $=function(id){return document.getElementById(id)};
var WA="https://wa.me/6285101404626";
var CART_MAX=100;

var MEM={};
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return (k in MEM)?MEM[k]:null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){MEM[k]=v}}
function lsDel(k){try{localStorage.removeItem(k)}catch(e){delete MEM[k]}}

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
 backIco:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>'
};

var CARDS=[
 {id:11,g:"ENHYPEN",m:"Heeseung",era:"Romance: Untold",ec:"ROM",ver:"Weverse POB",org:"KR",cond:"mint",type:"official",price:85000,consign:false,stock:1},
 {id:12,g:"ENHYPEN",m:"Jungwon",era:"Dark Blood",ec:"DBL",ver:"Fansign",org:"KR",cond:"very_good",type:"official",price:210000,consign:true,stock:1},
 {id:13,g:"ENHYPEN",m:"Ni-ki",era:"Orange Blood",ec:"ORB",ver:"JP Ver.",org:"JP",cond:"mint",type:"official",price:65000,consign:false,stock:1},
 {id:14,g:"ENHYPEN",m:"Sunghoon",era:"Manifesto: Day 1",ec:"MAN",ver:"Broadcast",org:"KR",cond:"near_mint",type:"official",price:150000,consign:true,stock:1},
 {id:15,g:"ENHYPEN",m:"Jake",era:"Dimension: Answer",ec:"DIM",ver:"Weverse",org:"CN",cond:"very_good",type:"official",price:75000,consign:false,stock:1},
 {id:16,g:"ENHYPEN",m:"Sunoo",era:"Border: Day One",ec:"BDO",ver:"Pre-order benefit",org:"KR",cond:"good",type:"official",price:120000,consign:true,stock:1},
 {id:17,g:"ENHYPEN",m:"Jay",era:"Desire: Unleash",ec:"DES",ver:"US Target",org:"WEST",cond:"mint",type:"official",price:95000,consign:false,stock:1},
 {id:18,g:"ENHYPEN",m:"OT7",era:"Romance: Untold",ec:"ROM",ver:"JP Lucky Draw",org:"JP",cond:"mint",type:"official",price:180000,consign:true,stock:1},
 {id:19,g:"ENHYPEN",m:"Heeseung",era:"Dark Blood",ec:"DBL",ver:"Weverse Gift",org:"KR",cond:"near_mint",type:"official",price:135000,consign:false,stock:1},
 {id:20,g:"ENHYPEN",m:"Sunoo",era:"Fate Tour",ec:"FAT",ver:"Fanmade",org:"ID",cond:"mint",type:"unofficial",price:30000,consign:true,stock:3},
 {id:21,g:"ENHYPEN",m:"Sunghoon",era:"Sweet Venom",ec:"SVE",ver:"Fanmade",org:"ID",cond:"mint",type:"unofficial",price:35000,consign:false,stock:2}
];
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
var rp=function(n){return "Rp"+n.toLocaleString("id-ID")};
var rnd5=function(){var s="ABCDEFGHJKMNPQRSTUVWXYZ23456789",r="",i;for(i=0;i<5;i++)r+=s[Math.floor(Math.random()*s.length)];return r};

function loadUsers(){var u=null;try{u=JSON.parse(lsGet("pc_users")||"null")}catch(e){u=null}
 if(!u||!u.length){u=[{username:"rin_enha",email:"rin@demo.id",pass:"demo123",full_name:"Rin Demo",city:"Medan"}];lsSet("pc_users",JSON.stringify(u))}return u}
function saveUsers(l){lsSet("pc_users",JSON.stringify(l))}
function session(){try{return JSON.parse(lsGet("pc_session")||"null")}catch(e){return null}}
function setSession(u){u?lsSet("pc_session",JSON.stringify({username:u.username,full_name:u.full_name||"",city:u.city||""})):lsDel("pc_session")}

var isLoggedIn=false,USER="engene",CLAIM="ENG-XXXXX";
function applySession(){var s=session();isLoggedIn=!!s;USER=s?s.username:"engene";CLAIM=USER.slice(0,3).toUpperCase()+"-"+rnd5()}
applySession();

var holds=[],ships=[],cart=[],wish=new Map(),ledger=[];
function loadUserData(){
 var u=session();
 if(!u){holds=[];ships=[];cart=[];wish=new Map();ledger=[];return}
 var d=null;try{d=JSON.parse(lsGet("pc_data_"+u.username)||"null")}catch(e){d=null}
 if(d&&d.holds){holds=d.holds;ships=d.ships||[];cart=d.cart||[];wish=new Map(d.wish||[]);ledger=d.ledger||[]}
 else{
  holds=[{id:1,kind:"pc",c:11,st:"stored",at:"15 Sep",picked:true},{id:2,kind:"pc",c:13,st:"stored",at:"15 Sep",picked:true},{id:3,kind:"pc",c:15,st:"stored",at:"14 Sep",picked:false},{id:4,kind:"pc",c:12,st:"in_transit",at:"16 Sep",picked:false}];
  ships=[{code:"SPX-4471",cards:[11,13,15],steps:[["Dibayar via QRIS","12 Sep, 14:02",1],["Masuk warehouse","15 Sep · 3 kartu discan",1],["Checkout pengiriman dibuat","16 Sep · "+CLAIM,1],["Dikemas & diserahkan kurir","17 Sep · SPX-4471",1],["Sampai di Medan","19 Sep",1]]}];
  cart=[{pid:20,qty:1,picked:true}];
  wish=new Map([[12,45000],[17,0]]);
  ledger=[{d:"Order #PC-2071",n:80},{d:"Order #PC-2019",n:88},{d:"Freebie: Set Stiker ENHYPEN",n:-100}];
  saveUserData();
 }
}
function saveUserData(){var u=session();if(!u)return;lsSet("pc_data_"+u.username,JSON.stringify({holds:holds,ships:ships,cart:cart,wish:Array.from(wish.entries()),ledger:ledger}))}
loadUserData();

var ORDER=2091,pay={status:"pending",proof:null},needPay=0;

var pts=function(){return ledger.reduce(function(a,b){return a+b.n},0)};
var pickedCart=function(){return cart.filter(function(c){return c.picked})};
var pickedHolds=function(){return holds.filter(function(h){return h.kind==="pc"&&h.picked&&h.st==="stored"})};
var pickedGifts=function(){return holds.filter(function(h){return h.kind==="gift"&&h.picked&&h.st==="stored"})};
var sum=function(){return pickedCart().reduce(function(a,c){var p=CARDS.find(function(x){return x.id===c.pid});return a+(p?p.price*c.qty:0)},0)};
var cartTotalQty=function(){return cart.reduce(function(a,c){return a+c.qty},0)};

var app=$("app"),hdr=$("hdr"),tabbar=$("tabbar");
var cur="landing",detailId=11;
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
 hdr.innerHTML='<header><div class="hd"><div class="logo" data-go="landing"><span>LIL</span><b>POCAS</b></div><div class="search" data-go="browse">'+I.search+'<span>Cari pc, era, atau kode barang</span></div><div class="icons"><button type="button" class="ibtn" data-go="browse" title="Katalog">'+I.grid+"</button>"+authBtns+"</div></div></header>";
 renderTabs();
}

function tile(c){
 var inC=cart.some(function(x){return x.pid===c.id}),h=wish.has(c.id);
 var priceHtml=isLoggedIn?rp(c.price):'<span style="font-size:10px;color:var(--ink2)">Login</span>';
 var plusBtn=isLoggedIn?'<button type="button" class="plus" data-grab="'+c.id+'" '+(inC?"disabled":"")+">+</button>":"";
 return '<article class="card" data-go="detail" data-id="'+c.id+'">'+
  '<div class="thumb"><span>foto kartu</span>'+
   '<span class="heart '+(h?"on":"")+'" data-wish="'+c.id+'">'+I.heartF+"</span></div>"+
  '<div class="cb"><div class="gname">'+c.g+'</div><div class="mname">'+c.m+'</div><div class="era2">'+c.era+'</div>'+
  '<div class="badges"><span class="tag">'+CL[c.cond]+'</span><span class="tag ghosty">'+c.org+"</span></div>"+
  '<div class="cbrow"><span class="price">'+priceHtml+"</span>"+plusBtn+"</div></div></article>";
}

function filtered(){
 var a=CARDS.slice();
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
 var pop=[CARDS[1],CARDS[3],CARDS[0],CARDS[7]].map(tile).join("");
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
 '<button type="button" class="btn ghost sm full" id="demoLogin" style="margin-top:10px">Masuk sebagai demo (rin_enha)</button>'+
 '<p class="center" style="margin-top:12px">Belum punya akun? <button type="button" class="btn link" data-go="signup">Daftar</button></p>'+
 '</div></div></div>';
};

V.browse=function(){
 var a=filtered();
 var tiles=a.map(tile).join("")||'<div class="panel" style="grid-column:1/-1"><div class="empty">Nggak ada yang cocok.<div style="height:12px"></div><button type="button" class="btn sm ghost" id="openf2">Ubah filter</button></div></div>';
 var rail=CARDS.slice().sort(function(x,y){return y.id-x.id}).slice(0,5).map(tile).join("");
 var n=fCount();
 return bannerHtml()+
 '<div class="pagehead" style="margin-top:16px"><h1>Katalog</h1><span class="c">'+a.length+' kartu</span><span class="spacer"></span>'+
 '<select class="btn ghost sm" id="srt"><option value="new"'+(SRTV==="new"?" selected":"")+'>Terbaru</option><option value="asc"'+(SRTV==="asc"?" selected":"")+'>Harga terendah</option><option value="desc"'+(SRTV==="desc"?" selected":"")+'>Harga tertinggi</option></select>'+
 '<button type="button" class="btn '+(n?"pinkb":"ghost")+' sm" id="fopen" style="display:flex;align-items:center;gap:7px">'+I.filter+"Filter"+(n?'<span class="fbadge" style="margin:0 0 0 4px">'+n+"</span>":"")+"</button></div>"+
 '<div class="gstrip"><button type="button" class="pill on">ENHYPEN</button>'+soonPills()+"</div>"+
 '<div class="railhead"><h2 style="margin:0">Baru masuk</h2><span class="ss">geser buat liat</span></div><div class="hscroll">'+rail+"</div>"+
 '<div class="grid">'+tiles+"</div>";
};

V.detail=function(){
 var c=CARDS.find(function(x){return x.id===detailId});if(!c)return V.browse();
 var inC=cart.some(function(x){return x.pid===c.id}),h=wish.has(c.id);
 return '<button type="button" class="back" data-go="browse" aria-label="Kembali">'+I.backIco+"</button>"+
 '<div class="detail"><div class="img"><div><div class="big" id="zoomImg">foto kartu</div>'+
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
  body='<div style="text-align:center;padding:20px"><div class="verbadge">MENUNGGU VERIFIKASI ADMIN</div><div style="font-size:22px;font-weight:800;margin-top:12px">'+rp(needPay)+'</div><div class="ss" style="margin-top:6px">Bukti kamu udah masuk.</div><div style="height:14px"></div><button type="button" class="btn ghost sm" id="simverify">[Demo] Simulasi Admin verify</button></div>';
 }else{
  body='<div class="qr">kode QRIS</div><div style="font-size:22px;font-weight:800;margin-top:15px">'+rp(needPay)+'</div><div class="ss">Berlaku 15 menit</div><div style="height:14px"></div>'+
  '<label class="drop" id="drop"><input type="file" id="proofFile" accept="image/png,image/jpeg,image/webp">'+
  '<div id="dropIc" style="font-size:22px;margin-bottom:4px">Klik / tap di sini</div>'+
  '<div id="dropT1" style="font-size:13px;font-weight:700">Upload bukti pembayaran</div>'+
  '<div id="dropT2" style="font-size:11.5px;color:var(--ink2);margin-top:2px">JPG, PNG, atau WebP · maksimal 2MB</div></label>'+
  '<div style="height:14px"></div><button type="button" class="btn full" id="paidbtn">Kirim Bukti Pembayaran</button>'+
  '<p class="fine" style="margin:12px 0 0">Status setelah ini: <b>menunggu verifikasi Admin</b>.</p>';
 }
 var listHtml=picked.map(function(c){var p=CARDS.find(function(x){return x.id===c.pid});return '<div class="kv"><span>'+p.m+" · "+p.era+(c.qty>1?" ×"+c.qty:"")+'</span><b>'+rp(p.price*c.qty)+"</b></div>"}).join("");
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
 var p=pts(),rows="";
 REWARDS.forEach(function(r){var can=p>=r.cost&&r.stock>0;rows+='<div class="rew"><div class="ric">'+r.code+'</div><div class="grow"><div class="mname">'+r.name+'</div><div class="ss">'+r.sub+'</div><div class="badges" style="margin-top:5px"><span class="tag">'+r.cost+' poin</span><span class="tag ghosty">stok '+r.stock+'</span></div></div><button type="button" class="btn sm '+(can?"":"ghost")+'" data-redeem="'+r.id+'" '+(can?"":"disabled")+">Tukar</button></div>"});
 return '<div class="pagehead"><h1>Freebies</h1><span class="c">item unofficial buatan kami</span></div><div class="split"><div><div class="pink-panel" style="display:flex;align-items:center;gap:13px;margin-bottom:14px"><div class="coin">'+p+'</div><div style="flex:1"><h2 style="margin:0">Poin kamu</h2><div class="ss">Tiap Rp1.000 belanja = 1 poin</div></div></div><div class="bar" style="margin:0 0 6px"><i data-w="'+(p%100)+'"></i></div><div class="ss" style="margin-bottom:16px">'+(p%100)+" / 100 poin ke tukaran berikutnya</div>"+rows+'</div><div class="stick"><div class="pink-panel"><h2>Begini caranya</h2><div class="steps"><div class="step"><span class="sdot on"></span><div><div class="st">Kumpul poin</div><div class="ss">otomatis masuk tiap order lunas</div></div></div><div class="step"><span class="sdot"></span><div><div class="st">Tukar freebie</div><div class="ss">langsung masuk gudang kamu</div></div></div><div class="step"><span class="sdot"></span><div><div class="st">Pilih di gudang</div><div class="ss">gabung sama kartu lain buat dikirim</div></div></div><div class="step"><span class="sdot"></span><div><div class="st">Terima</div><div class="ss">ikut pengiriman berikutnya</div></div></div></div><p class="fine" style="margin:12px 0 0">Freebie yang sudah ditukar langsung nonggong di tab Gudang.</p></div></div></div>';
};

V.locker=function(){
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

V.me=function(){
 var p=pts(),s=session();
 return '<div class="pagehead"><h1>Akun</h1></div>'+
 '<div class="pink-panel" style="display:flex;align-items:center;gap:13px;margin-bottom:14px"><div class="coin" style="width:56px;height:56px">'+I.user+'</div>'+
 '<div style="flex:1"><h2 style="margin:0">'+USER+'</h2><div class="ss">'+((s&&s.full_name)?s.full_name+" · ":"")+"Verified ENGENE</div></div>"+
 '<button type="button" class="btn ghost sm" data-logout>Log Out</button></div>'+
 '<div class="panel pad" style="margin-bottom:14px"><h2>Poin Kamu</h2><div style="display:flex;align-items:baseline;gap:8px"><span style="font-size:28px;font-weight:800">'+p+'</span><span class="ss">poin</span></div><div class="ss" style="margin-top:4px">Tiap Rp1.000 = 1 poin</div></div>'+
 '<div class="panel" style="margin-bottom:14px">'+
 '<div class="menu" data-go="wish">'+I.heart+'<span style="margin-left:12px">Wishlist &amp; Nabung</span><span class="spacer"></span><span class="ss">'+wish.size+' item</span></div>'+
 '<div class="menu" data-go="locker">'+I.box+'<span style="margin-left:12px">Cek Status Pengiriman</span><span class="spacer"></span><span class="ss">'+holds.length+' barang</span></div>'+
 '<div class="menu" data-go="freebies">'+I.gift+'<span style="margin-left:12px">Freebies &amp; Loyalty</span></div>'+
 '<div class="menu" data-go="req">'+I.shield+'<span style="margin-left:12px">Ajukan Request (WTB)</span></div>'+
 '<a class="menu" href="'+WA+'" target="_blank">'+I.wa+'<span style="margin-left:12px">Hubungi Admin (WhatsApp)</span><span class="spacer"></span><span class="ss">›</span></a></div>'+
 '<div class="panel pad"><h2>Kode Klaim Kamu</h2><div class="mono" style="font-size:14px;color:var(--ink)">'+CLAIM+'</div><p class="fine" style="margin:8px 0 0">Dipakai buat cocok-cocokan paket di gudang. Dari username kamu.</p></div>';
};

V.req=function(){
 return '<button type="button" class="back" data-go="me" aria-label="Kembali">'+I.backIco+"</button><div class=\"pagehead\"><h1>Ajukan Request</h1><span class=\"c\">Want To Buy (WTB)</span></div>"+
 '<div class="panel pad"><p class="fine" style="margin-top:0">Kalau kartu yang kamu cari nggak ada di katalog, isi form ini aja. Butuh bantuan? <a class="btn link" href="'+WA+'" target="_blank">Chat Admin</a></p>'+
 '<div class="field"><label class="l">Group</label><input class="f" value="ENHYPEN" readonly></div>'+
 '<div class="field"><label class="l">Member</label><select class="f"><option>Heeseung</option><option>Jay</option><option>Jake</option><option>Sunghoon</option><option>Sunoo</option><option>Jungwon</option><option>Ni-ki</option><option>OT7</option></select></div>'+
 '<div class="field"><label class="l">Era / Album</label><input class="f" placeholder="Mis. Dark Blood"></div>'+
 '<div class="field"><label class="l">Versi / Tipe</label><input class="f" placeholder="Mis. Weverse POB"></div>'+
 '<div class="field"><label class="l">Max Budget</label><input class="f" type="number" placeholder="200000"></div>'+
 '<div class="field"><label class="l">Catatan</label><textarea class="f" rows="3" placeholder="Mis. Mint, dari Korea"></textarea></div>'+
 '<div style="height:8px"></div><button type="button" class="btn full" data-submitreq>Kirim Request</button></div>';
};

function go(page,id){cur=page;if(id)detailId=id;render()}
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
 var b=$("paidbtn");
 if(b)b.onclick=function(){
  if(!pay.proof){toast("Upload buktinya dulu ya");return}
  pay.status="verifying";toast("Bukti terkirim — menunggu verifikasi Admin");render();
 };
 var sim=$("simverify");
 if(sim)sim.onclick=function(){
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
  toast("Paid! Poin +"+p+" · barang & freebie masuk gudang");
  go("locker");
 };
}
function doRequest(){toast("Request terkirim, nunggu ACC Admin");render(false)}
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
function bindAuth(){
 var doReg = $("doSignup");

if (doReg) doReg.onclick = async function () {
    try {
        var user = ($("suUser").value || "").trim().toLowerCase();
        var email = ($("suEmail").value || "").trim().toLowerCase();
        var pass = $("suPass").value || "";
        var pass2 = $("suPass2").value || "";
        var name = ($("suName").value || "").trim();
        var city = ($("suCity").value || "").trim();

        $("suUserErr").style.display = "none";
        $("suEmailErr").style.display = "none";
        $("suUser").classList.remove("err");
        $("suEmail").classList.remove("err");

        if (!user || !/^[a-z0-9_]{3,20}$/.test(user)) {
            toast("Username: 3-20 huruf/angka/underscore");
            $("suUser").classList.add("err");
            return;
        }
        if (!/^\S+@\S+\.\S+$/.test(email)) {
            toast("Format email salah");
            $("suEmail").classList.add("err");
            return;
        }
        if (pass.length < 6) {
            toast("Password minimal 6 karakter");
            return;
        }
        if (pass !== pass2) {
            toast("Password nggak sama");
            return;
        }
        var response = await fetch("/api/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({
                username: user,
                email: email,
                password: pass,
                full_name: name,
                city: city
            })
        });
        var result = await response.json();
        if (!response.ok) {
            if (result.errors) {
                if (result.errors.username) {
                    $("suUserErr").style.display = "block";
                    $("suUser").classList.add("err");
                }

                if (result.errors.email) {
                    $("suEmailErr").style.display = "block";
                    $("suEmail").classList.add("err");
                }
            }
            toast(result.message || "Registrasi gagal");
            return;
        }
        toast("Selamat datang, " + result.data.username + "!");
        go("login");
    } catch (err) {
        toast("Error: " + err.message);
    }
};
 var doLog=$("doLogin");
 var doLog = $("doLogin");
if (doLog) doLog.onclick = async function () {
  try {
    var u = ($("liUser").value || "").trim().toLowerCase();
    var p = $("liPass").value || "";

    $("liErr").style.display = "none";
    $("liUser").classList.remove("err");
    $("liPass").classList.remove("err");

    if (!u || !p) {
      $("liErr").style.display = "block";
      return;
    }

    var response = await fetch("/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        login: u,
        password: p
      })
    });

    var result = await response.json();

    if (!response.ok) {
      $("liErr").style.display = "block";
      $("liUser").classList.add("err");
      $("liPass").classList.add("err");
      return;
    }

    $("liErr").style.display = "none";

    var user = {
      user_id: result.data.user_id,
      username: result.data.username,
      email: result.data.email,
      full_name: result.data.full_name,
      city: result.data.city,
      role_id: result.data.role_id
    };

    setSession(user);
    applySession();
    loadUserData();

    toast("Selamat datang lagi, " + USER + "!");
    go("browse");

  } catch (err) {
    toast("Error: " + err.message);
  }
};
 var demo=$("demoLogin");
 if(demo)demo.onclick=function(){
  var users=loadUsers(),acc=null;
  for(var i=0;i<users.length;i++){if(users[i].username==="rin_enha"){acc=users[i];break}}
  if(!acc){acc={username:"rin_enha",email:"rin@demo.id",pass:"demo123",full_name:"Rin Demo",city:"Medan"};users.push(acc);saveUsers(users)}
  setSession(acc);applySession();loadUserData();
  toast("Masuk sebagai demo, "+USER);
  go("browse");
 };
}
function doLogout(){setSession(null);applySession();loadUserData();pay={status:"pending",proof:null};toast("Udah keluar. Sampai jumpa!");go("landing")}

document.addEventListener("click",function(e){
 var t=e.target;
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
 if(t.closest("#goqris")||t.closest("#shipPick")){doCheckout();return}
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
 var rd=t.closest("[data-redeem]");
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
 if(e.target.id==="dfav"){FDraft.av=e.target.checked;renderFilterBody();return}
 if(e.target.id==="srt"){SRTV=e.target.value;render();return}
 if(e.target.id==="fav"){F.av=e.target.checked;render();return}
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