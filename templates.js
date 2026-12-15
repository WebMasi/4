export const TEMPLATE_CATEGORIES = [
  {id:"ropa",name:"Ropa",desc:"Moda, prendas y colecciones"},
  {id:"accesorios",name:"Accesorios",desc:"Bolsos, joyería y complementos"},
  {id:"objetos",name:"Objetos",desc:"Piezas, diseño y artículos"},
  {id:"calzado",name:"Calzado",desc:"Zapatos, tenis y botas"},
  {id:"belleza",name:"Belleza",desc:"Cuidado personal y cosmética"},
  {id:"hogar",name:"Hogar",desc:"Decoración y vida cotidiana"},
  {id:"tecnologia",name:"Tecnología",desc:"Dispositivos y accesorios tech"},
  {id:"deportes",name:"Deportes",desc:"Entrenamiento y outdoor"},
  {id:"mascotas",name:"Mascotas",desc:"Productos para tus compañeros"},
  {id:"alimentos",name:"Alimentos",desc:"Sabores, mercado y gourmet"}
];
export const LAYOUTS = [
 {id:'editorial',name:'Editorial',desc:'Portada dividida y narrativa de marca'},
 {id:'fullscreen',name:'Pantalla completa',desc:'Portada panorámica inmersiva'},
 {id:'minimal',name:'Minimalista',desc:'Catálogo limpio y navegación ligera'},
 {id:'magazine',name:'Revista',desc:'Composición editorial asimétrica'},
 {id:'tiles',name:'Mosaico',desc:'Bloques visuales en distintas proporciones'},
 {id:'split',name:'Doble columna',desc:'Imagen y contenido en paralelo'},
 {id:'lookbook',name:'Lookbook',desc:'Galería visual antes del catálogo'},
 {id:'bold',name:'Impacto',desc:'Titulares grandes y bandas visuales'},
 {id:'classic',name:'Clásico',desc:'Cabecera tradicional y secciones ordenadas'},
 {id:'studio',name:'Estudio',desc:'Fotografía protagonista e historia'},
 {id:'showcase',name:'Escaparate',desc:'Portada superior y productos destacados'},
 {id:'grid-first',name:'Catálogo primero',desc:'Entrada directa a cuadrícula de productos'},
 {id:'sidebar',name:'Barra lateral',desc:'Navegación lateral y contenido principal'},
 {id:'poster',name:'Póster',desc:'Mensaje central sobre imagen de portada'},
 {id:'stacked',name:'Vertical',desc:'Secciones apiladas a todo el ancho'},
 {id:'asymmetric',name:'Asimétrico',desc:'Imagen grande con módulos secundarios'},
 {id:'cards',name:'Tarjetas',desc:'Bloques de contenido en tarjetas'},
 {id:'campaign',name:'Campaña',desc:'Banda promocional y portada comercial'},
 {id:'boutique',name:'Boutique',desc:'Marca centrada y catálogo compacto'},
 {id:'gallery',name:'Galería',desc:'Mosaico fotográfico como portada'},
 {id:'product-focus',name:'Producto foco',desc:'Producto destacado antes de la colección'},
 {id:'mono',name:'Monocromo',desc:'Composición tipográfica y espacios amplios'},
 {id:'banner',name:'Banner',desc:'Cabecera panorámica y catálogo debajo'},
 {id:'catalog-mag',name:'Catálogo revista',desc:'Portada breve y catálogo editorial'},
 {id:'feature-left',name:'Imagen izquierda',desc:'Imagen lateral y contenido escalonado'},
 {id:'feature-right',name:'Imagen derecha',desc:'Texto lateral y fotografía dominante'},
 {id:'story',name:'Historia',desc:'Historia de marca antes de comprar'},
 {id:'collections',name:'Colecciones',desc:'Bloques de colecciones antes del catálogo'},
 {id:'compact',name:'Compacto',desc:'Diseño compacto con secciones breves'},
 {id:'immersive',name:'Inmersivo',desc:'Portada alta y recorrido visual'}
];
export const ALL_TEMPLATES = TEMPLATE_CATEGORIES.flatMap(cat => LAYOUTS.map((layout,i)=>({
 id:`${cat.id}-${layout.id}`,category:cat.id,categoryName:cat.name,number:i+1,name:`${String(i+1).padStart(2,'0')}. ${layout.name}`,description:layout.desc
})));
export function templateMarkup(design={}) {
 const cat=TEMPLATE_CATEGORIES.find(x=>x.id===design.templateCategory)||TEMPLATE_CATEGORIES[0];
 const layout=LAYOUTS.find(x=>x.id===design.templateLayout)||LAYOUTS[0];
 const d=design, title=esc(d.heroTitle||`Descubre ${d.displayName||cat.name}`), subtitle=esc(d.heroSubtitle||`Una selección especial de ${cat.name.toLowerCase()} hecha para ti.`);
 const heroImg=esc(d.heroImage||'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1500&q=85');
 const promoImg=esc(d.promoImage||'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85');
 const promoTitle=esc(d.promoTitle||'Una forma distinta de elegir'); const promoText=esc(d.promoText||'Conoce nuestras piezas favoritas y encuentra eso que estabas buscando.');
 const aboutTitle=esc(d.aboutTitle||'Hecho para tu manera de vivir'); const aboutText=esc(d.aboutText||`Somos ${d.displayName||'una tienda independiente'} y seleccionamos productos que cuentan una historia.`);
 const cta=esc(d.buttonText||'EXPLORAR PRODUCTOS');
 const filters=`<div class="catalog-controls"><div class="filters" id="filters"><button class="filter active" data-cat="Todos">TODO</button><button class="filter" data-cat="Camisetas">CAMISETAS</button><button class="filter" data-cat="Pantalones">PANTALONES</button><button class="filter" data-cat="Chaquetas">CHAQUETAS</button><button class="filter" data-cat="Accesorios">ACCESORIOS</button></div><div class="control-right"><input id="search" type="search" placeholder="Buscar productos..."><select id="sort"><option value="featured">Destacados</option><option value="low">Precio: menor a mayor</option><option value="high">Precio: mayor a menor</option></select></div></div><div class="product-grid" id="products"></div><div class="center"><button class="outline" id="more">CARGAR MÁS ↓</button></div>`;
 const catalog=`<section class="catalog section template-catalog" id="catalog"><div class="section-heading"><div><div class="eyebrow">COLECCIÓN / ${esc(cat.name.toUpperCase())}</div><h2>${esc(d.catalogTitle||'Encuentra tus')} <em>${esc(d.catalogAccent||'favoritos.')}</em></h2></div><p>${esc(d.catalogText||'Productos seleccionados para ti.')}</p></div>${filters}</section>`;
 const promo=`<section class="drop section template-promo" id="drops"><div class="drop-image"><img data-shop-promo src="${promoImg}" alt="${promoTitle}"><span class="drop-label">DESTACADOS</span></div><div class="drop-copy"><div class="eyebrow">${esc(d.promoKicker||'SELECCIÓN ESPECIAL')}</div><h2>${promoTitle}</h2><p>${promoText}</p><a href="#catalog" class="underlink">${cta} ↗</a><div class="drop-foot">${esc(d.displayName||'TU TIENDA')} <span>${esc(d.footerPhrase||'DESCUBRE ALGO NUEVO')}</span></div></div></section>`;
 const about=`<section class="manifesto section" id="manifesto"><div class="manifesto-title"><div class="eyebrow">${esc(d.aboutKicker||'NUESTRA HISTORIA')}</div><h2>${aboutTitle}</h2></div><div class="manifesto-text"><div class="asterisk">✳</div><p>${aboutText}</p><span>${esc(d.aboutSignature||d.displayName||'CONOCE NUESTRA ESENCIA')}</span></div></section>`;
 const hero=(className='hero')=>`<section class="${className} template-hero"><div class="hero-copy reveal"><div class="eyebrow"><i></i> ${esc(d.heroKicker||`NUEVA COLECCIÓN / ${cat.name.toUpperCase()}`)}</div><h1>${title}</h1><p>${subtitle}</p><a class="cta" href="#catalog">${cta} <span>↗</span></a><div class="hero-meta"><span>${esc(d.heroMetaLeft||d.displayName||'COLECCIÓN')}</span><span>${esc(d.heroMetaRight||'HECHO PARA TI')}</span></div></div><div class="hero-photo reveal"><img data-shop-hero src="${heroImg}" alt="${title}"><div class="vertical">${esc(d.heroImageLabel||cat.name.toUpperCase())}</div><div class="hero-stamp">${esc(d.heroStamp||'NEW')}<br><b>✳</b></div></div></section>`;
 const ticker=`<div class="ticker"><div>${esc(d.tickerText||`${cat.name.toUpperCase()} ✳ DESCUBRE TU ESTILO ✳ ${d.displayName||'NUEVA COLECCIÓN'} ✳ `).repeat(3)}</div></div>`;
 const lookbook=`<section class="template-lookbook section" id="lookbook"><div class="section-heading"><div><div class="eyebrow">INSPIRACIÓN</div><h2>${esc(d.lookbookTitle||'Ideas para descubrir.')}</h2></div><p>${esc(d.lookbookText||'Explora la selección visual de nuestra tienda.')}</p></div><div class="lookbook-grid"><img src="${heroImg}" alt="Inspiración"><img src="${promoImg}" alt="Colección"><div><span class="eyebrow">${esc(cat.name.toUpperCase())}</span><h3>${esc(d.lookbookNote||'Elige lo que habla de ti.')}</h3><a href="#catalog" class="underlink">VER COLECCIÓN ↗</a></div></div></section>`;
 const baseHeader="";
 let sections='';
 switch(layout.id){
  case 'fullscreen': sections=`<section class="template-fullscreen" style="--template-cover:url('${heroImg}')"><div class="fullscreen-copy"><span class="eyebrow">${esc(d.heroKicker||cat.name.toUpperCase())}</span><h1>${title}</h1><p>${subtitle}</p><a class="cta" href="#catalog">${cta} ↗</a></div></section>${ticker}${catalog}${promo}${about}`;break;
  case 'minimal': sections=`${hero('hero template-hero-minimal')}${catalog}${about}${promo}`;break;
  case 'magazine': sections=`<section class="template-magazine section"><div class="magazine-intro"><span class="eyebrow">${esc(cat.name.toUpperCase())} / ${esc(d.displayName||'SHOP')}</span><h1>${title}</h1><p>${subtitle}</p><a class="underlink" href="#catalog">${cta} ↗</a></div><img src="${heroImg}" alt="${title}"><div class="magazine-note">${esc(d.heroImageLabel||'NUEVA MIRADA')} ✳</div></section>${ticker}${catalog}${promo}${about}`;break;
  case 'tiles': sections=`${baseHeader}<section class="template-tiles section"><div class="tile-main" style="background-image:url('${heroImg}')"><div><span class="eyebrow">${esc(cat.name.toUpperCase())}</span><h1>${title}</h1><p>${subtitle}</p><a class="cta" href="#catalog">${cta} ↗</a></div></div><div class="tile-side"><img src="${promoImg}" alt="Colección"><div><span class="eyebrow">${esc(d.promoKicker||'DESTACADOS')}</span><h2>${promoTitle}</h2><p>${promoText}</p></div></div></section>${catalog}${about}`;break;
  case 'split': sections=`${hero('hero template-hero template-hero-split')}${promo}${catalog}${about}`;break;
  case 'lookbook': sections=`${hero()}${lookbook}${catalog}${about}`;break;
  case 'bold': sections=`<section class="template-bold section"><span class="eyebrow">${esc(cat.name.toUpperCase())} / ${esc(d.displayName||'SHOP')}</span><h1>${title}</h1><div class="bold-lower"><p>${subtitle}</p><a class="cta" href="#catalog">${cta} ↗</a><img src="${heroImg}" alt="${title}"></div></section>${ticker}${catalog}${promo}${about}`;break;
  case 'classic': sections=`${baseHeader}${hero()}<section class="template-classic-note"><span>${esc(d.tickerText||'CALIDAD · DISEÑO · SELECCIÓN')}</span></section>${catalog}${promo}${about}`;break;
  case 'studio': sections=`<section class="template-studio section"><div class="studio-top"><span class="eyebrow">STUDIO / ${esc(cat.name.toUpperCase())}</span><span>${esc(d.heroMetaRight||'COLECCIÓN INDEPENDIENTE')}</span></div><img src="${heroImg}" alt="${title}"><div class="studio-copy"><h1>${title}</h1><p>${subtitle}</p><a class="underlink" href="#catalog">${cta} ↗</a></div></section>${catalog}${lookbook}${promo}${about}`;break;
  case 'showcase': sections=`<section class="layout-showcase section"><div class="showcase-banner"><img src="${heroImg}"><div><span class="eyebrow">${esc(cat.name.toUpperCase())}</span><h1>${title}</h1><p>${subtitle}</p><a class="cta" href="#catalog">${cta}</a></div></div></section>${catalog}${promo}${about}`;break;
  case 'grid-first': sections=`${catalog}${hero()}${about}${promo}`;break;
  case 'sidebar': sections=`<section class="layout-sidebar section"><aside><span class="eyebrow">${esc(cat.name.toUpperCase())}</span><h1>${title}</h1><p>${subtitle}</p><a class="underlink" href="#catalog">${cta}</a></aside><div><img src="${heroImg}"></div></section>${catalog}${about}${promo}`;break;
  case 'poster': sections=`<section class="layout-poster" style="background-image:linear-gradient(#0005,#0009),url('${heroImg}')"><span>${esc(cat.name.toUpperCase())}</span><h1>${title}</h1><p>${subtitle}</p><a class="cta" href="#catalog">${cta}</a></section>${ticker}${catalog}${about}`;break;
  case 'stacked': sections=`${hero()}${catalog}${ticker}${promo}${about}`;break;
  case 'asymmetric': sections=`<section class="layout-asymmetric section"><img src="${heroImg}"><div><h1>${title}</h1><p>${subtitle}</p><a class="cta" href="#catalog">${cta}</a><img src="${promoImg}"></div></section>${catalog}${about}`;break;
  case 'cards': sections=`<section class="layout-cards section"><div><span class="eyebrow">${esc(cat.name.toUpperCase())}</span><h1>${title}</h1><p>${subtitle}</p></div><div><img src="${heroImg}"><h2>${promoTitle}</h2><p>${promoText}</p></div></section>${catalog}${about}`;break;
  case 'campaign': sections=`${ticker}${hero()}${promo}${catalog}${about}`;break;
  case 'boutique': sections=`<section class="layout-boutique section"><div class="boutique-brand">${esc(d.displayName||cat.name)}</div><img src="${heroImg}"><h1>${title}</h1><p>${subtitle}</p><a class="underlink" href="#catalog">${cta}</a></section>${catalog}${about}`;break;
  case 'gallery': sections=`<section class="layout-gallery section"><div><h1>${title}</h1><p>${subtitle}</p></div><div><img src="${heroImg}"><img src="${promoImg}"></div></section>${catalog}${about}`;break;
  case 'product-focus': sections=`${promo}${catalog}${hero()}${about}`;break;
  case 'mono': sections=`<section class="layout-mono section"><span class="eyebrow">${esc(cat.name.toUpperCase())}</span><h1>${title}</h1><p>${subtitle}</p><a class="underlink" href="#catalog">${cta}</a></section>${catalog}${about}${promo}`;break;
  case 'banner': sections=`<section class="layout-banner"><img src="${heroImg}"><div><h1>${title}</h1><p>${subtitle}</p><a class="cta" href="#catalog">${cta}</a></div></section>${catalog}${promo}${about}`;break;
  case 'catalog-mag': sections=`<section class="layout-catalog-mag section"><div><h1>${title}</h1><p>${subtitle}</p></div><img src="${heroImg}"></section>${catalog}${ticker}${about}${promo}`;break;
  case 'feature-left': sections=`<section class="layout-feature-left section"><img src="${heroImg}"><div><h1>${title}</h1><p>${subtitle}</p><a class="cta" href="#catalog">${cta}</a></div></section>${catalog}${about}${promo}`;break;
  case 'feature-right': sections=`<section class="layout-feature-right section"><div><h1>${title}</h1><p>${subtitle}</p><a class="cta" href="#catalog">${cta}</a></div><img src="${heroImg}"></section>${catalog}${promo}${about}`;break;
  case 'story': sections=`${about}${hero()}${catalog}${promo}`;break;
  case 'collections': sections=`<section class="layout-collections section"><h1>${title}</h1><p>${subtitle}</p><div><img src="${heroImg}"><img src="${promoImg}"><article><h2>${promoTitle}</h2><p>${promoText}</p></article></div></section>${catalog}${about}`;break;
  case 'compact': sections=`${hero('hero template-hero-minimal')}${catalog}${promo}`;break;
  case 'immersive': sections=`<section class="layout-immersive" style="background-image:linear-gradient(#0003,#0008),url('${heroImg}')"><div><span class="eyebrow">${esc(cat.name.toUpperCase())}</span><h1>${title}</h1><p>${subtitle}</p><a class="cta" href="#catalog">${cta}</a></div></section>${lookbook}${catalog}${about}`;break;
  default: sections=`${hero()}${ticker}${catalog}${promo}${about}`;
 }
 return sections;
}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
