import { getShopBySlug, getProducts, createOrder } from "./firebase.js";
import { templateMarkup, TEMPLATE_CATEGORIES, LAYOUTS } from "./templates.js";
// ShopsZX — plantilla multinegocio conectada a Firebase.
let WHATSAPP_NUMBER="";
let STORE_NAME="Tu tienda";
let tenantId=null;
const fmt=n=>new Intl.NumberFormat("es-CO",{style:"currency",currency:"COP",maximumFractionDigits:0}).format(n);
const seed=[
[1,"Camiseta Core Oversize","Camisetas",64900,"Negro","BEST SELLER","https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=85"],
[2,"Graphic Tee — No Rules","Camisetas",72900,"Blanco","NUEVO","https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=85"],
[3,"Denim Wide Leg","Pantalones",149900,"Azul índigo","","https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=85"],
[4,"Cargo Utility","Pantalones",169900,"Oliva","DROP 04","https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=85"],
[5,"Jacket Street Form","Chaquetas",219900,"Negro","LIMITADO","https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=85"],
[6,"Bomber Essential","Chaquetas",249900,"Chocolate","","https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=85"],
[7,"Gorra NOVA 6-Panel","Accesorios",59900,"Negro","NUEVO","https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=85"],
[8,"Tote Bag Everyday","Accesorios",44900,"Crudo","","https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=85"],
[9,"Essential Tee","Camisetas",59900,"Gris","","https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=800&q=85"],
[10,"Relaxed Chino","Pantalones",139900,"Arena","","https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=85"],
[11,"Overshirt Canvas","Chaquetas",189900,"Beige","","https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=85"],
[12,"Crossbody Mini","Accesorios",79900,"Negro","","https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=85"]
].map(x=>({id:x[0],name:x[1],category:x[2],price:x[3],color:x[4],tag:x[5],image:x[6],description:"Una pieza de la tienda pensada para acompañar tu estilo. Silueta cómoda, estética urbana y personalidad propia.",sizes:["XS","S","M","L","XL"],stock:20}));
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem("shopszx-"+k))??d}catch{return d}};
const storeKey=(new URLSearchParams(location.search).get("shop")||"no-store").toLowerCase();
let products=[],cart=get("cart-"+storeKey,[]),wishlist=get("wishlist-"+storeKey,[]),orders=[],category="Todos",query="",limit=8,currentProduct=null,selectedSize="M";
const $=id=>document.getElementById(id);
// Construye una composición distinta según el diseño guardado para este negocio.
let grid=null;
async function renderTemplateShell(design={}){
  const main=$("storeMain");
  const templateId=String(design.templateId||"");
  if(/^tienda_\d{3}$/.test(templateId)){
    const response=await fetch(`templates/${templateId}.html`);
    if(!response.ok)throw new Error(`No se pudo cargar la plantilla ${templateId}.`);
    const source=await response.text();
    const parsed=new DOMParser().parseFromString(source,"text/html");
    const templateStyle=parsed.querySelector("style");
    document.getElementById("selected-template-style")?.remove();
    if(templateStyle){
      const style=document.createElement("style");
      style.id="selected-template-style";
      style.textContent=templateStyle.textContent;
      document.head.appendChild(style);
    }
    const body=parsed.body.cloneNode(true);
    body.querySelectorAll("header.nav,aside.nav,footer,script").forEach(el=>el.remove());
    const catalog=body.querySelector(".catalog");
    if(!catalog)throw new Error("La plantilla seleccionada no contiene una sección de catálogo válida.");
    catalog.id="catalog";
    const oldItems=catalog.querySelector(".items");
    if(oldItems)oldItems.remove();
    if(!catalog.querySelector("#products")){
      const controls=document.createElement("div");
      controls.innerHTML=`<div class="catalog-controls" id="catalogControls"><div class="filters" id="filters"></div><div class="control-right"><input id="search" type="search" placeholder="Buscar productos..."><select id="sort"><option value="featured">Destacados</option><option value="low">Precio: menor a mayor</option><option value="high">Precio: mayor a menor</option></select></div></div><div class="product-grid" id="products"></div><div class="center"><button class="outline" id="more">CARGAR MÁS ↓</button></div>`;
      catalog.appendChild(controls);
    }
    const story=body.querySelector(".story");
    if(story)story.id="manifesto";
    body.querySelectorAll('a[href="#catalogo"]').forEach(link=>link.setAttribute("href","#catalog"));
    main.innerHTML=[...body.children].map(node=>node.outerHTML).join("");
    const root=document.documentElement;
    root.style.setProperty("--accent",design.accentColor&&design.accentColor!=="#c8ff3d"?design.accentColor:getComputedStyle(root).getPropertyValue("--accent").trim()||"#c8ff3d");
    root.style.setProperty("--ink",design.textColor&&design.textColor!=="#f3f4ed"?design.textColor:getComputedStyle(root).getPropertyValue("--ink").trim()||"#171717");
    root.style.setProperty("--paper",design.backgroundColor&&design.backgroundColor!=="#090b0a"?design.backgroundColor:getComputedStyle(root).getPropertyValue("--paper").trim()||"#f7f4ed");
    document.body.className=document.body.className.replace(/\bstore-template-\d{3}\b/g,"").trim();
    document.body.classList.add(`store-template-${templateId.slice(-3)}`);
    grid=$("products");
  }else{
    if(!TEMPLATE_CATEGORIES.some(x=>x.id===design.templateCategory))throw new Error("Esta tienda no tiene una categoría de diseño válida guardada.");
    if(!LAYOUTS.some(x=>x.id===design.templateLayout))throw new Error("Esta tienda no tiene una plantilla seleccionada guardada.");
    const layout=String(design.templateLayout).replace(/[^a-z0-9-]/gi,"");
    if(main){main.innerHTML=templateMarkup(design);grid=$("products");}
    document.body.className=document.body.className.replace(/\bstore-layout-[a-z0-9-]+\b/g,"").trim();
    document.body.classList.add(`store-layout-${layout}`);
  }
  const header=document.querySelector(".header"),footer=document.querySelector("body > footer");
  if(header){header.dataset.layout=templateId||design.templateLayout||"editorial";}
  if(footer){footer.dataset.layout=templateId||design.templateLayout||"editorial";}
}
const toast=$("toast");
$("storeMain").innerHTML='<section class="section" style="min-height:55vh;display:grid;place-items:center;text-align:center"><p>Cargando la tienda y su diseño guardado…</p></section>';
function applyShopBrand(shop){
  if(!shop) return;
  const d=shop.design||{},root=document.documentElement,body=document.body;
  const visibleName=d.displayName||shop.name||'Tu tienda';
  STORE_NAME=visibleName;
  document.querySelectorAll('.brand').forEach(b=>{
    b.setAttribute('aria-label',visibleName);
    const img=b.querySelector('img'),name=b.querySelector('.brand-name');
    if(img){if(shop.logoUrl){img.src=shop.logoUrl;img.alt=`Logo de ${visibleName}`;img.style.display='block';}else img.style.display='none';}
    if(name){name.textContent=visibleName;name.style.display=shop.logoUrl?'none':'inline';}
  });
  const headingFonts={space:'"Space Grotesk",sans-serif',montserrat:'"Montserrat",Arial,sans-serif',arial:'Arial,sans-serif',serif:'Georgia,serif'};
  const bodyFonts={dm:'"DM Sans",sans-serif',montserrat:'"Montserrat",Arial,sans-serif',arial:'Arial,sans-serif',serif:'Georgia,serif'};
  root.style.setProperty('--lime',d.accentColor||'#c8ff3d');root.style.setProperty('--lime2',d.accentColor||'#a8d92c');root.style.setProperty('--bg',d.backgroundColor||'#090b0a');root.style.setProperty('--text',d.textColor||'#f3f4ed');
  root.style.setProperty('--product-columns',String([2,3,4].includes(Number(d.gridColumns))?Number(d.gridColumns):4));root.style.setProperty('--shop-heading-font',headingFonts[d.headingFont]||headingFonts.space);root.style.setProperty('--shop-body-font',bodyFonts[d.bodyFont]||bodyFonts.dm);
  body.classList.remove('layout-centered','layout-minimal','cards-rounded','cards-clean','catalog-only');
  if(d.layoutMode==='centered')body.classList.add('layout-centered');if(d.layoutMode==='minimal')body.classList.add('layout-minimal');if(d.cardStyle==='rounded')body.classList.add('cards-rounded');if(d.cardStyle==='clean')body.classList.add('cards-clean');if(d.sectionsMode==='catalog')body.classList.add('catalog-only');
  if(!d.templateId)body.style.backgroundColor=d.backgroundColor||'#090b0a';
  if(d.backgroundMode==='image'&&d.backgroundUrl){body.style.backgroundImage=`linear-gradient(#090b0a99,#090b0acc),url("${String(d.backgroundUrl).replace(/["\\]/g,'')}")`;body.style.backgroundSize='cover';body.style.backgroundPosition='center';body.style.backgroundAttachment='fixed';}else body.style.backgroundImage='none';
  document.title=`${visibleName} | ShopsZX`;
  const heroImg=d.heroImage||'',promoImg=d.promoImage||'';
  const hero=document.querySelector('[data-shop-hero]'),promo=document.querySelector('[data-shop-promo]');
  if(hero&&heroImg)hero.src=heroImg;if(promo&&promoImg)promo.src=promoImg;
  const footerText=$('storeFooterText');if(footerText)footerText.textContent=d.footerPhrase||`${visibleName} · © ${new Date().getFullYear()}`;
  const top=document.querySelector('.topline');if(top)top.textContent=d.toplineText||`BIENVENIDO A ${visibleName.toUpperCase()} ✳ ENVÍOS A TODO COLOMBIA`;
  const nav=document.querySelector("#nav");
  const navSets={editorial:[["#catalog","COLECCIÓN"],["#drops","DESTACADOS"],["#manifesto","HISTORIA"]],fullscreen:[["#catalog","EXPLORAR"],["#manifesto","LA MARCA"]],minimal:[["#catalog","TIENDA"],["#drops","SELECCIÓN"]],magazine:[["#manifesto","EDITORIAL"],["#catalog","CATÁLOGO"],["#drops","NOVEDADES"]],sidebar:[["#catalog","CATÁLOGO"],["#drops","DESTACADOS"],["#manifesto","NOSOTROS"]],story:[["#manifesto","NUESTRA HISTORIA"],["#catalog","PRODUCTOS"]],compact:[["#catalog","COMPRAR"],["#drops","DESTACADOS"]]};
  if(nav){const links=navSets[d.templateLayout]||[["#catalog","TIENDA"],["#drops","DESTACADOS"],["#manifesto","NOSOTROS"]];nav.innerHTML=links.map(([href,label])=>`<a href="${href}">${label}</a>`).join("");nav.dataset.layout=d.templateLayout||"editorial";}
  const footerElement=document.querySelector("body > footer");
  if(footerElement){const links=footerElement.querySelector("div");if(links)links.innerHTML=`<a href="#catalog">CATÁLOGO</a><a href="#drops">DESTACADOS</a><a href="#manifesto">HISTORIA</a>`;const contact=footerElement.querySelector('a[href^="mailto:"]');if(contact&&d.contactEmail)contact.href=`mailto:${String(d.contactEmail).replace(/[\r\n]/g,"")}`;}
}

function persist(){localStorage.setItem("shopszx-cart-"+storeKey,JSON.stringify(cart));localStorage.setItem("shopszx-wishlist-"+storeKey,JSON.stringify(wishlist))}
function notify(t){toast.textContent=t;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2300)}
function refreshCategoryFilters(){const el=$("filters");if(!el)return;const cats=[...new Set(products.map(p=>p.category).filter(Boolean))];el.innerHTML='<button class="filter active" data-cat="Todos">TODO</button>'+cats.map(c=>`<button class="filter" data-cat="${esc(c)}">${esc(c.toUpperCase())}</button>`).join('');}
function listProducts(){let a=products.filter(p=>(category==="Todos"||p.category===category)&&(`${p.name} ${p.category} ${p.color}`.toLowerCase().includes(query.toLowerCase())));if($("sort").value==="low")a.sort((x,y)=>x.price-y.price);if($("sort").value==="high")a.sort((x,y)=>y.price-x.price);return a}
function render(){if(!grid)return;const a=listProducts();grid.innerHTML=a.slice(0,limit).map(p=>`<article class="product-card"><div class="product-image"><img loading="lazy" src="${esc(p.image)}" alt="${esc(p.name)}" onerror="this.src='https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=700&q=80'">${p.tag?`<span class="tag">${esc(p.tag)}</span>`:""}<button class="heart ${wishlist.some(x=>String(x)===String(p.id))?"on":""}" data-wish="${p.id}" aria-label="Favorito">♡</button><button class="quick" data-detail="${p.id}">VER PRENDA ↗</button></div><div class="product-info"><div><h3>${esc(p.name)}</h3><p>${esc(p.category)} · ${esc(p.color)}</p></div><span class="price">${fmt(p.price)}</span></div></article>`).join("");$("more").style.display=a.length>limit?"inline-block":"none";grid.querySelectorAll("[data-detail]").forEach(b=>b.onclick=()=>openProduct(b.dataset.detail));grid.querySelectorAll("[data-wish]").forEach(b=>b.onclick=()=>toggleWish(b.dataset.wish))}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toggleWish(id){id=String(id);wishlist.some(x=>String(x)===id)?wishlist=wishlist.filter(x=>String(x)!==id):wishlist.push(id);persist();render();renderWish();$("wishCount").textContent=wishlist.length;$("wishDrawerCount").textContent=`(${wishlist.length})`;notify(wishlist.some(x=>String(x)===id)?"Añadido a favoritos":"Quitado de favoritos")}
function openProduct(id){currentProduct=products.find(p=>String(p.id)===String(id));selectedSize="M";const p=currentProduct;$("productDetail").innerHTML=`<div class="product-detail"><img src="${esc(p.image)}" alt="${esc(p.name)}"><div><div class="eyebrow">${esc(p.category)} / SHOP SZX DROP</div><h2>${esc(p.name)}</h2><div class="detail-price">${fmt(p.price)}</div><p class="detail-desc">${esc(p.description||"Una pieza de la tienda pensada para acompañar tu estilo.")}</p><span class="detail-label">COLOR — ${esc(p.color)}</span><div class="detail-colors"><i class="color-dot" style="background:#171717"></i><i class="color-dot" style="background:#c5c0b3"></i><i class="color-dot" style="background:#747e63"></i></div><span class="detail-label">SELECCIONA TU TALLA</span><div class="sizes">${(p.sizes||["XS","S","M","L","XL"]).map(s=>`<button class="size ${s===selectedSize?"selected":""}" data-size="${s}">${s}</button>`).join("")}</div><p class="detail-desc">Disponibilidad: ${p.stock>0?p.stock+" unidades":"Agotado"}</p><button class="cta detail-add" id="detailAdd" ${p.stock<=0?"disabled":""}>AÑADIR A LA BOLSA ↗</button></div></div>`;$("productDetail").querySelectorAll("[data-size]").forEach(b=>b.onclick=()=>{selectedSize=b.dataset.size;$("productDetail").querySelectorAll(".size").forEach(x=>x.classList.toggle("selected",x===b))});$("detailAdd").onclick=()=>{addToCart(id,selectedSize);closeModal("productModal")};openModal("productModal")}
function addToCart(id,size="M"){let p=products.find(x=>String(x.id)===String(id));if(!p||p.stock<=0){notify("Producto agotado");return}let line=cart.find(x=>String(x.id)===String(id)&&x.size===size);if(line){if(line.qty>=Math.min(99,Number(p.stock)||99)){notify("Alcanzaste el máximo disponible");return}line.qty++;}else cart.push({id,size,qty:1});persist();renderCart();notify("Añadido a tu bolsa ✳")}
function cartQty(id,size,delta){let x=cart.find(x=>String(x.id)===String(id)&&x.size===size);if(!x)return;x.qty=Math.min(99,x.qty+delta);if(x.qty<=0)cart=cart.filter(y=>y!==x);persist();renderCart()}
function total(){return cart.reduce((s,x)=>s+x.qty*(products.find(p=>String(p.id)===String(x.id))?.price||0),0)}
function renderCart(){let count=cart.reduce((s,x)=>s+x.qty,0);$("cartCount").textContent=count;$("drawerCount").textContent=`(${count})`;$("subtotal").textContent=fmt(total());$("cartItems").innerHTML=cart.length?cart.map(x=>{let p=products.find(y=>String(y.id)===String(x.id));if(!p)return"";return `<div class="cart-row"><img src="${esc(p.image)}"><div><h4>${esc(p.name)}</h4><p>Talla: ${esc(x.size)} · ${fmt(p.price)}</p><div class="qty"><button data-qty="${p.id}|${x.size}|-1">−</button>${x.qty}<button data-qty="${p.id}|${x.size}|1">＋</button></div></div><button class="remove" data-remove="${p.id}|${x.size}">×</button></div>`}).join(""):'<div class="empty">Tu bolsa está esperando<br>esa prenda que va contigo. ✳</div>';$("cartItems").querySelectorAll("[data-qty]").forEach(b=>b.onclick=()=>{let [id,size,d]=b.dataset.qty.split("|");cartQty(id,size,+d)});$("cartItems").querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{let [id,size]=b.dataset.remove.split("|");cart=cart.filter(x=>!(String(x.id)===String(id)&&x.size===size));persist();renderCart()})}
function renderWish(){ $("wishItems").innerHTML=wishlist.length?wishlist.map(id=>{let p=products.find(x=>String(x.id)===String(id));if(!p)return"";return `<div class="wish-row"><img src="${esc(p.image)}"><div><b>${esc(p.name)}</b><small>${fmt(p.price)}</small></div><button data-wish-add="${id}">VER PRENDA</button></div>`}).join(""):'<div class="empty">Guarda aquí tus prendas favoritas. ♡</div>'; $("wishItems").querySelectorAll("[data-wish-add]").forEach(b=>b.onclick=()=>{closeDrawers();openProduct(b.dataset.wishAdd)})}
function openDrawer(id){closeModal();$("shade").classList.add("show");$(id).classList.add("open")}function closeDrawers(){$("shade").classList.remove("show");document.querySelectorAll(".drawer").forEach(x=>x.classList.remove("open"))}
function openModal(id){$(id).classList.add("show")}function closeModal(id){if(id)$(id).classList.remove("show");else document.querySelectorAll(".modal-wrap").forEach(x=>x.classList.remove("show"))}
$("storeMain").addEventListener("click",e=>{const b=e.target.closest("[data-cat]");if(b){category=b.dataset.cat;limit=8;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render();return}if(e.target.closest("#more")){limit+=4;render()}});
$("storeMain").addEventListener("input",e=>{if(e.target.id==="search"){query=e.target.value;limit=99;render()}});
$("storeMain").addEventListener("change",e=>{if(e.target.id==="sort")render()});
$("cartOpen").onclick=()=>openDrawer("cartDrawer");$("wishlistOpen").onclick=()=>{renderWish();openDrawer("wishDrawer")};$("shade").onclick=closeDrawers;document.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeDrawers);
$("checkout").onclick=()=>{if(!cart.length){notify("Tu bolsa está vacía");return}closeDrawers();$("checkoutTotal").textContent=fmt(total());openModal("checkoutModal")};
$("checkoutForm").onsubmit=async e=>{
  e.preventDefault();
  if(!cart.length){notify("Tu carrito está vacío");return;}
  if(!tenantId){notify("Esta tienda no está disponible para pedidos.");return;}
  if(!WHATSAPP_NUMBER){notify("Este negocio todavía no ha configurado su número de WhatsApp. Contacta al propietario.");return;}
  const f=new FormData(e.target),customer=Object.fromEntries(f.entries());
  const items=cart.map(line=>{const p=products.find(x=>String(x.id)===String(line.id));return p?{id:p.id,product:p.name,qty:line.qty,size:line.size||"",price:Number(p.price)||0,subtotal:(Number(p.price)||0)*line.qty}:null}).filter(Boolean);
  if(!items.length){notify("Los productos del carrito ya no están disponibles.");return;}
  const order={id:"SZ"+Date.now().toString().slice(-8),date:new Date().toLocaleString("es-CO"),customer,items,total:items.reduce((sum,x)=>sum+x.subtotal,0),status:"Pendiente"};
  const message=[`Hola, quiero realizar un pedido en ${STORE_NAME}.`,`Pedido: ${order.id}`,"",...items.map(x=>`${x.product} · Cantidad: ${x.qty}${x.size?` · Talla: ${x.size}`:""} · Unitario: ${fmt(x.price)} · Subtotal: ${fmt(x.subtotal)}`),"",`TOTAL: ${fmt(order.total)}`,"",`Nombre: ${customer.name}`,`Celular: ${customer.phone}`,`Dirección: ${customer.address}`,`Ciudad: ${customer.city}`,`Correo: ${customer.email||"No indicado"}`,`Notas: ${customer.notes||"Ninguna"}`].join("\n");
  try{await createOrder(tenantId,order);}catch(err){notify("No se pudo registrar el pedido: "+err.message);return;}
  const url=`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  // Navegación en la pestaña actual evita bloqueadores de ventanas tras la escritura asíncrona.
  location.href=url;
};
$("searchOpen").onclick=()=>{$("searchModal").classList.add("open");$("searchBig").focus()};$("searchClose").onclick=()=>$("searchModal").classList.remove("open");$("searchBig").oninput=e=>{const search=$("search");if(search)search.value=e.target.value;query=e.target.value;limit=99;render()};
const newsletter=$("newsletter");if(newsletter)newsletter.onsubmit=e=>{e.preventDefault();const message=$("newsletterMsg");if(message)message.textContent="¡Ya haces parte del comunidad ShopsZX! ✳";e.target.reset()};
document.querySelectorAll("[data-modal-close]").forEach(b=>b.onclick=()=>closeModal(b.closest(".modal-wrap").id));document.querySelectorAll(".modal-wrap").forEach(m=>m.onclick=e=>{if(e.target===m)closeModal(m.id)});
$("hamb").onclick=()=>$("nav").classList.toggle("mobile-open");
// La tienda pública no muestra ninguna plantilla de demostración. Primero
// obtiene la configuración real del negocio y luego construye su diseño guardado.
(async()=>{
  const slug=new URLSearchParams(location.search).get("shop");
  if(!slug){$("storeMain").innerHTML='<section class="section" style="min-height:55vh;display:grid;place-items:center;text-align:center"><div><h1>Tienda no especificada</h1><p>Abre el enlace público que te compartió el negocio.</p></div></section>';return;}
  try{
    const shop=await getShopBySlug(slug);
    if(!shop){$("storeMain").innerHTML='<section class="section" style="min-height:55vh;display:grid;place-items:center;text-align:center"><div><h1>No encontramos esta tienda</h1><p>Verifica que el enlace sea correcto y que la tienda esté publicada.</p></div></section>';return;}
    tenantId=shop.id;
    const savedDesign=shop.design||{};
    const publicDesign={...savedDesign,heroSubtitle:savedDesign.heroSubtitle||shop.description||"",aboutText:savedDesign.aboutText||shop.description||""};
    await renderTemplateShell(publicDesign);
    applyShopBrand({...shop,design:publicDesign});
    WHATSAPP_NUMBER=String(shop.whatsapp||"").replace(/\D/g,"");
    STORE_NAME=(savedDesign.displayName||shop.name||"Tu tienda");
    products=await getProducts(tenantId);
    cart=cart.filter(line=>products.some(p=>String(p.id)===String(line.id))).map(line=>({...line,qty:Math.max(1,Math.min(99,Number(line.qty)||1))}));
    persist();refreshCategoryFilters();render();renderCart();$("wishCount").textContent=wishlist.length;
  }catch(err){
    console.error("Error inicializando la tienda pública:",err);
    $("storeMain").innerHTML=`<section class="section" style="min-height:55vh;display:grid;place-items:center;text-align:center"><div><h1>No se pudo cargar la tienda</h1><p>${esc(err.message||"Intenta abrir el enlace nuevamente.")}</p></div></section>`;
  }
})();
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeDrawers();closeModal();$("searchModal").classList.remove("open")}});
