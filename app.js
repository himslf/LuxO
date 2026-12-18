import {loadLuxOpticsDb,queryRows,quoteHtml} from "./shared/luxoptics-db.js";
const $=selector=>document.querySelector(selector);
const money=value=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(Number(value)||0);

const PHOTO_MAP={
 "Optical Frame":{
  "Aviator":["assets/products/opt-aviator-gold.jpg","assets/products/opt-aviator-charcoal.jpg"],
  "Cat-Eye":["assets/products/opt-cateye-black.jpg","assets/products/opt-cateye-blush.jpg"],
  "Geometric":["assets/products/opt-geo-rosegold.jpg","assets/products/opt-geo-olive.jpg"],
  "Navigator":["assets/products/opt-nav-silver.jpg","assets/products/opt-nav-amber.jpg"],
  "Panto":["assets/products/opt-panto-tortoise.jpg","assets/products/opt-panto-espresso.jpg"],
  "Rectangle":["assets/products/opt-rect-gunmetal.jpg","assets/products/opt-rect-matte-black.jpg"],
  "Round":["assets/products/opt-round-gold.jpg","assets/products/opt-round-crystal.jpg"],
  "Square":["assets/products/opt-square-black.jpg","assets/products/opt-square-burgundy.jpg"]
 },
 "Blue Light Frame":{
  "Rectangle":["assets/products/blue-rect-titanium.jpg","assets/products/opt-rect-gunmetal.jpg"],
  "Square":["assets/products/blue-square-smoke.jpg","assets/products/opt-square-black.jpg"],
  "Round":["assets/products/blue-round-silver.jpg","assets/products/opt-round-crystal.jpg"],
  "Panto":["assets/products/blue-panto-champagne.jpg","assets/products/opt-panto-espresso.jpg"],
  "Aviator":["assets/products/opt-aviator-charcoal.jpg","assets/products/blue-round-silver.jpg"],
  "Cat-Eye":["assets/products/opt-cateye-blush.jpg","assets/products/blue-panto-champagne.jpg"],
  "Geometric":["assets/products/opt-geo-rosegold.jpg","assets/products/blue-square-smoke.jpg"],
  "Navigator":["assets/products/opt-nav-silver.jpg","assets/products/blue-rect-titanium.jpg"]
 },
 "Sunglasses":{
  "Aviator":["assets/products/sun-aviator-gold.jpg","assets/products/sun-aviator-silver.jpg"],
  "Cat-Eye":["assets/products/sun-cateye-black.jpg","assets/products/sun-cateye-ivory.jpg"],
  "Geometric":["assets/products/sun-geo-black.jpg","assets/products/sun-geo-amber.jpg","assets/products/sun-cateye-ivory.jpg"],
  "Navigator":["assets/products/sun-nav-black.jpg","assets/products/sun-nav-havana.jpg"],
  "Panto":["assets/products/sun-panto-champagne.jpg","assets/products/sun-round-tortoise.jpg"],
  "Rectangle":["assets/products/sun-rect-tortoise.jpg","assets/products/sun-square-black.jpg"],
  "Round":["assets/products/sun-round-tortoise.jpg","assets/products/sun-panto-champagne.jpg"],
  "Square":["assets/products/sun-square-black.jpg","assets/products/sun-nav-black.jpg"]
 }
};

const FALLBACK_PHOTOS=[
 "assets/products/opt-panto-tortoise.jpg",
 "assets/products/sun-aviator-gold.jpg",
 "assets/products/blue-square-smoke.jpg"
];

function assignProductPhotos(rows){
 const bucketCounts=new Map();
 for(const product of rows){
  const categoryMap=PHOTO_MAP[product.category]||PHOTO_MAP["Optical Frame"];
  const shapePool=categoryMap[product.frame_shape]||Object.values(categoryMap).flat();
  const pool=shapePool.length?shapePool:FALLBACK_PHOTOS;
  const key=`${product.category}::${product.frame_shape}`;
  const count=bucketCounts.get(key)||0;
  bucketCounts.set(key,count+1);
  product.photo=pool[count%pool.length];
 }
}

function photoForProduct(product){
 if(product.photo)return product.photo;
 const categoryMap=PHOTO_MAP[product.category]||PHOTO_MAP["Optical Frame"];
 const shapePool=categoryMap[product.frame_shape]||Object.values(categoryMap).flat();
 const pool=shapePool.length?shapePool:FALLBACK_PHOTOS;
 return pool[Math.abs(Number(product.product_id)||0)%pool.length];
}

let products=[],activeCategory="All",cart=[];
try{cart=JSON.parse(localStorage.getItem("luxoptics-demo-bag-v2")||"[]");if(!Array.isArray(cart))cart=[];}catch{cart=[];}
function showStatus(message){const node=$("#catalog-status");if(node)node.textContent=message;}
function filteredProducts(){
 const term=$("#search").value.trim().toLowerCase();
 let rows=products.filter(product=>(activeCategory==="All"||product.category===activeCategory)&&[product.brand_name,product.product_name,product.sku,product.category,product.frame_shape,product.material].join(" ").toLowerCase().includes(term));
 const sort=$("#sort").value;
 if(sort==="low")rows.sort((a,b)=>a.list_price-b.list_price);
 if(sort==="high")rows.sort((a,b)=>b.list_price-a.list_price);
 if(sort==="name"||sort==="brand")rows.sort((a,b)=>String(a.brand_name).localeCompare(String(b.brand_name)));
 return rows;
}
function renderProducts(){
 const rows=filteredProducts();
 $("#result-count").textContent=`${rows.length} of ${products.length} products`;
 $("#product-grid").innerHTML=rows.map(product=>{
  const photo=photoForProduct(product);
  const alt=`${product.brand_name||"Designer"} ${product.frame_shape||""} ${product.category||"eyewear"} studio photograph`.replace(/\s+/g," ").trim();
  return `<article class="product-card">
   <button class="product-art" data-detail="${product.product_id}" aria-label="View ${quoteHtml(product.product_name)}">
    <img src="${photo}" alt="${quoteHtml(alt)}" loading="lazy" onerror="this.closest('button').classList.add('image-failed');this.remove()">
    <span class="art-brand">${quoteHtml(product.brand_name||"Designer")}</span>
   </button>
   <div class="product-info"><div class="product-brand">${quoteHtml(product.brand_name||"UNBRANDED")}</div>
   <div class="product-name">${quoteHtml(product.product_name)}</div>
   <div class="product-meta"><span>${quoteHtml(product.category)}</span><strong>${money(product.list_price)}</strong></div>
   <button class="quick-add" data-add="${product.product_id}">ADD TO BAG +</button></div></article>`;
 }).join("")||'<p class="empty-state">No matching products. Try another search or category.</p>';
}
function persistCart(){localStorage.setItem("luxoptics-demo-bag-v2",JSON.stringify(cart));renderCart();}
function renderCart(){
 const count=cart.reduce((sum,item)=>sum+item.qty,0),total=cart.reduce((sum,item)=>sum+item.price*item.qty,0);
 $("#bag-count").textContent=count;$("#bag-total").textContent=money(total);
 $("#bag-items").innerHTML=cart.length?cart.map(item=>`<div class="bag-line"><span><b>${quoteHtml(item.brand)}</b><br>${quoteHtml(item.name)}<br>${money(item.price)} × ${item.qty}</span><button data-remove="${item.id}">Remove</button></div>`).join(""):"<p>Your bag is currently empty.</p>";
}
function addToBag(id){
 const product=products.find(item=>item.product_id===id);if(!product)return;
 const existing=cart.find(item=>item.id===id);
 if(existing)existing.qty++;else cart.push({id,brand:product.brand_name,name:product.product_name,price:Number(product.list_price),qty:1});
 persistCart();toast("Added to your demo bag.");
}
function toast(message){const node=$("#toast");node.textContent=message;node.classList.add("show");setTimeout(()=>node.classList.remove("show"),2200);}
function openBag(){$("#bag-drawer").classList.add("open");$("#backdrop").classList.add("open");$("#bag-drawer").setAttribute("aria-hidden","false");}
function closeBag(){$("#bag-drawer").classList.remove("open");$("#backdrop").classList.remove("open");$("#bag-drawer").setAttribute("aria-hidden","true");}
async function start(){
 try{
  showStatus("Connecting to the LuxOptics seed database…");
  const db=await loadLuxOpticsDb();
  try{
   products=queryRows(db,`SELECT p.product_id,p.sku,p.product_name,b.brand_name,p.category,p.frame_shape,p.material,p.gender_target,p.list_price
    FROM products p LEFT JOIN brands b ON b.brand_id=p.brand_id
    WHERE p.active_flag=1 ORDER BY b.brand_name,p.product_name`);
   const brandRows=queryRows(db,"SELECT brand_name FROM brands WHERE active_flag=1 ORDER BY brand_name");
   const brandList=document.querySelector("#brand-list");
   if(brandList)brandList.textContent=brandRows.map(row=>row.brand_name).join(" · ");
  }finally{db.close();}
  if(!products.length)throw new Error("The seed database returned no active products.");
  assignProductPhotos(products);
  showStatus(`Catalog synced from the LuxOptics seed database · ${products.length} active products · read-only source`);
  renderProducts();
 }catch(error){
  console.error("LuxOptics storefront catalog failed:",error);
  showStatus(`Could not load the live seed catalog: ${error.message} Check data.himslf.com availability and cross-origin access.`);
  $("#product-grid").innerHTML='<p class="empty-state">The canonical LuxOptics catalog could not be reached. The storefront will not substitute made-up inventory.</p>';
 }
 renderCart();
}
$("#product-grid").addEventListener("click",event=>{
 const add=event.target.closest("[data-add]"),detail=event.target.closest("[data-detail]");
 if(add)addToBag(Number(add.dataset.add));
 if(detail){
  const product=products.find(item=>item.product_id===Number(detail.dataset.detail));if(!product)return;
  const photo=photoForProduct(product);
  $("#product-detail").innerHTML=`<div class="detail-media"><img src="${photo}" alt="${quoteHtml(product.product_name)}"></div><p class="detail-brand">${quoteHtml(product.brand_name)}</p><h2 class="detail-title">${quoteHtml(product.product_name)}</h2><p>${quoteHtml(product.category)} · ${quoteHtml(product.frame_shape||"Frame")} · ${quoteHtml(product.material||"Material not specified")}</p><p class="detail-price">${money(product.list_price)}</p><p class="eyebrow">DATABASE SKU · ${quoteHtml(product.sku)}</p><p class="image-disclaimer">Representative studio eyewear photography matched by category and silhouette; not an official photograph of the named house SKU.</p><button class="dark-button" id="detail-add">Add to demo bag</button>`;
  $("#product-dialog").showModal();$("#detail-add").onclick=()=>{addToBag(product.product_id);$("#product-dialog").close();};
 }
});
$("#filters").addEventListener("click",event=>{const button=event.target.closest("[data-category]");if(!button)return;activeCategory=button.dataset.category;document.querySelectorAll(".filter").forEach(item=>item.classList.toggle("active",item===button));renderProducts();});
$("#search").addEventListener("input",renderProducts);$("#sort").addEventListener("change",renderProducts);
$("#bag-open").onclick=openBag;$("#bag-close").onclick=closeBag;$("#backdrop").onclick=closeBag;
$("#bag-items").addEventListener("click",event=>{const button=event.target.closest("[data-remove]");if(button){cart=cart.filter(item=>item.id!==Number(button.dataset.remove));persistCart();}});
$("#checkout").onclick=()=>{if(!cart.length){toast("Your demo bag is empty.");return;}closeBag();$("#checkout-dialog").showModal();};
$("#finish-demo").onclick=()=>{$("#checkout-dialog").close();cart=[];persistCart();toast("Demo completed. No order was placed.");};
$("#dialog-close").onclick=()=>$("#product-dialog").close();$("#checkout-close").onclick=()=>$("#checkout-dialog").close();
start();
