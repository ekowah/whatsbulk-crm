const $ = (id) => document.getElementById(id);
const state = { contacts: [], templates: [], activeTab: "contacts" };
const uid = () => (globalThis.crypto?.randomUUID?.() || String(Date.now()) + Math.random().toString(16).slice(2));
const cleanPhone = value => String(value || "").replace(/[^0-9]/g, "");
const escapeText = value => String(value ?? "");
function saveState() {
  return chrome.storage.local.set({ whatsbulkContacts: state.contacts, whatsbulkTemplates: state.templates });
}
function setStatus(id, message) { $(id).textContent = message; }
function switchTab(tab) {
  state.activeTab = tab;
  $("contactsView").classList.toggle("hidden", tab !== "contacts");
  $("templatesView").classList.toggle("hidden", tab !== "templates");
  document.querySelectorAll(".tab").forEach(button => button.classList.toggle("active", button.dataset.tab === tab));
}
document.querySelectorAll(".tab").forEach(button => button.addEventListener("click", () => switchTab(button.dataset.tab)));
function updateStats() {
  $("contactCount").textContent = state.contacts.length;
  $("templateCount").textContent = state.templates.length;
}
function renderContacts() {
  const query = $("search").value.trim().toLowerCase();
  const list = state.contacts.filter(c => [c.name,c.phone,c.company,c.email,c.tag,c.notes].some(v => String(v || "").toLowerCase().includes(query)));
  $("contactList").replaceChildren();
  if (!list.length) {
    const empty = document.createElement("div"); empty.className = "panel empty";
    empty.textContent = state.contacts.length ? "Kontak tidak ditemukan." : "Belum ada kontak. Tambahkan kontak pertama Anda di atas.";
    $("contactList").append(empty); return;
  }
  list.forEach(contact => {
    const card = document.createElement("article"); card.className = "contact";
    const head = document.createElement("div"); head.className = "contact-head";
    const info = document.createElement("div");
    const name = document.createElement("div"); name.className = "contact-name"; name.textContent = contact.name;
    const phone = document.createElement("div"); phone.className = "phone"; phone.textContent = contact.phone + (contact.company ? " · " + contact.company : "");
    const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = contact.tag || "Lainnya";
    info.append(name, phone, tag); head.append(info);
    const actions = document.createElement("div"); actions.className = "actions";
    const wa = document.createElement("button"); wa.className = "secondary"; wa.textContent = "Buka WhatsApp";
    wa.addEventListener("click", () => openWhatsApp(contact));
    const edit = document.createElement("button"); edit.className = "secondary"; edit.textContent = "Edit";
    edit.addEventListener("click", () => editContact(contact.id));
    const del = document.createElement("button"); del.className = "secondary danger"; del.textContent = "Hapus";
    del.addEventListener("click", async () => {
      if (!confirm("Hapus kontak " + contact.name + "?")) return;
      state.contacts = state.contacts.filter(c => c.id !== contact.id); await saveState(); renderAll();
    });
    actions.append(wa, edit, del); card.append(head);
    if (contact.notes) { const note = document.createElement("div"); note.className = "contact-note"; note.textContent = contact.notes; card.append(note); }
    card.append(actions); $("contactList").append(card);
  });
}
function openWhatsApp(contact) {
  const selected = state.templates[0];
  const draft = selected ? selected.body : "Halo [Nama], apa kabar?";
  const message = draft.replaceAll("[Nama]", contact.name).replaceAll("[Perusahaan]", contact.company || "");
  const phone = cleanPhone(contact.phone);
  if (phone.length < 8) { alert("Nomor WhatsApp belum valid. Periksa kode negara dan nomor kontak."); return; }
  chrome.tabs.create({ url: "https://wa.me/" + phone + "?text=" + encodeURIComponent(message) });
}
function resetContactForm() {
  $("contactForm").reset(); $("contactId").value = ""; $("formTitle").textContent = "Tambah kontak";
  $("saveContact").textContent = "Simpan kontak"; $("cancelEdit").classList.add("hidden");
}
function editContact(id) {
  const c = state.contacts.find(item => item.id === id); if (!c) return;
  $("contactId").value = c.id; $("name").value = c.name; $("phone").value = c.phone;
  $("company").value = c.company || ""; $("email").value = c.email || "";
  $("tag").value = c.tag || "Lainnya"; $("notes").value = c.notes || "";
  $("formTitle").textContent = "Edit kontak"; $("saveContact").textContent = "Simpan perubahan";
  $("cancelEdit").classList.remove("hidden"); $("name").focus(); window.scrollTo({top:0,behavior:"smooth"});
}
$("contactForm").addEventListener("submit", async event => {
  event.preventDefault();
  const phone = cleanPhone($("phone").value);
  if (phone.length < 8 || phone.length > 15) { setStatus("contactStatus", "Masukkan nomor dengan kode negara, 8–15 digit."); return; }
  const id = $("contactId").value;
  const item = { id: id || uid(), name: $("name").value.trim(), phone, company: $("company").value.trim(), email: $("email").value.trim(), tag: $("tag").value, notes: $("notes").value.trim(), updatedAt: new Date().toISOString() };
  if (id) state.contacts = state.contacts.map(c => c.id === id ? item : c); else state.contacts.unshift(item);
  await saveState(); resetContactForm(); renderAll(); setStatus("contactStatus", "Kontak berhasil disimpan.");
});
$("cancelEdit").addEventListener("click", resetContactForm);
$("search").addEventListener("input", renderContacts);
function renderTemplates() {
  $("templateList").replaceChildren();
  if (!state.templates.length) { const empty=document.createElement("div"); empty.className="panel empty"; empty.textContent="Belum ada template pesan."; $("templateList").append(empty); return; }
  state.templates.forEach(t => {
    const card=document.createElement("div"); card.className="contact";
    const title=document.createElement("div"); title.className="contact-name"; title.textContent=t.name;
    const body=document.createElement("div"); body.className="contact-note"; body.textContent=t.body;
    const actions=document.createElement("div"); actions.className="actions";
    const edit=document.createElement("button"); edit.className="secondary"; edit.textContent="Edit"; edit.addEventListener("click",()=>editTemplate(t.id));
    const del=document.createElement("button"); del.className="secondary danger"; del.textContent="Hapus"; del.addEventListener("click",async()=>{if(!confirm("Hapus template ini?"))return;state.templates=state.templates.filter(x=>x.id!==t.id);await saveState();renderAll();});
    actions.append(edit,del); card.append(title,body,actions); $("templateList").append(card);
  });
}
function resetTemplateForm(){ $("templateForm").reset(); $("templateId").value=""; $("saveTemplate").textContent="Simpan template"; $("cancelTemplateEdit").classList.add("hidden"); }
function editTemplate(id){ const t=state.templates.find(x=>x.id===id);if(!t)return;$("templateId").value=t.id;$("templateName").value=t.name;$("templateBody").value=t.body;$("saveTemplate").textContent="Simpan perubahan";$("cancelTemplateEdit").classList.remove("hidden");$("templateName").focus(); }
$("templateForm").addEventListener("submit",async event=>{
  event.preventDefault();const id=$("templateId").value;const item={id:id||uid(),name:$("templateName").value.trim(),body:$("templateBody").value.trim()};
  if(id)state.templates=state.templates.map(t=>t.id===id?item:t);else state.templates.unshift(item);
  await saveState();resetTemplateForm();renderAll();setStatus("templateStatus","Template berhasil disimpan.");
});
$("cancelTemplateEdit").addEventListener("click",resetTemplateForm);
$("exportBtn").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify({contacts:state.contacts,templates:state.templates},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="whatsbulk-crm-backup.json";a.click();URL.revokeObjectURL(url);
});
function renderAll(){updateStats();renderContacts();renderTemplates();}
async function init(){
  const data=await chrome.storage.local.get(["whatsbulkContacts","whatsbulkTemplates"]);
  state.contacts=Array.isArray(data.whatsbulkContacts)?data.whatsbulkContacts:[];
  state.templates=Array.isArray(data.whatsbulkTemplates)?data.whatsbulkTemplates:[];
  renderAll();
}
init().catch(error=>{console.error(error);setStatus("contactStatus","Gagal memuat data lokal Chrome.");});