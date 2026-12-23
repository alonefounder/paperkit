// PaperKit templates - browser-local document builders
const esc = s => (s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const nl = s => esc(s).replace(/\n/g,"<br>");
const lines = n => Array.from({length:n},()=>"<div></div>").join("");
const words = s => (s||"").trim().split(/\s+/).filter(Boolean).length;
const today = () => new Date().toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});

const TEMPLATES = [
{
 id:"upsc-a4", name:"UPSC answer sheet (A4)", cat:"Exam desk", phone:false,
 hint:"Print on A4 and write by hand, or type the answer here to check your length before writing. Keep answers full: intro, body, conclusion.",
 fields:[
  {k:"date",l:"Date",t:"date",d:1},
  {k:"paper",l:"Paper",t:"select",opts:["GS Paper 1","GS Paper 2","GS Paper 3","GS Paper 4 (Ethics)","Essay","Optional Paper 1","Optional Paper 2"]},
  {k:"qno",l:"Question number",t:"text",ph:"e.g. Q.5(a)"},
  {k:"marks",l:"Marks",t:"select",opts:["10","15","20"]},
  {k:"q",l:"Question",t:"textarea",ph:"Paste the question exactly as asked"},
  {k:"target",l:"Word target",t:"select",opts:["150","250"]},
  {k:"ans",l:"Draft answer (typed practice, optional)",t:"textarea",ph:"Type a full draft: intro, body points, conclusion. Live word count below.",big:1}
 ],
 render(d){
  const tgt=+ (d.target||150); const wc=words(d.ans); const left=tgt-wc;
  const status = d.ans ? (left>=0?`<span style="color:#1d4ed8">${wc} words, ${left} still available</span>`:`<span style="color:#9a3412">${wc} words, ${-left} over target</span>`) : `<span style="color:#666">target ${tgt} words</span>`;
  const rows = tgt===250?26:16;
  return `<div class="doc">
   <div class="meta"><span>Date: <b>${esc(d.date||"")}</b></span><span>${esc(d.paper||"")}</span><span>${esc(d.qno||"")}</span><span>Marks: ${esc(d.marks||"")}</span></div>
   <div class="q">${nl(d.q)}</div>
   <div class="wordcount">${status} &middot; keep answers full, never truncated</div>
   ${d.ans?`<p style="white-space:pre-line;margin-bottom:10px">${nl(d.ans)}</p>`:""}
   <div class="lines">${lines(rows)}</div>
   <div class="marks" style="margin-top:10px">Structure: intro (2-3 lines) &middot; body with subheadings/diagram &middot; conclusion with forward look</div>
  </div>`;
 }
},
{
 id:"upsc-phone", name:"UPSC answer sheet (phone format)", cat:"Exam desk", phone:true,
 hint:"Narrow phone-width sheet for practising answers you photograph and review on the go.",
 fields:[
  {k:"date",l:"Date",t:"date",d:1},
  {k:"paper",l:"Paper",t:"select",opts:["GS Paper 1","GS Paper 2","GS Paper 3","GS Paper 4 (Ethics)","Essay","Optional Paper 1","Optional Paper 2"]},
  {k:"qno",l:"Question number",t:"text",ph:"e.g. Q.5(a)"},
  {k:"marks",l:"Marks",t:"select",opts:["10","15","20"]},
  {k:"q",l:"Question",t:"textarea",ph:"Paste the question"},
  {k:"target",l:"Word target",t:"select",opts:["150","250"]}
 ],
 render(d){
  const rows=(+ (d.target||150))===250?24:15;
  return `<div class="doc">
   <div class="meta"><span>${esc(d.date||"")}</span><span>${esc(d.qno||"")}</span><span>${esc(d.marks||"")}m</span></div>
   <div class="q" style="font-size:14px">${nl(d.q)}</div>
   <div class="lines">${lines(rows)}</div>
  </div>`;
 }
},
{
 id:"study-log", name:"Recall + error-log entry", cat:"Exam desk", phone:false,
 hint:"One 30-minute fallback block: one recall question, one timed outline, one diagram, one error-log line. Re-quiz the miss on day 1, 3 and 7.",
 fields:[
  {k:"date",l:"Date",t:"date",d:1},
  {k:"topic",l:"Subject / topic",t:"text",ph:"e.g. Modern History - 1857 revolt"},
  {k:"rq",l:"Recall question (asked cold, no notes)",t:"textarea",ph:"The question you answered from memory"},
  {k:"outline",l:"Timed answer outline (what you recalled)",t:"textarea",ph:"Bullet the skeleton you produced in the time box",big:1},
  {k:"miss",l:"What was wrong or truncated",t:"textarea",ph:"Name the miss plainly: forgotten date, thin intro, no diagram"},
  {k:"fix",l:"Fix to carry forward",t:"textarea",ph:"The one correction you will drill"}
 ],
 render(d){
  const d1=new Date(d.date||Date.now()), plus=n=>new Date(d1.getTime()+n*864e5).toLocaleDateString("en-IN",{day:"numeric",month:"short"});
  return `<div class="doc">
   <div class="meta"><span>Date: <b>${esc(d.date||"")}</b></span><span>${esc(d.topic||"")}</span></div>
   <div class="q">Recall question</div><p>${nl(d.rq)}</p>
   <div class="q">Timed outline</div><p>${nl(d.outline)}</p>
   <div class="grid2" style="margin:10px 0"><div class="box" style="min-height:120px"><span style="font-size:11px;color:#666">Diagram / map space</span></div><div>
     <div class="q" style="margin-top:0">Error log</div><p>${nl(d.miss)}</p>
     <div class="q">Fix</div><p>${nl(d.fix)}</p></div></div>
   <div class="marks">Re-quiz this miss on: ${plus(1)} &middot; ${plus(3)} &middot; ${plus(7)}</div>
  </div>`;
 }
},
{
 id:"resume", name:"Resume (student, single column)", cat:"Career", phone:false,
 hint:"Clean single-column, ATS-friendly. One page. education lines as: degree | institute | year | score.",
 fields:[
  {k:"name",l:"Full name",t:"text",ph:"Your name"},
  {k:"contact",l:"Contact line",t:"text",ph:"email · phone · city"},
  {k:"links",l:"Links",t:"text",ph:"portfolio · github · linkedin (one line)"},
  {k:"summary",l:"Summary (2-3 lines)",t:"textarea",ph:"Who you are, what you build or study, what you want next"},
  {k:"edu",l:"Education",t:"textarea",ph:"B.Sc. | University | 2020 | 7.1 CGPA\nSenior Secondary | School | 2015 | 88.6%",big:1},
  {k:"skills",l:"Skills",t:"textarea",ph:"Comma-separated, grouped if needed"},
  {k:"projects",l:"Projects",t:"textarea",ph:"Project - what it does - stack - link",big:1},
  {k:"awards",l:"Achievements",t:"textarea",ph:"One per line"}
 ],
 render(d){
  const rows=s=>(s||"").split("\n").filter(x=>x.trim()).map(x=>`<div class="kv">&bull; ${nl(x)}</div>`).join("");
  return `<div class="doc">
   <div class="letterhead"><h1>${esc(d.name||"")}</h1><p>${esc(d.contact||"")}</p>${d.links?`<p>${esc(d.links)}</p>`:""}</div>
   ${d.summary?`<div class="q">Summary</div><p>${nl(d.summary)}</p>`:""}
   <div class="q">Education</div>${rows(d.edu)}
   ${d.skills?`<div class="q">Skills</div><p>${nl(d.skills)}</p>`:""}
   ${d.projects?`<div class="q">Projects</div>${rows(d.projects)}`:""}
   ${d.awards?`<div class="q">Achievements</div>${rows(d.awards)}`:""}
  </div>`;
 }
},
{
 id:"cover", name:"Cover letter", cat:"Career", phone:false,
 hint:"One page, three paragraphs: why you, what you bring, the ask.",
 fields:[
  {k:"to",l:"Hiring manager / company",t:"text",ph:"e.g. Hiring Team, Acme Labs"},
  {k:"addr",l:"Company address line",t:"text",ph:"City"},
  {k:"role",l:"Role applying for",t:"text",ph:"e.g. Product Engineer"},
  {k:"body",l:"Letter body",t:"textarea",ph:"Para 1: who you are and why this role.\nPara 2: two proof points.\nPara 3: the ask + availability.",big:1},
  {k:"from",l:"Your name",t:"text"},
  {k:"contact",l:"Your contact line",t:"text",ph:"email · phone"}
 ],
 render(d){
  return `<div class="doc">
   <div class="block">${esc(d.from||"")}\n${esc(d.contact||"")}\n${today()}</div>
   <div class="block">${esc(d.to||"")}\n${esc(d.addr||"")}</div>
   <div class="block"><b>Subject: Application for ${esc(d.role||"")}</b></div>
   <div class="block">Dear Sir or Madam,</div>
   <div class="block">${nl(d.body)}</div>
   <div class="block">Sincerely,\n${esc(d.from||"")}</div>
  </div>`;
 }
},
{
 id:"letter", name:"Formal application letter (Indian format)", cat:"Everyday India", phone:false,
 hint:"Sender block, date, receiver, subject line, salutation, body, closing. Works for offices, banks, departments.",
 fields:[
  {k:"from",l:"Sender details",t:"textarea",ph:"Name\nAddress\nPhone"},
  {k:"to",l:"Receiver",t:"textarea",ph:"The Officer in Charge\nOffice / department\nAddress"},
  {k:"subj",l:"Subject",t:"text",ph:"e.g. Request for correction of name in records"},
  {k:"body",l:"Body",t:"textarea",ph:"Respected Sir/Madam,\n\nState the request, the facts, and any document numbers.\n\nParagraph 3: what you want done and by when.",big:1},
  {k:"place",l:"Place",t:"text"},
  {k:"name",l:"Name (signs above)",t:"text"}
 ],
 render(d){
  return `<div class="doc">
   <div class="block">${nl(d.from)}</div>
   <div class="block">Date: ${today()}</div>
   <div class="block">To,\n${nl(d.to)}</div>
   <div class="block"><b>Subject: ${esc(d.subj||"")}</b></div>
   <div class="block">${nl(d.body)}</div>
   <div class="block">Yours faithfully,\n<b>${esc(d.name||"")}</b>\nPlace: ${esc(d.place||"")}</div>
  </div>`;
 }
},
{
 id:"invoice", name:"Invoice", cat:"Work", phone:false,
 hint:"One item per line as: description | qty | rate. Totals compute themselves. Currency defaults to rupees.",
 fields:[
  {k:"biz",l:"From (business / your name)",t:"text",ph:"Alone"},
  {k:"bcontact",l:"Contact line",t:"text",ph:"email · site"},
  {k:"to",l:"Bill to",t:"textarea",ph:"Client name\nAddress"},
  {k:"invno",l:"Invoice number",t:"text",ph:"INV-001"},
  {k:"items",l:"Items",t:"textarea",ph:"Description | qty | rate",big:1},
  {k:"tax",l:"Tax %",t:"text",ph:"0"},
  {k:"notes",l:"Notes",t:"textarea",ph:"Payment terms, due date, thanks line"}
 ],
 render(d){
  const items=(d.items||"").split("\n").filter(x=>x.trim()).map(l=>{
   const p=l.split("|").map(s=>s.trim()); const q=parseFloat(p[1])||0,r=parseFloat(p[2])||0;
   return `<tr><td>${esc(p[0]||"")}</td><td>${q}</td><td>${r?r.toFixed(2):"0.00"}</td><td>${(q*r).toFixed(2)}</td></tr>`;
  }).join("");
  const sub=(d.items||"").split("\n").filter(x=>x.trim()).reduce((a,l)=>{const p=l.split("|");return a+((parseFloat(p[1])||0)*(parseFloat(p[2])||0))},0);
  const tax=parseFloat(d.tax)||0; const taxv=sub*tax/100; const tot=sub+taxv;
  const inr=n=>"\u20B9"+n.toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
  return `<div class="doc">
   <div class="letterhead"><h1>INVOICE ${esc(d.invno||"")}</h1><p><b>${esc(d.biz||"")}</b> &middot; ${esc(d.bcontact||"")}</p></div>
   <div class="block"><b>Bill to:</b>\n${nl(d.to)}</div>
   <table><tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr>${items}
   <tr><td colspan="3" style="text-align:right"><b>Subtotal</b></td><td>${inr(sub)}</td></tr>
   <tr><td colspan="3" style="text-align:right"><b>Tax (${tax}%)</b></td><td>${inr(taxv)}</td></tr>
   <tr><td colspan="3" style="text-align:right"><b>Total due</b></td><td><b>${inr(tot)}</b></td></tr></table>
   ${d.notes?`<div class="block" style="margin-top:14px;font-size:12.5px">${nl(d.notes)}</div>`:""}
   <div class="signblock"><div>${esc(d.biz||"")}</div><div>Received by</div></div>
  </div>`;
 }
},
{
 id:"receipt", name:"Receipt (money received)", cat:"Work", phone:false,
 hint:"A clean acknowledgement of money received, with amount in words.",
 fields:[
  {k:"from",l:"Received from",t:"text",ph:"Payer name"},
  {k:"amt",l:"Amount (number)",t:"text",ph:"5000"},
  {k:"for",l:"Towards",t:"text",ph:"e.g. website development, Dec 2026"},
  {k:"mode",l:"Mode",t:"select",opts:["UPI","Cash","Bank transfer","Cheque","Card"]},
  {k:"ref",l:"Reference / UTR",t:"text",ph:"if any"},
  {k:"by",l:"Received by",t:"text",ph:"Your name / business"}
 ],
 render(d){
  const n=parseFloat(d.amt)||0;
  const w=["","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
  const tens=["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
  const num2=x=>x<20?w[x]:tens[Math.floor(x/10)]+(x%10?" "+w[x%10]:"");
  const numwords=x=>{x=Math.floor(x);if(!x)return "zero";let s="";const cr=Math.floor(x/1e7);if(cr)s+=num2(cr)+" crore ";x%=1e7;const lk=Math.floor(x/1e5);if(lk)s+=num2(lk)+" lakh ";x%=1e5;const th=Math.floor(x/1e3);if(th)s+=num2(th)+" thousand ";x%=1e3;if(x)s+=num2(x);return s.trim();};
  return `<div class="doc">
   <div class="letterhead"><h1>RECEIPT</h1><p>${today()}</p></div>
   <div class="block">Received with thanks from <b>${esc(d.from||"")}</b> the sum of <b>${"\u20B9"+n.toLocaleString("en-IN")}</b> (Rupees ${numwords(n)} only) towards <b>${esc(d["for"]||"")}</b>, by ${esc(d.mode||"")}${d.ref?`, reference ${esc(d.ref)}`:""}.</div>
   <div class="signblock"><div>Receiver: ${esc(d.by||"")}</div><div>Date: ${today()}</div></div>
  </div>`;
 }
},
{
 id:"declaration", name:"Self-declaration / undertaking", cat:"Everyday India", phone:false,
 hint:"General self-declaration layout for offices that ask for one on plain paper. Fill the declaration text yourself; nothing here is legal advice.",
 fields:[
  {k:"who",l:"Declarant details",t:"textarea",ph:"Name\nSon/Daughter of\nAddress\nAadhaar-linked contact (as the office asks)"},
  {k:"text",l:"Declaration text",t:"textarea",ph:"I, [name], hereby declare that ...",big:1},
  {k:"place",l:"Place",t:"text"},
  {k:"date",l:"Date",t:"date",d:1}
 ],
 render(d){
  return `<div class="doc">
   <div class="letterhead"><h1>SELF-DECLARATION</h1></div>
   <div class="block">${nl(d.who)}</div>
   <div class="block" style="margin-top:16px">I, the undersigned, hereby declare as follows:</div>
   <div class="block">${nl(d.text)}</div>
   <div class="block">I declare that the above is true to the best of my knowledge and belief, and I understand that any false statement may attract action under the applicable law.</div>
   <div class="signblock"><div>Place: ${esc(d.place||"")}</div><div>Date: ${esc(d.date||"")}</div></div>
   <div class="signblock" style="margin-top:60px"><div>Signature of declarant</div><div>Name: ${esc((d.who||"").split("\n")[0]||"")}</div></div>
   <div class="stampbox">Offices that insist on stamp paper or notarisation will say so in their checklist; this sheet is for plain-paper declarations.</div>
  </div>`;
 }
},
{
 id:"weekplan", name:"Weekly study plan", cat:"Exam desk", phone:false,
 hint:"Seven days, one focus line each, plus the non-negotiables row. Keeps the week honest on paper.",
 fields:[
  {k:"weekof",l:"Week of",t:"date",d:1},
  {k:"days",l:"Daily focus (one line per day, Mon-Sun)",t:"textarea",ph:"Mon: Modern History revision set A\nTue: Botany P1 unit test\n...",big:1},
  {k:"nonneg",l:"Non-negotiables (daily)",t:"textarea",ph:"e.g. 30-min fallback block, 1 PYQ set, error log"}
 ],
 render(d){
  const names=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  const ds=(d.days||"").split("\n").filter(x=>x.trim());
  const rows=names.map((n,i)=>`<tr><td><b>${n}</b></td><td>${esc(ds[i]||"")}</td></tr>`).join("");
  return `<div class="doc">
   <div class="letterhead"><h1>Study plan</h1><p>Week of ${esc(d.weekof||"")}</p></div>
   <table><tr><th style="width:80px">Day</th><th>Focus</th></tr>${rows}</table>
   ${d.nonneg?`<div class="q" style="margin-top:14px">Every day, no exceptions</div><p>${nl(d.nonneg)}</p>`:""}
  </div>`;
 }
}
];
window.PK_TEMPLATES=TEMPLATES; window.PK_WORDS=words;
