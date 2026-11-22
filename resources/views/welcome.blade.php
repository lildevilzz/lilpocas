<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#F7D6D0">
<title>LIL POCAS</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js"></script>
<link rel="stylesheet" href="{{ asset('css/app.css') }}?v={{ filemtime(public_path('css/app.css')) }}">
</head>
<body>

<div id="hdr"></div>

<button type="button" class="btn ghost sm" id="sellerBtn" data-sellerbtn
   style="display:none;">Seller</button>

<script>
(function(){
  var btn = document.getElementById('sellerBtn');
  function sync(){
    var icons = document.querySelector('#hdr .icons');
    var loggedIn = false;
    try { loggedIn = !!JSON.parse(sessionStorage.getItem('pc_session') || 'null'); } catch(e) {}
    // tombol Seller cuma buat yang sudah login (satu akun, dua peran)
    if(!icons || !loggedIn){ btn.style.display = 'none'; return; }
    if(btn.parentNode !== icons) icons.insertBefore(btn, icons.firstChild);
    btn.style.display = 'inline-block';
  }
  new MutationObserver(sync).observe(document.body, {childList:true, subtree:true});
  sync();
})();
</script>

<div id="app"></div>
<nav class="tabbar" id="tabbar"></nav>
<div class="toast" id="toast"></div>
<div class="sheet" id="sheet"><div class="sheet-bx" id="sheetBox"></div></div>

<div class="fmodal" id="fmodal">
 <div class="fbox">
  <div class="fhead"><h3>Filter Katalog <span class="fbadge" id="fcount">0</span></h3>
   <button type="button" class="ibtn" id="fclose">✕</button></div>
  <div class="fbody" id="fbody"></div>
  <div class="ffoot">
   <button type="button" class="btn ghost" id="freset">Bersihkan</button>
   <button type="button" class="btn" id="fapply">Terapkan Filter</button>
  </div>
 </div>
</div>

<script src="{{ asset('js/app.js') }}?v={{ filemtime(public_path('js/app.js')) }}"></script>
</body>
</html>