const $ = id => document.getElementById(id);
const state = {contacts:[],templates:[],schedules:[],activeTab:"contacts",visibleContacts:[],importRows:[],bulkQueue:[],bulkIndex:0};
const uid = () => globalThis.crypto?.randomUUID?.() || String(Date.now())+Math.random().toString(16).slice(2);
const cleanPhone = value => String(value||"").replace(/[^0-9]/g,"");
const saveState = () => chrome.storage.local.set({whatsbulkContacts:state.contacts,whatsbulkTemplates:state.templates});
const setStatus = (id,msg) => $(id).textContent=msg;
function switchTab(tab){state.activeTab=tab;["contacts","bulk","reminders","templates","schedule"].forEach(x=>$(x+"View").classList.toggle("hidden",x!==tab));document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));if(tab==="bulk")renderBulk();if(tab==="reminders")renderReminders();if(tab==="schedule")renderSchedules();}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>switchTab(b.dataset.tab)));
function nextDate(dateValue){if(!dateValue)return null;const parts=dateValue.split("-").map(Number);if(parts.length!==3)return null;const now=new Date();now.setHours(0,0,0,0);let d=new Date(now.getFullYear(),parts[1]-1,parts[2]);if(d<now)d.setFullYear(now.getFullYear()+1);return d;}
function upcoming(){const out=[];state.contacts.forEach(c=>{[["Ulang tahun",c.birthday],["Anniversary",c.anniversary]].forEach(([type,value])=>{const d=nextDate(value);if(d){const days=Math.round((d-new Date(new Date().setHours(0,0,0,0)))/86400000);if(days<=30)out.push({contact:c,type,date:d,days});}});});return out.sort((a,b)=>a.days-b.days);}
function updateStats(){ $("contactCount").textContent=state.contacts.length;$("templateCount").textContent=state.templates.length;$("reminderCount").textContent=upcoming().length;}
function renderContacts(){const q=$("search").value.trim().toLowerCase();const list=state.contacts.filter(c=>[c.name,c.phone,c.company,c.email,c.tag,c.notes].some(v=>String(v||"").toLowerCase().includes(q)));state.visibleContacts=list;$("contactList").replaceChildren();$("selectAll").checked=false;
if(!list.length){const e=document.createElement("div");e.className="panel empty";e.textContent=state.contacts.length?"Kontak tidak ditemukan.":"Belum ada kontak. Tambahkan kontak pertama Anda."; $("contactList").append(e);return;}
list.forEach(c=>{const card=document.createElement("article");card.className="contact";const head=document.createElement("div");head.className="contact-head";const check=document.createElement("input");check.type="checkbox";check.className="check contact-check";check.dataset.id=c.id;const info=document.createElement("div");info.className="contact-info";const name=document.createElement("div");name.className="contact-name";name.textContent=c.name;const phone=document.createElement("div");phone.className="phone";phone.textContent=c.phone+(c.company?" · "+c.company:"");const tag=document.createElement("span");tag.className="tag";tag.textContent=c.tag||"Lainnya";info.append(name,phone,tag);head.append(check,info);card.append(head);
const dates=[c.birthday?"Ulang tahun: "+c.birthday:"",c.anniversary?"Anniversary: "+c.anniversary:""].filter(Boolean).join(" · ");if(dates){const d=document.createElement("div");d.className="contact-note";d.textContent=dates;card.append(d);}if(c.notes){const n=document.createElement("div");n.className="contact-note";n.textContent=c.notes;card.append(n);}
const actions=document.createElement("div");actions.className="actions";const wa=document.createElement("button");wa.className="secondary";wa.textContent="WhatsApp";wa.addEventListener("click",()=>openWhatsApp(c));const edit=document.createElement("button");edit.className="secondary";edit.textContent="Edit";edit.addEventListener("click",()=>editContact(c.id));const del=document.createElement("button");del.className="secondary danger";del.textContent="Hapus";del.addEventListener("click",async()=>{if(!confirm("Hapus kontak "+c.name+"?"))return;state.contacts=state.contacts.filter(x=>x.id!==c.id);await saveState();renderAll();});actions.append(wa,edit,del);card.append(actions);$("contactList").append(card);});}
function messageFor(contact,template){return (template?.body||"Halo [Nama], apa kabar?").replaceAll("[Nama]",contact.name).replaceAll("[Perusahaan]",contact.company||"");}
function openWhatsApp(contact,template){const phone=cleanPhone(contact.phone);if(phone.length<8||phone.length>15){alert("Nomor WhatsApp tidak valid.");return;}chrome.tabs.create({url:"https://wa.me/"+phone+"?text="+encodeURIComponent(messageFor(contact,template))});}
function selectedTemplate(){if(!state.templates.length)return null;const preferred=state.templates.find(t=>t.type==="Umum")||state.templates[0];return preferred;}
$("prepareSelected").addEventListener("click",()=>{const ids=[...document.querySelectorAll(".contact-check:checked")].map(x=>x.dataset.id);if(!ids.length){alert("Pilih minimal satu kontak.");return;}if(ids.length>10){alert("Pilih maksimal 10 kontak dalam satu proses.");return;}if(!confirm("Siapkan draf WhatsApp untuk "+ids.length+" kontak? Setiap pesan akan dibuka terpisah dan tetap perlu diperiksa serta dikirim manual."))return;const template=selectedTemplate();ids.forEach((id,i)=>{const c=state.contacts.find(x=>x.id===id);if(c)setTimeout(()=>openWhatsApp(c,template),i*500);});});
$("selectAll").addEventListener("change",e=>document.querySelectorAll(".contact-check").forEach(x=>x.checked=e.target.checked));
function resetContactForm(){$("contactForm").reset();$("contactId").value="";$("formTitle").textContent="Tambah kontak";$("saveContact").textContent="Simpan kontak";$("cancelEdit").classList.add("hidden");}
function editContact(id){const c=state.contacts.find(x=>x.id===id);if(!c)return;["name","phone","company","email","tag","notes","birthday","anniversary"].forEach(k=>$(k).value=c[k]||"");$("contactId").value=c.id;$("formTitle").textContent="Edit kontak";$("saveContact").textContent="Simpan perubahan";$("cancelEdit").classList.remove("hidden");$("name").focus();window.scrollTo({top:0,behavior:"smooth"});}
$("contactForm").addEventListener("submit",async e=>{e.preventDefault();const phone=cleanPhone($("phone").value);if(phone.length<8||phone.length>15){setStatus("contactStatus","Gunakan nomor dengan kode negara, 8–15 digit.");return;}const id=$("contactId").value;const item={id:id||uid(),name:$("name").value.trim(),phone,company:$("company").value.trim(),email:$("email").value.trim(),tag:$("tag").value,notes:$("notes").value.trim(),birthday:$("birthday").value,anniversary:$("anniversary").value,updatedAt:new Date().toISOString()};if(id)state.contacts=state.contacts.map(c=>c.id===id?item:c);else state.contacts.unshift(item);await saveState();resetContactForm();renderAll();setStatus("contactStatus","Kontak berhasil disimpan.");});
$("cancelEdit").addEventListener("click",resetContactForm);$("search").addEventListener("input",renderContacts);
function renderReminders(){$("reminderList").replaceChildren();const items=upcoming();if(!items.length){const e=document.createElement("div");e.className="empty";e.textContent="Belum ada ulang tahun atau anniversary dalam 30 hari ke depan."; $("reminderList").append(e);return;}items.forEach(item=>{const row=document.createElement("div");row.className="reminder";const title=document.createElement("strong");title.textContent=item.contact.name+" · "+item.type;const sub=document.createElement("span");sub.textContent=item.date.toLocaleDateString("id-ID",{day:"numeric",month:"long"})+" · "+(item.days===0?"Hari ini":item.days+" hari lagi");const btn=document.createElement("button");btn.className="secondary";btn.style.float="right";btn.textContent="Buat ucapan";btn.addEventListener("click",()=>{const t=state.templates.find(x=>x.type===item.type)||state.templates.find(x=>x.type==="Umum")||null;openWhatsApp(item.contact,t);});row.append(btn,title,sub);$("reminderList").append(row);});}
function renderTemplates(){$("templateList").replaceChildren();if(!state.templates.length){const e=document.createElement("div");e.className="panel empty";e.textContent="Belum ada template pesan."; $("templateList").append(e);return;}state.templates.forEach(t=>{const card=document.createElement("div");card.className="contact";const title=document.createElement("div");title.className="contact-name";title.textContent=t.name+" · "+(t.type||"Umum");const body=document.createElement("div");body.className="contact-note";body.textContent=t.body;const actions=document.createElement("div");actions.className="actions";const edit=document.createElement("button");edit.className="secondary";edit.textContent="Edit";edit.addEventListener("click",()=>editTemplate(t.id));const del=document.createElement("button");del.className="secondary danger";del.textContent="Hapus";del.addEventListener("click",async()=>{if(!confirm("Hapus template ini?"))return;state.templates=state.templates.filter(x=>x.id!==t.id);await saveState();renderAll();});actions.append(edit,del);card.append(title,body,actions);$("templateList").append(card);});}
function resetTemplateForm(){$("templateForm").reset();$("templateId").value="";$("saveTemplate").textContent="Simpan template";$("cancelTemplateEdit").classList.add("hidden");}
function editTemplate(id){const t=state.templates.find(x=>x.id===id);if(!t)return;$("templateId").value=t.id;$("templateName").value=t.name;$("templateBody").value=t.body;$("templateType").value=t.type||"Umum";$("saveTemplate").textContent="Simpan perubahan";$("cancelTemplateEdit").classList.remove("hidden");}
$("templateForm").addEventListener("submit",async e=>{e.preventDefault();const id=$("templateId").value;const item={id:id||uid(),name:$("templateName").value.trim(),body:$("templateBody").value.trim(),type:$("templateType").value};if(id)state.templates=state.templates.map(t=>t.id===id?item:t);else state.templates.unshift(item);await saveState();resetTemplateForm();renderAll();setStatus("templateStatus","Template berhasil disimpan.");});
$("cancelTemplateEdit").addEventListener("click",resetTemplateForm);
$("exportBtn").addEventListener("click",()=>{const blob=new Blob([JSON.stringify({contacts:state.contacts,templates:state.templates},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="whatsbulk-crm-backup.json";a.click();URL.revokeObjectURL(url);});


function normalizeHeader(value){return String(value||"").trim().toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9]/g,"");}
const importHeaders={
 name:["nama","name","fullname","namalengkap","contactname"],
 phone:["nomorwhatsapp","whatsapp","phone","phonenumber","nomorhp","nohp","telepon","nomor","mobile"],
 company:["perusahaan","company","organization","organisasi"],
 email:["email","mail","alamatemail"],
 tag:["label","tag","kategori","category"],
 notes:["catatan","notes","note","keterangan"],
 birthday:["ulangtahun","birthday","dob","tanggallahir"],
 anniversary:["anniversary","tanggalanniversary"]
};
function mapImportRows(rows){
 if(!rows.length)return [];
 const headers=rows[0].map(normalizeHeader);
 const indexes={};Object.entries(importHeaders).forEach(([field,aliases])=>{indexes[field]=headers.findIndex(h=>aliases.includes(h));});
 if(indexes.name<0||indexes.phone<0)throw new Error("Kolom wajib tidak ditemukan. Pastikan ada kolom Nama dan Nomor WhatsApp.");
 return rows.slice(1).map(row=>{
  const get=field=>indexes[field]>=0?String(row[indexes[field]]??"").trim():"";
  return {name:get("name"),phone:cleanPhone(get("phone")),company:get("company"),email:get("email"),tag:get("tag")||"Prospek",notes:get("notes"),birthday:normalizeImportDate(get("birthday")),anniversary:normalizeImportDate(get("anniversary"))};
 }).filter(x=>x.name||x.phone);
}
function normalizeImportDate(value){
 if(value===null||value===undefined||value==="")return "";
 if(typeof value==="number"&&Number.isFinite(value)){const d=XLSX.SSF.parse_date_code(value);if(d)return [d.y,String(d.m).padStart(2,"0"),String(d.d).padStart(2,"0")].join("-");}
 const s=String(value).trim();if(/^\\d{4}-\\d{1,2}-\\d{1,2}$/.test(s)){const p=s.split("-");return p[0]+"-"+p[1].padStart(2,"0")+"-"+p[2].padStart(2,"0");}
 const m=s.match(/^(\\d{1,2})[\\/-](\\d{1,2})[\\/-](\\d{4})$/);if(m)return m[3]+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0");
 return "";
}
$("contactImportFile").addEventListener("change",async e=>{
 const file=e.target.files?.[0];state.importRows=[];$("runImport").disabled=true;
 if(!file){setStatus("importStatus","");return;}
 try{
  const buffer=await file.arrayBuffer();const workbook=XLSX.read(buffer,{type:"array",cellDates:false});
  const first=workbook.SheetNames[0];if(!first)throw new Error("File tidak memiliki lembar kerja.");
  const rows=XLSX.utils.sheet_to_json(workbook.Sheets[first],{header:1,defval:"",raw:true,blankrows:false});
  state.importRows=mapImportRows(rows);
  const valid=state.importRows.filter(x=>x.name&&x.phone.length>=8&&x.phone.length<=15);
  setStatus("importStatus",state.importRows.length+" baris terbaca · "+valid.length+" kontak valid. Kontak dengan nomor yang sudah ada akan dilewati.");
  $("runImport").disabled=valid.length===0;
 }catch(err){setStatus("importStatus","Gagal membaca file: "+(err.message||"Format tidak didukung."));}
});
$("runImport").addEventListener("click",async()=>{
 const valid=state.importRows.filter(x=>x.name&&x.phone.length>=8&&x.phone.length<=15);
 if(!valid.length)return;
 const existing=new Set(state.contacts.map(c=>cleanPhone(c.phone)));
 const seen=new Set();let added=0,duplicates=0,invalid=0;
 valid.forEach(row=>{
  if(existing.has(row.phone)||seen.has(row.phone)){duplicates++;return;}
  seen.add(row.phone);state.contacts.unshift({...row,id:uid(),email:row.email,updatedAt:new Date().toISOString()});added++;
 });
 invalid=state.importRows.length-valid.length;
 await saveState();renderAll();state.importRows=[];$("contactImportFile").value="";$("runImport").disabled=true;
 setStatus("importStatus","Impor selesai: "+added+" ditambahkan, "+duplicates+" duplikat dilewati, "+invalid+" baris tidak valid.");
});
$("downloadImportTemplate").addEventListener("click",()=>{
 const csv="Nama,Nomor WhatsApp,Perusahaan,Email,Label,Catatan,Ulang Tahun,Anniversary\r\nContoh Nama,628123456789,Contoh Perusahaan,nama@email.com,Prospek,Kontak dari pameran,1995-05-20,2020-08-15";
 const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="template-impor-whatsbulk.csv";a.click();URL.revokeObjectURL(url);
});


function renderBulk(){
 const root=$("bulkContactList");if(!root)return;root.replaceChildren();
 const q=$("bulkSearch").value.trim().toLowerCase();
 const list=state.contacts.filter(c=>[c.name,c.phone,c.company,c.tag].some(v=>String(v||"").toLowerCase().includes(q)));
 list.forEach(c=>{
  const row=document.createElement("label");row.className="contact";row.style.display="flex";row.style.alignItems="center";row.style.gap="9px";row.style.cursor="pointer";
  const cb=document.createElement("input");cb.type="checkbox";cb.className="check bulk-check";cb.value=c.id;cb.checked=state.bulkQueue.some(x=>x.id===c.id);
  cb.addEventListener("change",()=>{const idx=state.bulkQueue.findIndex(x=>x.id===c.id);if(cb.checked&&idx<0){state.bulkQueue.push(c);state.bulkIndex=0;}else if(!cb.checked&&idx>=0){state.bulkQueue.splice(idx,1);state.bulkIndex=Math.min(state.bulkIndex,state.bulkQueue.length);}updateBulkProgress();});
  const info=document.createElement("span");info.innerHTML="";
  const name=document.createElement("strong");name.textContent=c.name;
  const sub=document.createElement("small");sub.style.display="block";sub.style.color="#718078";sub.textContent=c.phone+" · "+(c.tag||"Kontak");
  info.append(name,sub);row.append(cb,info);root.append(row);
 });
 if(!list.length){const e=document.createElement("div");e.className="empty";e.textContent="Tidak ada kontak yang cocok.";root.append(e);}
 $("bulkSelectedCount").textContent=state.bulkQueue.length+" dipilih";
 $("bulkSelectAll").checked=list.length>0&&list.every(c=>state.bulkQueue.some(x=>x.id===c.id));
 const sel=$("bulkTemplate");const old=sel.value;sel.replaceChildren();const none=document.createElement("option");none.value="";none.textContent="Tulis pesan sendiri";sel.append(none);
 state.templates.forEach(t=>{const o=document.createElement("option");o.value=t.id;o.textContent=t.name+" ("+(t.type||"Umum")+")";sel.append(o);});sel.value=old;
 updateBulkProgress();
}
function updateBulkProgress(){
 const total=state.bulkQueue.length,done=Math.min(state.bulkIndex,total);
 $("bulkProgress").textContent=total?("Progres antrean: "+done+" dari "+total+" kontak disiapkan. "+(done<total?"Berikutnya: "+state.bulkQueue[done].name:"Semua draf dalam antrean sudah dibuka.")):"Belum ada antrean.";
 $("bulkSelectedCount").textContent=total+" dipilih";
}
$("bulkSearch").addEventListener("input",renderBulk);
$("bulkSelectAll").addEventListener("change",e=>{
 const q=$("bulkSearch").value.trim().toLowerCase();
 const visible=state.contacts.filter(c=>[c.name,c.phone,c.company,c.tag].some(v=>String(v||"").toLowerCase().includes(q)));
 if(e.target.checked){visible.forEach(c=>{if(!state.bulkQueue.some(x=>x.id===c.id))state.bulkQueue.push(c);});}
 else{const ids=new Set(visible.map(c=>c.id));state.bulkQueue=state.bulkQueue.filter(c=>!ids.has(c.id));}
 state.bulkIndex=0;renderBulk();
});
$("bulkTemplate").addEventListener("change",()=>{
 const t=state.templates.find(x=>x.id===$("bulkTemplate").value);if(t)$("bulkMessage").value=t.body;
});
$("bulkReset").addEventListener("click",()=>{
 if(!confirm("Kosongkan pilihan dan reset progres antrean?"))return;
 state.bulkQueue=[];state.bulkIndex=0;$("bulkMessage").value="";$("bulkTemplate").value="";renderBulk();setStatus("bulkStatus","Antrean direset.");
});
$("bulkStart").addEventListener("click",()=>{
 if(!state.bulkQueue.length){setStatus("bulkStatus","Pilih minimal satu kontak terlebih dahulu.");return;}
 const raw=$("bulkMessage").value.trim();if(!raw){setStatus("bulkStatus","Isi pesan atau pilih template terlebih dahulu.");return;}
 if(state.bulkIndex>=state.bulkQueue.length)state.bulkIndex=0;
 const contact=state.bulkQueue[state.bulkIndex];
 const body=messageFor(contact,{body:raw});
 const phone=cleanPhone(contact.phone);
 if(phone.length<8||phone.length>15){setStatus("bulkStatus","Nomor "+contact.name+" tidak valid. Hapus kontak ini dari antrean atau perbaiki datanya.");return;}
 if(!confirm("Buka draf WhatsApp untuk "+contact.name+" ("+(state.bulkIndex+1)+"/"+state.bulkQueue.length+")? Anda tetap harus meninjau dan menekan Kirim di WhatsApp."))return;
 chrome.tabs.create({url:"https://wa.me/"+phone+"?text="+encodeURIComponent(body)},()=>{
  state.bulkIndex++;updateBulkProgress();
  setStatus("bulkStatus","Draf untuk "+contact.name+" dibuka. Setelah selesai meninjau/mengirim, tekan Mulai / lanjutkan untuk kontak berikutnya.");
 });
});
\nfunction renderScheduleOptions(){
 const contactSelect=$("scheduleContact"),templateSelect=$("scheduleTemplate");
 if(!contactSelect||!templateSelect)return;
 const oldContact=contactSelect.value,oldTemplate=templateSelect.value;
 contactSelect.replaceChildren();const empty=document.createElement("option");empty.value="";empty.textContent="Pilih kontak...";contactSelect.append(empty);
 state.contacts.forEach(c=>{const o=document.createElement("option");o.value=c.id;o.textContent=c.name+" · "+c.phone;contactSelect.append(o);});
 templateSelect.replaceChildren();const none=document.createElement("option");none.value="";none.textContent="Pesan default";templateSelect.append(none);
 state.templates.forEach(t=>{const o=document.createElement("option");o.value=t.id;o.textContent=t.name+" ("+(t.type||"Umum")+")";templateSelect.append(o);});
 if(state.contacts.some(c=>c.id===oldContact))contactSelect.value=oldContact;
 if(state.templates.some(t=>t.id===oldTemplate))templateSelect.value=oldTemplate;
}
$("scheduleTemplate").addEventListener("change",()=>{const t=state.templates.find(x=>x.id===$("scheduleTemplate").value);const c=state.contacts.find(x=>x.id===$("scheduleContact").value);if(t)$("scheduleMessage").value=c?messageFor(c,t):t.body;});
$("scheduleContact").addEventListener("change",()=>{const c=state.contacts.find(x=>x.id===$("scheduleContact").value);const t=state.templates.find(x=>x.id===$("scheduleTemplate").value);if(c&&t)$("scheduleMessage").value=messageFor(c,t);});
$("scheduleForm").addEventListener("submit",async e=>{
 e.preventDefault();const contact=state.contacts.find(c=>c.id===$("scheduleContact").value);if(!contact){setStatus("scheduleStatus","Pilih kontak terlebih dahulu.");return;}
 const when=new Date($("scheduleAt").value).getTime();if(!Number.isFinite(when)||when<Date.now()+120000){setStatus("scheduleStatus","Pilih waktu minimal 2 menit dari sekarang.");return;}
 const template=state.templates.find(t=>t.id===$("scheduleTemplate").value);
 const rawBody=$("scheduleMessage").value.trim()||template?.body||"Halo [Nama], apa kabar?";const body=messageFor(contact,{body:rawBody});
 const job={id:uid(),contactId:contact.id,name:contact.name,phone:contact.phone,body,scheduledAt:when,status:"scheduled",createdAt:Date.now()};
 state.schedules.push(job);await chrome.storage.local.set({whatsbulkSchedules:state.schedules});
 await chrome.alarms.create("whatsbulk-schedule-"+job.id,{when});
 $("scheduleForm").reset();renderScheduleOptions();renderSchedules();setStatus("scheduleStatus","Jadwal tersimpan. Notifikasi akan muncul pada waktu yang dipilih.");
});
function renderSchedules(){
 const root=$("scheduleList");if(!root)return;root.replaceChildren();
 const items=[...state.schedules].sort((a,b)=>a.scheduledAt-b.scheduledAt);
 if(!items.length){const e=document.createElement("div");e.className="empty";e.textContent="Belum ada jadwal pesan.";root.append(e);return;}
 items.forEach(job=>{const card=document.createElement("div");card.className="contact";const title=document.createElement("div");title.className="contact-name";title.textContent=job.name+" · "+job.phone;const when=document.createElement("div");when.className="contact-note";when.textContent=new Date(job.scheduledAt).toLocaleString("id-ID")+" · "+(job.status==="scheduled"?"Menunggu":job.status==="notified"?"Notifikasi muncul":"Dibatalkan");const body=document.createElement("div");body.className="contact-note";body.textContent=job.body;card.append(title,when,body);
 const actions=document.createElement("div");actions.className="actions";
 if(job.status==="scheduled"){const cancel=document.createElement("button");cancel.className="secondary danger";cancel.textContent="Batalkan";cancel.addEventListener("click",async()=>{await chrome.alarms.clear("whatsbulk-schedule-"+job.id);job.status="cancelled";await chrome.storage.local.set({whatsbulkSchedules:state.schedules});renderSchedules();});actions.append(cancel);}
 if(job.status==="notified"){const open=document.createElement("button");open.className="secondary";open.textContent="Buka draf WhatsApp";open.addEventListener("click",()=>openWhatsApp({name:job.name,phone:job.phone,company:""},{body:job.body}));actions.append(open);}
 if(actions.childElementCount)card.append(actions);root.append(card);
 });
}

function renderAll(){updateStats();renderContacts();renderTemplates();renderScheduleOptions();if(state.activeTab==="bulk")renderBulk();if(state.activeTab==="reminders")renderReminders();if(state.activeTab==="schedule")renderSchedules();}
async function init(){const data=await chrome.storage.local.get(["whatsbulkContacts","whatsbulkTemplates","whatsbulkSchedules"]);state.contacts=Array.isArray(data.whatsbulkContacts)?data.whatsbulkContacts:[];state.templates=Array.isArray(data.whatsbulkTemplates)?data.whatsbulkTemplates:[];state.schedules=Array.isArray(data.whatsbulkSchedules)?data.whatsbulkSchedules:[];renderAll();}
init().catch(err=>{console.error(err);setStatus("contactStatus","Gagal memuat data lokal Chrome.");});