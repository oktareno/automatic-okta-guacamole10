const products=[
 {id:1,name:"Cincin Couple Titanium",cat:"Cincin",price:149000,fit:"cover",bg:"#e9ecef",img:"images/cincin-titanium.jpg"},
 {id:2,name:"Jam Tangan Kulit Rose Gold",cat:"Jam",price:329000,fit:"contain",bg:"#ffffff",img:"images/jam-kulit.jpg"},
 {id:3,name:"Kacamata Hitam Oval Anti UV",cat:"Kacamata",price:119000,fit:"cover",bg:"#d5d7da",img:"images/kacamata-hitam.jpg"},
 {id:4,name:"Kacamata Frame Bulat Titanium",cat:"Kacamata",price:189000,fit:"contain",bg:"#f3f6ff",img:"images/kacamata-bulat.jpg"},
 {id:5,name:"Kalung Liontin H Emas Putih",cat:"Kalung",price:99000,fit:"cover",bg:"#efe6d6",img:"images/kalung-liontin.jpg"},
 {id:6,name:"Smartwatch Sport Biru",cat:"Jam",price:399000,fit:"cover",bg:"#000000",img:"images/smartwatch.jpg"},
 {id:7,name:"Tas Selempang Kanvas",cat:"Tas",price:179000,fit:"cover",bg:"#ffffff",img:"images/tas-kanvas.jpg"},
 {id:8,name:"Topi Baseball Hitam Berlubang",cat:"Topi",price:69000,fit:"cover",bg:"#d9d9d9",img:"images/topi-baseball.jpg"}
];
const rp=n=>"Rp"+n.toLocaleString("id-ID");
const $=id=>document.getElementById(id);
let cart=[],cat="Semua",query="";
try{const s=localStorage.getItem("kilau-cart");if(s)cart=JSON.parse(s)||[]}catch(e){cart=[]}
cart=cart.filter(i=>products.some(p=>p.id===i.id));
function save(){try{localStorage.setItem("kilau-cart",JSON.stringify(cart))}catch(e){}}

function renderCats(){
  const list=["Semua",...new Set(products.map(p=>p.cat))];
  $("cats").innerHTML=list.map(c=>`<button aria-pressed="${c===cat}" data-c="${c}">${c}</button>`).join("");
}
function renderGrid(){
  const r=products.filter(p=>(cat==="Semua"||p.cat===cat)&&p.name.toLowerCase().includes(query));
  $("grid").innerHTML=r.length?r.map(p=>`
    <article class="card">
      <div class="thumb" style="background:${p.bg}"><img src="${p.img}" alt="${p.name}" style="object-fit:${p.fit}" loading="lazy"></div>
      <div class="info"><small>${p.cat}</small><h3>${p.name}</h3>
      <div class="price">${rp(p.price)}</div>
      <button class="add" data-id="${p.id}">Tambah ke keranjang</button></div>
    </article>`).join(""):`<p class="empty">Tidak ada produk yang cocok. Coba kata kunci atau kategori lain.</p>`;
}
function renderCart(){
  const n=cart.reduce((a,i)=>a+i.qty,0);
  const total=cart.reduce((a,i)=>a+i.qty*products.find(p=>p.id===i.id).price,0);
  $("count").textContent=n;$("total").textContent=rp(total);
  $("checkout").disabled=!n;
  $("items").innerHTML=n?cart.map(i=>{const p=products.find(x=>x.id===i.id);return`
    <div class="item"><img class="e" src="${p.img}" alt="" style="object-fit:${p.fit};background:${p.bg}">
      <div><strong>${p.name}</strong><div>${rp(p.price)}</div>
      <div class="qty"><button data-dec="${p.id}" aria-label="Kurangi">−</button><span>${i.qty}</span><button data-inc="${p.id}" aria-label="Tambah">+</button></div></div>
      <button class="rm" data-rm="${p.id}">Hapus</button></div>`}).join(""):`<p class="empty">Keranjang masih kosong. Pilih produk untuk mulai belanja.</p>`;
  save();
}
function add(id,d=1){
  const it=cart.find(i=>i.id===id);
  if(it){it.qty+=d;if(it.qty<=0)cart=cart.filter(i=>i.id!==id)}else if(d>0)cart.push({id,qty:d});
  renderCart();
}
function drawer(open){
  $("drawer").classList.toggle("open",open);$("overlay").classList.toggle("open",open);
  $("drawer").setAttribute("aria-hidden",!open);
}
function modal(open){$("modal").classList.toggle("open",open);$("overlay").classList.toggle("open",open)}

$("cats").onclick=e=>{const c=e.target.dataset.c;if(c){cat=c;renderCats();renderGrid()}};
$("q").oninput=e=>{query=e.target.value.trim().toLowerCase();renderGrid()};
$("grid").onclick=e=>{const id=e.target.dataset.id;if(id){add(+id);drawer(true)}};
$("items").onclick=e=>{const t=e.target.dataset;
  if(t.inc)add(+t.inc,1);else if(t.dec)add(+t.dec,-1);else if(t.rm){cart=cart.filter(i=>i.id!==+t.rm);renderCart()}};
$("openCart").onclick=()=>drawer(true);
$("closeCart").onclick=()=>drawer(false);
$("overlay").onclick=()=>{drawer(false);modal(false)};
$("checkout").onclick=()=>{
  $("payTotal").textContent=$("total").textContent;
  $("formView").style.display="";$("doneView").style.display="none";$("err").textContent="";
  drawer(false);modal(true);$("nama").focus();
};
$("cancelOrder").onclick=()=>{modal(false);drawer(true)};
$("placeOrder").onclick=()=>{
  const n=$("nama").value.trim(),h=$("hp").value.trim(),a=$("alamat").value.trim();
  if(!n||!h||!a){$("err").textContent="Isi nama, nomor WhatsApp, dan alamat dulu.";return}
  if(!/^[0-9+\s-]{8,16}$/.test(h)){$("err").textContent="Nomor WhatsApp belum valid. Gunakan angka saja, minimal 8 digit.";return}
  const no="KLU-"+Date.now().toString().slice(-6);
  $("doneMsg").textContent=`Terima kasih, ${n}. Pesanan ${no} senilai ${$("total").textContent} akan dikirim ke alamat Anda. Kami hubungi lewat WhatsApp untuk konfirmasi.`;
  cart=[];renderCart();
  $("formView").style.display="none";$("doneView").style.display="";
  ["nama","hp","alamat"].forEach(i=>$(i).value="");
};
$("doneClose").onclick=()=>modal(false);
document.addEventListener("keydown",e=>{if(e.key==="Escape"){drawer(false);modal(false)}});

renderCats();renderGrid();renderCart();
