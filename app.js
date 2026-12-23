// PaperKit shell
const $=s=>document.querySelector(s);
let current=null;
function navRender(){
  const nav=$("#nav"); nav.innerHTML=""; let cat="";
  PK_TEMPLATES.forEach(t=>{ if(t.cat!==cat){cat=t.cat; const h=document.createElement("h3"); h.textContent=cat; nav.appendChild(h);}
    const b=document.createElement("button"); b.textContent=t.name; b.dataset.id=t.id;
    b.onclick=()=>openTemplate(t.id); nav.appendChild(b); });
}
function formRender(t){
  $("#formTitle").textContent=t.name; $("#formHint").textContent=t.hint||"";
  const f=$("#fields"); f.innerHTML="";
  t.fields.forEach(fd=>{
    const w=document.createElement("div"); w.className="field";
    const lab=document.createElement("label"); lab.textContent=fd.l; w.appendChild(lab);
    let el;
    if(fd.t==="textarea"){ el=document.createElement("textarea"); if(fd.big)el.style.minHeight="140px"; }
    else if(fd.t==="select"){ el=document.createElement("select"); fd.opts.forEach(o=>{const o2=document.createElement("option");o2.textContent=o;el.appendChild(o2);}); }
    else { el=document.createElement("input"); el.type=fd.t==="date"?"date":"text"; if(fd.ph)el.placeholder=fd.ph; }
    el.dataset.k=fd.k;
    if(fd.t==="date"&&fd.d) el.value=new Date().toISOString().slice(0,10);
    el.addEventListener("input",()=>{ saveDraft(); previewRender(); });
    w.appendChild(el); f.appendChild(w);
    if(t.id==="upsc-a4"&&fd.k==="ans"){ const wc=document.createElement("div"); wc.id="livecount"; wc.style.cssText="font-size:12px;color:#6b645a;margin:-8px 0 12px"; w.after(wc); }
  });
  if(t.id==="upsc-a4"){ const wc=$("#livecount"); const ta=f.querySelector('[data-k="ans"]');
    const upd=()=>{ const tgt=+f.querySelector('[data-k="target"]').value; const n=PK_WORDS(ta.value);
      wc.textContent = ta.value ? (n>=tgt? `${n} words, ${n-tgt} over target` : `${n} words, ${tgt-n} to go — keep it full`) : `target ${tgt} words`; };
    ta.addEventListener("input",upd); f.querySelector('[data-k="target"]').addEventListener("change",upd); upd(); }
}
function collect(t){ const d={}; $("#fields").querySelectorAll("[data-k]").forEach(el=>d[el.dataset.k]=el.value); return d; }
function previewRender(){
  if(!current)return; const d=collect(current);
  const zone=$("#printzone");
  if(current.phone){ zone.className="phone"; } else { zone.className="sheet"; }
  zone.innerHTML=current.render(d);
}
function openTemplate(id){
  current=PK_TEMPLATES.find(t=>t.id===id);
  document.querySelectorAll("nav.docs button").forEach(b=>b.classList.toggle("active",b.dataset.id===id));
  formRender(current); loadDraft(); previewRender();
  $("#formPane").hidden=false; $("#toolsPane").hidden=true;
}
function saveDraft(){ if(!current)return; localStorage.setItem("pk:"+current.id,JSON.stringify(collect(current))); }
function loadDraft(){ if(!current)return; try{ const d=JSON.parse(localStorage.getItem("pk:"+current.id)||"null");
  if(d) Object.entries(d).forEach(([k,v])=>{ const el=$("#fields").querySelector(`[data-k="${k}"]`); if(el)el.value=v; }); }catch(e){} }
function printSheet(){ previewRender(); window.print(); }
function docxSheet(){
  if(!current)return; const d=collect(current);
  const html=`<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'><head><meta charset="utf-8"><title>${current.name}</title><style>body{font-family:Georgia,serif;font-size:12pt;line-height:1.5}h1{font-size:16pt}table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 8px}</style></head><body>${current.render(d)}</body></html>`;
  const blob=new Blob(['\ufeff'+html],{type:"application/msword"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=current.id+".doc"; a.click();
}
function toolsRender(){
  $("#formPane").hidden=true; $("#toolsPane").hidden=false;
  const g=$("#toolsgrid"); g.innerHTML="";
  PK_PDF_TOOLS.forEach(t=>{
    const c=document.createElement("div"); c.className="toolcard";
    c.innerHTML=`<h4>${t.name}</h4><p>${t.desc}</p>`;
    const inp=document.createElement("input"); inp.type="file"; if(t.multi){inp.multiple=true;} inp.accept=t.id==="imgpdf"?"image/*":"application/pdf";
    c.appendChild(inp);
    let extraEl=null;
    if(t.extra){ const w=document.createElement("div"); w.className="field"; w.style.margin="8px 0";
      w.innerHTML=`<label>${t.extra.l}</label>`; extraEl=document.createElement("input"); extraEl.type="text"; extraEl.placeholder=t.extra.ph; w.appendChild(extraEl); c.appendChild(w); }
    const b=document.createElement("button"); b.className="btn primary"; b.textContent=t.act;
    const out=document.createElement("div"); out.className="out";
    b.onclick=async()=>{ out.textContent="working..."; try{ await t.run([...inp.files],out,extraEl?extraEl.value:""); }catch(e){ out.textContent="failed: "+(e.message||"read error"); } };
    c.appendChild(b); c.appendChild(out); g.appendChild(c);
  });
}
document.addEventListener("DOMContentLoaded",()=>{
  navRender(); openTemplate("upsc-a4");
  $("#printBtn").onclick=printSheet; $("#docxBtn").onclick=docxSheet;
  $("#clearBtn").onclick=()=>{ if(current){ localStorage.removeItem("pk:"+current.id); openTemplate(current.id); } };
  $("#toolsBtn").onclick=toolsRender;
  $("#docsBtn").onclick=()=>openTemplate(current?current.id:"upsc-a4");
});
