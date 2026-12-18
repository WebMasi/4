import {auth,onAuthStateChanged,signOut,getOwnerShop,getProducts,saveProduct,removeProduct,updateShop} from "./firebase.js";
import {TEMPLATE_CATEGORIES,LAYOUTS,ALL_TEMPLATES} from "./templates.js";
const $=id=>document.getElementById(id);let user=null,shop=null,products=[];
const CLOUD="h9hq1ggq",PRESET="ShopZX";
const defaults={
 accentColor:"#c8ff3d",backgroundColor:"#090b0a",textColor:"#f3f4ed",backgroundMode:"solid",backgroundUrl:"",headingFont:"space",bodyFont:"dm",layoutMode:"split",gridColumns:"4",cardStyle:"standard",sectionsMode:"all",heroTitle:"",heroSubtitle:"",displayName:"",
 templateCategory:"ropa",templateLayout:"editorial",templateId:"tienda_001",toplineText:"",heroKicker:"",buttonText:"",heroImageLabel:"",heroImage:"",promoImage:"",promoKicker:"",promoTitle:"",promoText:"",aboutKicker:"",aboutTitle:"",aboutText:"",aboutSignature:"",footerPhrase:"",catalogTitle:"",catalogAccent:"",catalogText:"",lookbookTitle:"",lookbookText:"",lookbookNote:"",tickerText:"",heroMetaLeft:"",heroMetaRight:""
};
let design={...defaults};
async function upload(file,folder){if(!file)return"";if(!file.type.startsWith('image/'))throw Error('Selecciona una imagen válida.');if(file.size>8*1024*1024)throw Error('La imagen supera 8 MB.');const fd=new FormData();fd.append('file',file);fd.append('upload_preset',PRESET);fd.append('folder',`shopszx/${user.uid}/${folder}`);const r=await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`,{method:'POST',body:fd});const j=await r.json();if(!r.ok)throw Error(j.error?.message||'Error al subir imagen.');return j.secure_url}
function say(t){$('panelMessage').textContent=t}
function setFields(){for(const [key,value] of Object.entries(design)){const el=$(key);if(el)el.value=value??defaults[key]??''}previewColor();renderGallery()}
function readFields(){for(const key of Object.keys(defaults)){const el=$(key);if(el)design[key]=el.value}}
function previewColor(){$('colorPreview').style.background=$('accentColor').value}
function renderGallery(){
 const category=$('templateCategory')?.value||'todas';
 const query=($('templateSearch')?.value||'').trim().toLowerCase();
 const items=ALL_TEMPLATES.filter(x=>(category==='todas'||x.category===category)&&(!query||`${x.name} ${x.description} ${x.number}`.toLowerCase().includes(query)));
 $('templateGallery').innerHTML=items.map(item=>`<button type="button" class="template-card ${design.templateId===item.id?'selected':''}" data-template="${item.id}">
 <span class="template-card-art art-${((item.number-1)%9)+1}"><i></i><b></b><em></em><small></small></span>
 <strong>${item.name}</strong><small>${item.description}</small>
 <span class="template-select-label">${design.templateId===item.id?'SELECCIONADO':'USAR ESTE DISEÑO'}</span></button>`).join('')||'<p>No hay plantillas que coincidan con la búsqueda.</p>';
 const chosen=ALL_TEMPLATES.find(x=>x.id===design.templateId)||ALL_TEMPLATES[0];
 $('selectedTemplateLabel').textContent=`Diseño actual: ${chosen.name} · ${chosen.categoryName} · ${chosen.description}`;
 const stage=$('templatePreview');
 if(stage){
   stage.querySelector('strong').textContent=`Vista previa: ${chosen.name}`;
   const frame=$('templatePreviewFrame');
   if(frame && frame.dataset.template!==chosen.id){frame.src=`templates/${chosen.id}.html`;frame.dataset.template=chosen.id;}
 }
 document.querySelectorAll('[data-template]').forEach(b=>b.onclick=()=>{
   const item=ALL_TEMPLATES.find(x=>x.id===b.dataset.template);if(!item)return;
   design.templateId=item.id;design.templateCategory=item.category;
   $('templateCategory').value=item.category;
   renderGallery();say(`${item.name} seleccionada. Guarda los cambios para aplicarla a tu tienda.`);
 });
}
function draw(){ $('inventory').innerHTML=products.length?products.map(p=>`<div class="product-row"><span>${p.name} · $${Number(p.price).toLocaleString('es-CO')}</span><button class="outline" data-remove="${p.id}">ELIMINAR</button></div>`).join(''):'Todavía no tienes productos.';document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=async()=>{if(!confirm('¿Eliminar este producto?'))return;await removeProduct(user.uid,b.dataset.remove);products=products.filter(p=>String(p.id)!==b.dataset.remove);draw();say('Producto eliminado.')})}
onAuthStateChanged(auth,async u=>{if(!u){location.href='auth.html';return}try{user=u;shop=await getOwnerShop(u.uid);if(!shop){say('No encontramos una tienda asociada a esta cuenta.');return}const slug=shop.slug||'';$('panelWelcome').textContent=`Sesión: ${shop.name} · Enlace público: ${location.origin+location.pathname.replace('75632.html','9475652.html')}?shop=${slug}`;$('storeLink').href=`9475652.html?shop=${encodeURIComponent(slug)}`;$('displayName').value=shop.design?.displayName||shop.name||'';$('logoUrl').value=shop.logoUrl||'';$('whatsapp').value=shop.whatsapp||'';$('shopDescription').value=shop.description||'';design={...defaults,...(shop.design||{})};if(!ALL_TEMPLATES.some(x=>x.id===design.templateId))design.templateId='tienda_001';const chosen=ALL_TEMPLATES.find(x=>x.id===design.templateId);if(chosen){design.templateCategory=chosen.category;}$('templateCategory').value='todas';setFields();products=await getProducts(u.uid);draw()}catch(err){say('No se pudo cargar tu tienda: '+err.message)}});
$('templateCategory').addEventListener('change',()=>renderGallery());$('templateSearch').addEventListener('input',renderGallery);
$('accentColor').addEventListener('input',previewColor);
$('saveDesign').onclick=async()=>{try{if(!user||!shop)throw Error('Tu tienda todavía no está cargada.');say('Guardando cambios…');readFields();if(!ALL_TEMPLATES.some(x=>x.id===design.templateId))throw Error('Selecciona una de las 300 plantillas antes de guardar.');shop.logoUrl=$('logoUrl').value.trim();if($('logoFile').files[0])shop.logoUrl=await upload($('logoFile').files[0],'branding');if($('backgroundFile').files[0])design.backgroundUrl=await upload($('backgroundFile').files[0],'backgrounds');if($('heroImageFile').files[0])design.heroImage=await upload($('heroImageFile').files[0],'storefront');if($('promoImageFile').files[0])design.promoImage=await upload($('promoImageFile').files[0],'storefront');if(design.backgroundMode==='image'&&!design.backgroundUrl)throw Error('Agrega una URL o sube una imagen para el fondo.');const displayName=design.displayName.trim()||shop.name;const whatsapp=$('whatsapp').value.replace(/\D/g,'');if(whatsapp&&!/^\d{10,15}$/.test(whatsapp))throw Error('El WhatsApp debe incluir indicativo y contener entre 10 y 15 dígitos.');const description=$('shopDescription').value.trim();await updateShop(user.uid,{name:displayName,description,whatsapp,logoUrl:shop.logoUrl||'',design:{...design,displayName}});shop.name=displayName;shop.description=description;shop.whatsapp=whatsapp;shop.design={...design,displayName};$('logoUrl').value=shop.logoUrl||'';$('backgroundUrl').value=design.backgroundUrl;$('heroImage').value=design.heroImage;$('promoImage').value=design.promoImage;say('¡Guardado! La tienda pública ya puede mostrar el nuevo diseño y contenido.')}catch(err){say(err.message||'No se pudieron guardar los cambios.')}};
$('resetDesign').onclick=async()=>{if(!confirm('¿Restablecer la personalización al diseño editorial inicial?'))return;try{design={...defaults,displayName:shop?.name||'',templateId:'tienda_001'};$('templateCategory').value='todas';setFields();await updateShop(user.uid,{design});shop.design=design;say('Diseño inicial restablecido.')}catch(err){say('No se pudo restablecer: '+err.message)}};
$('brandForm').onsubmit=e=>e.preventDefault();
$('productForm').onsubmit=async e=>{e.preventDefault();try{let image=$('pImage').value.trim();if($('pFile').files[0])image=await upload($('pFile').files[0],'products');const product={id:String(Date.now()),name:$('pName').value.trim(),category:$('pCategory').value,price:Number($('pPrice').value),color:$('pColor').value.trim(),image:image||'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80',description:$('pDescription').value.trim(),tag:'NUEVO',sizes:['XS','S','M','L','XL'],stock:20};await saveProduct(user.uid,product);products.unshift(product);draw();e.target.reset();say('Producto agregado correctamente.')}catch(err){say(err.message)}};
$('logout').onclick=async()=>{await signOut(auth);location.href='index.html'};
