import {loadLuxOpticsDb,queryRows,quoteHtml} from "./shared/luxoptics-db.js";

const $=selector=>document.querySelector(selector);
const money=value=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(Number(value)||0);
const safeTasks=()=>{try{return JSON.parse(localStorage.getItem("luxoptics-ops-tasks")||"[]");}catch{return [];}};
const countRows=db=>Object.fromEntries(queryRows(db,`
 SELECT 'company_profile' table_name,COUNT(*) row_count FROM company_profile
 UNION ALL SELECT 'stores',COUNT(*) FROM stores
 UNION ALL SELECT 'employees',COUNT(*) FROM employees
 UNION ALL SELECT 'supplier_invoices',COUNT(*) FROM supplier_invoices
 UNION ALL SELECT 'inventory',COUNT(*) FROM inventory
 UNION ALL SELECT 'physical_counts',COUNT(*) FROM physical_counts
 UNION ALL SELECT 'products',COUNT(*) FROM products
 UNION ALL SELECT 'brands',COUNT(*) FROM brands
 UNION ALL SELECT 'sales',COUNT(*) FROM sales
 UNION ALL SELECT 'sale_items',COUNT(*) FROM sale_items
 UNION ALL SELECT 'refunds',COUNT(*) FROM refunds
`).map(row=>[row.table_name,Number(row.row_count)]));

function renderMetrics(counts){
 const items=[["STORES",counts.stores,"Retail locations"],["EMPLOYEES",counts.employees,"Workforce records"],["PRODUCTS",counts.products,"Catalog SKUs"],["BRANDS",counts.brands,"Designer houses"],["INVENTORY ROWS",counts.inventory,"Store × product records"],["PHYSICAL COUNTS",counts.physical_counts,"Cycle-count records"],["SALES",counts.sales,"Transaction headers"],["SALE ITEMS",counts.sale_items,"Transaction line items"],["REFUNDS",counts.refunds,"Return records"],["SUPPLIER INVOICES",counts.supplier_invoices,"Accounts payable records"]];
 $("#kpis").innerHTML=items.map(([label,value,note])=>`<div class="kpi"><span>${label}</span><strong>${Number(value).toLocaleString()}</strong><small>${note}</small></div>`).join("");
}
function renderVariance(db){
 const rows=queryRows(db,`SELECT s.store_name,i.store_id,p.sku,p.product_name,i.system_qty_on_hand,pc.physical_qty_counted,(pc.physical_qty_counted-i.system_qty_on_hand) variance FROM inventory i JOIN physical_counts pc ON pc.store_id=i.store_id AND pc.product_id=i.product_id JOIN products p ON p.product_id=i.product_id JOIN stores s ON s.store_id=i.store_id WHERE pc.physical_qty_counted<>i.system_qty_on_hand ORDER BY ABS(pc.physical_qty_counted-i.system_qty_on_hand) DESC LIMIT 20`);
 $("#variance-count").textContent=`${rows.length} largest variances shown`;
 $("#variance-rows").innerHTML=rows.length?rows.map(r=>`<tr><td>${quoteHtml(r.store_name)}</td><td>${quoteHtml(r.sku)}</td><td>${quoteHtml(r.product_name)}</td><td>${r.system_qty_on_hand}</td><td>${r.physical_qty_counted}</td><td class="${r.variance<0?"variance-negative":"variance-positive"}">${r.variance>0?"+":""}${r.variance}</td></tr>`).join(""):'<tr><td colspan="6">No mismatches found in this seed dataset.</td></tr>';
}
function renderMix(db,table,column,target){
 const rows=queryRows(db,`SELECT ${column} label,COUNT(*) total FROM ${table} GROUP BY ${column} ORDER BY total DESC`);
 $(target).innerHTML=rows.map(r=>`<div class="metric-row"><span>${quoteHtml(r.label||"Unspecified")}</span><span>${r.total}</span></div>`).join("")||'<p class="empty">No records.</p>';
}
function renderStores(db){
 const rows=queryRows(db,"SELECT * FROM stores ORDER BY store_id");
 const target=$("#store-rows");
 if(!rows.length){target.innerHTML='<tr><td colspan="5">No store records returned.</td></tr>';return;}
 const keys=Object.keys(rows[0]);
 const choose=(patterns, fallback)=>keys.find(key=>patterns.some(pattern=>pattern.test(key)))||fallback;
 const fields=[
  ["Store",choose([/^store_name$/i,/^location_name$/i,/^name$/i],"store_id")],
  ["City",choose([/^city$/i,/city/i],null)],
  ["State",choose([/^state$/i,/state_code/i],null)],
  ["Tier",choose([/tier/i,/market_segment/i,/store_type/i,/format/i],null)],
  ["Annual target",choose([/annual.*(target|revenue|sales)/i,/(target|revenue|sales).*annual/i],null)]
 ].filter(([,key])=>key);
 target.innerHTML=rows.map(row=>`<tr>${fields.map(([label,key])=>`<td>${label==="Annual target"&&row[key]!=null?money(row[key]):quoteHtml(row[key]==="store_id"?`#${row[key]}`:row[key]??"—")}</td>`).join("")}</tr>`).join("");
 const tableHead=target.closest("table")?.querySelector("thead tr");
 if(tableHead)tableHead.innerHTML=fields.map(([label])=>`<th>${label}</th>`).join("");
}
let catalogRows=[],employeeRows=[];
function renderCatalog(){
 const term=$("#product-search").value.trim().toLowerCase(),brand=$("#brand-filter").value;
 const rows=catalogRows.filter(r=>(!brand||r.brand_name===brand)&&[r.sku,r.product_name,r.brand_name,r.category].join(" ").toLowerCase().includes(term));
 $("#catalog-total").textContent=`${rows.length} shown · ${catalogRows.length} active products`;
 $("#catalog-rows").innerHTML=rows.slice(0,50).map(r=>`<tr><td>${quoteHtml(r.sku)}</td><td>${quoteHtml(r.brand_name)}</td><td>${quoteHtml(r.product_name)}</td><td>${quoteHtml(r.category)}</td><td>${quoteHtml(r.material)}</td><td>${money(r.list_price)}</td></tr>`).join("")||'<tr><td colspan="6">No matching products.</td></tr>';
}
function renderCatalogData(db){
 catalogRows=queryRows(db,"SELECT p.sku,p.product_name,b.brand_name,p.category,p.material,p.list_price FROM products p LEFT JOIN brands b ON b.brand_id=p.brand_id WHERE p.active_flag=1 ORDER BY b.brand_name,p.product_name");
 const brands=[...new Set(catalogRows.map(row=>row.brand_name).filter(Boolean))].sort();
 $("#brand-filter").innerHTML='<option value="">All designers</option>'+brands.map(brand=>`<option value="${quoteHtml(brand)}">${quoteHtml(brand)}</option>`).join("");
 renderCatalog();
}
function renderEmployees(db){
 employeeRows=queryRows(db,"SELECT first_name,last_name,job_title,department,store_id,employment_status FROM employees ORDER BY last_name,first_name");
 const draw=()=>{const term=$("#employee-search").value.trim().toLowerCase(),rows=employeeRows.filter(row=>[row.first_name,row.last_name,row.job_title,row.department,String(row.store_id),row.employment_status].join(" ").toLowerCase().includes(term));$("#employee-total").textContent=`${rows.length} records`;$("#employee-rows").innerHTML=rows.slice(0,50).map(row=>`<tr><td>${quoteHtml(row.first_name)} ${quoteHtml(row.last_name)}</td><td>${quoteHtml(row.job_title)}</td><td>${quoteHtml(row.department)}</td><td>${row.store_id??"—"}</td><td>${quoteHtml(row.employment_status)}</td></tr>`).join("")||'<tr><td colspan="5">No matching employees.</td></tr>';};
 $("#employee-search").addEventListener("input",draw);draw();
}
function renderInvoices(db){
 const rows=queryRows(db,"SELECT invoice_number,vendor_name,store_id,due_date,amount_billed,payment_status FROM supplier_invoices ORDER BY CASE payment_status WHEN 'Under Review' THEN 0 WHEN 'Open' THEN 1 ELSE 2 END,due_date LIMIT 30");
 $("#invoice-rows").innerHTML=rows.map(row=>`<tr><td>${quoteHtml(row.invoice_number)}</td><td>${quoteHtml(row.vendor_name)}</td><td>${row.store_id}</td><td>${quoteHtml(row.due_date)}</td><td>${money(row.amount_billed)}</td><td>${quoteHtml(row.payment_status)}</td></tr>`).join("")||'<tr><td colspan="6">No supplier invoices.</td></tr>';
}
function taskStore(){return safeTasks();}
function saveTasks(tasks){localStorage.setItem("luxoptics-ops-tasks",JSON.stringify(tasks));renderTasks();}
function renderTasks(){
 const tasks=taskStore();
 $("#task-list").innerHTML=tasks.length?tasks.map(task=>`<div class="task-row"><div><strong>${quoteHtml(task.title)}</strong><small>${quoteHtml(task.type)} · Created ${new Date(task.created).toLocaleString()}</small></div><select data-task="${task.id}" aria-label="Task status"><option ${task.status==="Open"?"selected":""}>Open</option><option ${task.status==="In progress"?"selected":""}>In progress</option><option ${task.status==="Blocked"?"selected":""}>Blocked</option><option ${task.status==="Complete"?"selected":""}>Complete</option></select></div>`).join(""):'<div class="empty">No tasks yet. Create a task to demonstrate a basic operational work queue. Tasks remain in this browser only.</div>';
}
function toast(message){const node=$("#toast");node.textContent=message;node.classList.add("show");setTimeout(()=>node.classList.remove("show"),2000);}

$("#new-task").addEventListener("click",()=>{$("#task-form").hidden=!$("#task-form").hidden;});
$("#save-task").addEventListener("click",()=>{const title=$("#task-title").value.trim();if(!title){toast("Enter a task title.");return;}const tasks=taskStore();tasks.unshift({id:Date.now(),title,type:$("#task-type").value,status:"Open",created:new Date().toISOString()});saveTasks(tasks);$("#task-title").value="";$("#task-form").hidden=true;toast("Task added to local demo queue.");});
$("#product-search").addEventListener("input",renderCatalog);
$("#brand-filter").addEventListener("change",renderCatalog);
$("#task-list").addEventListener("change",event=>{const id=Number(event.target.dataset.task);if(!id)return;const tasks=taskStore(),task=tasks.find(item=>item.id===id);if(task){task.status=event.target.value;saveTasks(tasks);}});

async function boot(){
 const status=$("#last-sync");
 try{
  status.textContent="Connecting to canonical LuxOptics data…";
  const db=await loadLuxOpticsDb();
  try{
   const counts=countRows(db);
   renderMetrics(counts);
   renderVariance(db);
   renderMix(db,"sales","sales_channel","#channel-mix");
   renderMix(db,"refunds","refund_reason","#refund-mix");
   renderStores(db);
   renderCatalogData(db);
   renderEmployees(db);
   renderInvoices(db);
   status.textContent="Seed data read successfully · "+new Date().toLocaleTimeString();
   document.querySelector(".source-pill").textContent="● Connected · "+counts.products+" products";
  }finally{db.close();}
 }catch(error){
  console.error("LuxOptics Operations HQ failed to initialize:",error);
  status.textContent="Connection failed";
  $("#kpis").innerHTML=`<div class="empty">Unable to initialize the canonical LuxOptics dataset. ${quoteHtml(error.message)}. Refresh to retry.</div>`;
  for(const [selector,span] of [["#variance-rows",6],["#catalog-rows",6],["#store-rows",5],["#employee-rows",5],["#invoice-rows",6]])$(selector).innerHTML=`<tr><td colspan="${span}">Data unavailable — ${quoteHtml(error.message)}</td></tr>`;
  $("#channel-mix").textContent="Data unavailable";$("#refund-mix").textContent="Data unavailable";
 }
}
renderTasks();
boot();
