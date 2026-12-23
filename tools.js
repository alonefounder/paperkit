// PDF tools - pdf-lib, all client-side
const { PDFDocument, StandardFonts, rgb } = PDFLib;
async function loadPdf(file){ const b=await file.arrayBuffer(); return PDFDocument.load(b,{ignoreEncryption:true}); }
function dl(bytes,name,type){ const url=URL.createObjectURL(new Blob([bytes],{type:type||"application/pdf"})); const a=document.createElement("a"); a.href=url; a.download=name; a.click(); URL.revokeObjectURL(url); }
const PDF_TOOLS=[
 {id:"merge",name:"Merge PDFs",desc:"Pick two or more PDFs in order; they join into one file, pages kept as they are.",multi:true,act:"Merge files",async run(files,out){
   if(files.length<2){out.textContent="pick at least two pdfs";return;}
   const doc=await PDFDocument.create();
   for(const f of files){ const src=await loadPdf(f); const pages=await doc.copyPages(src,src.getPageIndices()); pages.forEach(p=>doc.addPage(p)); }
   const bytes=await doc.save(); dl(bytes,"merged.pdf"); out.textContent=`merged ${files.length} files`;
 }},
 {id:"imgpdf",name:"Images to PDF",desc:"JPG or PNG images become one PDF, one image per page, in the order picked.",multi:true,act:"Make PDF",async run(files,out){
   if(!files.length){out.textContent="pick at least one image";return;}
   const doc=await PDFDocument.create();
   for(const f of files){ const b=await f.arrayBuffer(); let img;
     try{ img = /png$/i.test(f.type)||/\.png$/i.test(f.name) ? await doc.embedPng(b) : await doc.embedJpg(b); }
     catch(e){ try{ img=await doc.embedJpg(b);}catch(e2){ out.textContent=`could not read ${f.name}`; return; } }
     const page=doc.addPage([img.width,img.height]); page.drawImage(img,{x:0,y:0,width:img.width,height:img.height});
   }
   dl(await doc.save(),"images.pdf"); out.textContent=`${files.length} pages made`;
 }},
 {id:"extract",name:"Extract pages",desc:"Keep only the pages you name, like 1-3,5,8-10. The rest are dropped.",multi:false,act:"Extract",extra:{k:"pages",l:"Pages to keep",ph:"1-3,5,8-10"},async run(files,out,pagesVal){
   const f=files[0]; if(!f){out.textContent="pick a pdf";return;}
   const want=(pagesVal||"").split(",").flatMap(s=>{ s=s.trim(); const m=s.match(/^(\d+)-(\d+)$/); if(m){const a=+m[1],b=+m[2],r=[];for(let i=Math.min(a,b);i<=Math.max(a,b);i++)r.push(i);return r;} return s? [parseInt(s,10)]:[];}).filter(n=>n>0);
   if(!want.length){out.textContent="name pages like 1-3,5";return;}
   const src=await loadPdf(f); const doc=await PDFDocument.create(); const max=src.getPageCount();
   const ok=want.filter(n=>n<=max); const copied=await doc.copyPages(src,ok.map(n=>n-1)); copied.forEach(p=>doc.addPage(p));
   dl(await doc.save(),(f.name.replace(/\.pdf$/i,"")||"pdf")+"-extract.pdf"); out.textContent=`kept ${ok.length} of ${max} pages`;
 }},
 {id:"numbers",name:"Add page numbers",desc:"Stamps 1, 2, 3 at the bottom centre of every page.",multi:false,act:"Stamp numbers",async run(files,out){
   const f=files[0]; if(!f){out.textContent="pick a pdf";return;}
   const doc=await loadPdf(f); const font=await doc.embedFont(StandardFonts.Helvetica);
   doc.getPages().forEach((p,i)=>{ const t=String(i+1); const w=font.widthOfTextAtSize(t,11);
     p.drawText(t,{x:p.getWidth()/2-w/2,y:22,size:11,font,color:rgb(.25,.25,.25)}); });
   dl(await doc.save(),(f.name.replace(/\.pdf$/i,"")||"pdf")+"-numbered.pdf"); out.textContent="numbers stamped";
 }},
 {id:"flatten",name:"JPG preview of a PDF",desc:"Renders each page to a JPG at chosen dpi, zipped not needed, downloads one file per page.",multi:false,act:"Render pages",extra:{k:"dpi",l:"DPI (72 / 150 / 300)",ph:"150"},async run(files,out,dpiVal){
   const f=files[0]; if(!f){out.textContent="pick a pdf";return;}
   out.textContent="rendering...";
   const scale=(parseFloat(dpiVal)||150)/72; const buf=await f.arrayBuffer();
   const pdfjs=window.pdfjsLib; pdfjs.GlobalWorkerOptions.workerSrc="./vendor/pdf.worker.min.js";
   const pdf=await pdfjs.getDocument({data:buf}).promise;
   for(let i=1;i<=pdf.numPages;i++){ const page=await pdf.getPage(i); const vp=page.getViewport({scale});
     const c=document.createElement("canvas"); c.width=vp.width; c.height=vp.height; const ctx=c.getContext("2d");
     await page.render({canvasContext:ctx,viewport:vp}).promise; c.toBlob(b=>dl(b,(f.name.replace(/\.pdf$/i,"")||"page")+"-"+i+".jpg","image/jpeg"),"image/jpeg",.9); }
   out.textContent=`${pdf.numPages} pages rendered`;
 }}
];
window.PK_PDF_TOOLS=PDF_TOOLS;
