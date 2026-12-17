import {loadLuxOpticsDb,queryRows,quoteHtml} from "./shared/luxoptics-db.js";
const $=selector=>document.querySelector(selector);
const money=value=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(Number(value)||0);
let products=[],activeCategory="All",cart=JSON.parse(localStorage.getItem("luxoptics-demo-bag-v2")||"[]");
function showStatus(message){const node=$("#catalog-status");if(node)node.textContent=message;}
function filteredProducts(){
 const term=$("#search").value.trim().toLowerCase();
 let rows=products.filter(p=>(activeCategory==="All"||p.category===activeCategory)&&[p.brand_name,p.product_name,p.sku,p.category,p.frame_shape,p.material].join(" ").toLowerCase().includes(term));
 const sort=$("#sort").value;
 if(sort==="low")rows.sort((a,b)=>a.list_price-b.list_price);
 if(sort==="high")rows.sort((a,b)=>b.list_price-a.list_price);
 if(sort==="brand")rows.sort((a,b)=>String(a.brand_name).localeCompare(String(b.brand_name)));
 return rows;
}
function renderProducts(){
 const rows=filteredProducts();
 $("#result-count").textContent=`${rows.length} of ${products.length} products`;
 $("#product-grid").innerHTML=rows.map(p=>`<article class="product-card">
  <button class="product-art" data-detail="${p.product_id}" aria-label="View ${quoteHtml(p.product_name)}">
   <span class="frame-glyph" aria-hidden="true">◉⌁◉</span><span class="art-brand">${quoteHtml(p.brand_name||"Designer")}</span>
  </button>
  <div class="product-info"><div class="product-brand">${quoteHtml(p.brand_name||"UNBRANDED")}</div>
  <div class="product-name">${quoteHtml(p.product_name)}</div>
  <div class="product-meta"><span>${quoteHtml(p.category)}</span><strong>${money(p.list_price)}</strong></div>
  <button class="quick-add" data-add="${p.product_id}">ADD TO BAG +</button></div></article>`).join("")||'<p class="empty-state">No matching products. Try another search or category.</p>';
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
function openBag(){ $("#bag-drawer").classList.add("open");$("#backdrop").classList.add("open");$("#bag-drawer").setAttribute("aria-hidden","false");}
function closeBag(){ $("#bag-drawer").classList.remove("open");$("#backdrop").classList.remove("open");$("#bag-drawer").setAttribute("aria-hidden","true");}
async function start(){
 try{
  showStatus("Connecting to the LuxOptics seed database…");
  const db=await loadLuxOpticsDb();
  products=queryRows(db,`SELECT p.product_id,p.sku,p.product_name,b.brand_name,p.category,p.frame_shape,p.material,p.gender_target,p.list_price
   FROM products p LEFT JOIN brands b ON b.brand_id=p.brand_id
   WHERE p.active_flag=1 ORDER BY b.brand_name,p.product_name`);
  const brandRows=queryRows(db,"SELECT brand_name FROM brands WHERE active_flag=1 ORDER BY brand_name");
  const brandList=document.querySelector("#brand-list");
  if(brandList)brandList.textContent=brandRows.map(row=>row.brand_name).join(" · ");
  db.close();
  if(!products.length)throw new Error("The seed database returned no active products.");
  showStatus(`Catalog synced from the LuxOptics seed database · ${products.length} active products · read-only source`);
  renderProducts();
 }catch(error){
  showStatus(`Could not load the live seed catalog: ${error.message} Check data.himslf.com availability and cross-origin access.`);
  $("#product-grid").innerHTML='<p class="empty-state">The canonical LuxOptics catalog could not be reached. The storefront will not substitute made-up inventory.</p>';
 }
 renderCart();
}
$("#product-grid").addEventListener("click",event=>{
 const add=event.target.closest("[data-add]"),detail=event.target.closest("[data-detail]");
 if(add)addToBag(Number(add.dataset.add));
 if(detail){
  const p=products.find(item=>item.product_id===Number(detail.dataset.detail));if(!p)return;
  $("#product-detail").innerHTML=`<p class="detail-brand">${quoteHtml(p.brand_name)}</p><h2 class="detail-title">${quoteHtml(p.product_name)}</h2><p>${quoteHtml(p.category)} · ${quoteHtml(p.frame_shape||"Frame")} · ${quoteHtml(p.material||"Material not specified")}</p><p class="detail-price">${money(p.list_price)}</p><p class="eyebrow">DATABASE SKU · ${quoteHtml(p.sku)}</p><button class="dark-button" id="detail-add">Add to demo bag</button>`;
  $("#product-dialog").showModal();$("#detail-add").onclick=()=>{addToBag(p.product_id);$("#product-dialog").close();};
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
