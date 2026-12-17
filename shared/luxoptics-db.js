// Read-only bridge to the canonical LuxOptics SQLite seed database hosted by data.himslf.com.
// This is a browser-side seed-data reader, NOT a shared writable production backend.
const DATA_ORIGIN = "https://data.himslf.com";
let dbPromise;
function loadSqlJsScript(){
  if(window.initSqlJs) return Promise.resolve();
  return new Promise((resolve,reject)=>{
    const existing=document.querySelector('script[data-lux-sqljs]');
    if(existing){existing.addEventListener('load',resolve,{once:true});existing.addEventListener('error',reject,{once:true});return;}
    const script=document.createElement('script');
    script.src=`${DATA_ORIGIN}/vendor/sql-wasm.js`;
    script.dataset.luxSqljs="true";
    script.onload=resolve;
    script.onerror=()=>reject(new Error("Could not load the SQLite engine from data.himslf.com."));
    document.head.appendChild(script);
  });
}
export function loadLuxOpticsDb(){
  if(!dbPromise) dbPromise=(async()=>{
    await loadSqlJsScript();
    const SQL=await window.initSqlJs({locateFile:file=>`${DATA_ORIGIN}/vendor/${file}`});
    const response=await fetch(`${DATA_ORIGIN}/assets/data/LuxOptics.sqlite`,{cache:"no-store"});
    if(!response.ok) throw new Error(`Seed database request failed (${response.status}).`);
    const bytes=new Uint8Array(await response.arrayBuffer());
    return new SQL.Database(bytes);
  })().catch(error=>{dbPromise=null;throw error;});
  return dbPromise;
}
export function queryRows(db,sql){
  const result=db.exec(sql);
  if(!result.length)return [];
  const {columns,values}=result[0];
  return values.map(row=>Object.fromEntries(columns.map((column,index)=>[column,row[index]])));
}
export function quoteHtml(value){
  return String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
