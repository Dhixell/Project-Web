// DapurKita: interaktivitas DOM, event handling, dan penyimpanan localStorage.
const $ = (selector) => document.querySelector(selector);
const rupiah = (value) => new Intl.NumberFormat("id-ID", {style:"currency", currency:"IDR", maximumFractionDigits:0}).format(value);
const today = new Date();
$("#todayLabel").textContent = today.toLocaleDateString("id-ID", {day:"numeric", month:"short", year:"numeric"});

const defaultData = {
  stock: [
    {id:1,name:"Beras",category:"Sembako",qty:5,unit:"kg",emoji:"🍚",updated:"Hari ini"},
    {id:2,name:"Telur",category:"Protein",qty:8,unit:"butir",emoji:"🥚",updated:"Hari ini"},
    {id:3,name:"Minyak goreng",category:"Sembako",qty:1,unit:"liter",emoji:"🫗",updated:"Kemarin"},
    {id:4,name:"Mi instan",category:"Makanan cepat saji",qty:10,unit:"bungkus",emoji:"🍜",updated:"Kemarin"},
    {id:5,name:"Bawang merah",category:"Bumbu",qty:2,unit:"ons",emoji:"🧅",updated:"2 hari lalu"},
    {id:6,name:"Gula",category:"Sembako",qty:3,unit:"kg",emoji:"🧂",updated:"2 hari lalu"}
  ],
  schedules: [
    {id:1,date:dateOffset(0),meal:"Nasi goreng dan telur",person:"Axell",time:"18.00"},
    {id:2,date:dateOffset(1),meal:"Sayur sop dan tempe",person:"Habibi",time:"18.30"},
    {id:3,date:dateOffset(2),meal:"Ayam kecap",person:"Ahmad Rizqi",time:"19.00"}
  ],
  tasks: [
    {id:1,title:"Membersihkan kompor",person:"Axell",due:"Hari ini",done:false},
    {id:2,title:"Mencuci peralatan makan",person:"Habibi",due:"Hari ini",done:true},
    {id:3,title:"Membuang sampah dapur",person:"Ahmad Rizqi",due:"Besok",done:false},
    {id:4,title:"Mengepel lantai dapur",person:"Ryfaathir",due:"Besok",done:false}
  ],
  expenses: [
    {id:1,name:"Belanja bahan makanan",date:dateOffset(-1),person:"Axell",amount:250000},
    {id:2,name:"Gas LPG",date:dateOffset(-3),person:"Habibi",amount:200000}
  ]
};
function dateOffset(offset){const d=new Date();d.setDate(d.getDate()+offset);return d.toISOString().slice(0,10)}
function loadData(){try{return JSON.parse(localStorage.getItem("dapurKitaData"))||structuredClone(defaultData)}catch{return structuredClone(defaultData)}}
let data=loadData();
function save(){localStorage.setItem("dapurKitaData",JSON.stringify(data));renderAll()}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2500)}
function formatDate(value){return new Date(value+"T00:00:00").toLocaleDateString("id-ID",{day:"numeric",month:"short"})}
function esc(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

// Navigasi halaman: event delegation pada tombol menu dan shortcut.
function showPage(page){
  document.querySelectorAll(".page").forEach(el=>el.classList.toggle("active",el.id===`page-${page}`));
  document.querySelectorAll(".nav-link").forEach(el=>el.classList.toggle("active",el.dataset.page===page));
  const active=$(`.nav-link[data-page="${page}"]`);
  $("#breadcrumbTitle").textContent=active?active.textContent.trim():"Dashboard";
  $("#sidebar").classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-page]").forEach(btn=>btn.addEventListener("click",()=>showPage(btn.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(btn=>btn.addEventListener("click",()=>showPage(btn.dataset.goto)));
$("#menuToggle").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));

// Modal form dinamis untuk stok, jadwal, tugas, dan transaksi.
let modalType=null;
function field(label,name,type="text",placeholder="",required=true,options=null){
  let control=options?`<select name="${name}" ${required?"required":""}>${options.map(o=>`<option value="${esc(o)}">${esc(o)}</option>`).join("")}</select>`:
    `<input name="${name}" type="${type}" placeholder="${placeholder}" ${required?"required":""} ${type==="number"?'min="1"':''}>`;
  return `<div class="field"><label for="f-${name}">${label}</label>${control}</div>`;
}
function openModal(type){
  modalType=type;
  const configs={
    stock:{title:"Tambah bahan makanan",fields:field("Nama bahan","name","text","Contoh: Tomat")+field("Kategori","category","text","Contoh: Sayuran")+field("Jumlah","qty","number","Jumlah")+field("Satuan","unit","text","kg / butir / liter")},
    schedule:{title:"Tambah jadwal memasak",fields:field("Tanggal","date","date")+field("Menu masakan","meal","text","Contoh: Tumis kangkung")+field("Penanggung jawab","person","text","Nama penghuni")+field("Waktu","time","time")},
    task:{title:"Tambah tugas dapur",fields:field("Nama tugas","title","text","Contoh: Membersihkan meja")+field("Penanggung jawab","person","text","Nama penghuni")+field("Tenggat","due","text","Contoh: Besok")},
    expense:{title:"Catat pengeluaran",fields:field("Nama pengeluaran","name","text","Contoh: Belanja sayur")+field("Tanggal","date","date")+field("Dibayar oleh","person","text","Nama penghuni")+field("Jumlah (Rp)","amount","number","Contoh: 50000")}
  };
  $("#modalTitle").textContent=configs[type].title;$("#modalFields").innerHTML=configs[type].fields;
  if(type==="expense"){$('#modalFields [name="date"]').value=dateOffset(0)}
  $("#modalBackdrop").classList.remove("hidden");
  setTimeout(()=>$("#modalFields input")?.focus(),50);
}
function closeModal(){$("#modalBackdrop").classList.add("hidden");$("#modalForm").reset();modalType=null}
$("#closeModal").addEventListener("click",closeModal);$("#cancelModal").addEventListener("click",closeModal);
$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
$("#addStockBtn").addEventListener("click",()=>openModal("stock"));
$("#addScheduleBtn").addEventListener("click",()=>openModal("schedule"));
$("#addTaskBtn").addEventListener("click",()=>openModal("task"));
$("#addExpenseBtn").addEventListener("click",()=>openModal("expense"));
$("#modalForm").addEventListener("submit",e=>{
  e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget).entries());const id=Date.now();
  if(modalType==="stock")data.stock.unshift({id,name:f.name,category:f.category,qty:Number(f.qty),unit:f.unit,emoji:"🥬",updated:"Baru saja"});
  if(modalType==="schedule")data.schedules.push({id,date:f.date,meal:f.meal,person:f.person,time:f.time});
  if(modalType==="task")data.tasks.push({id,title:f.title,person:f.person,due:f.due,done:false});
  if(modalType==="expense")data.expenses.unshift({id,name:f.name,date:f.date,person:f.person,amount:Number(f.amount)});
  const label={stock:"Bahan berhasil ditambahkan",schedule:"Jadwal berhasil ditambahkan",task:"Tugas berhasil ditambahkan",expense:"Pengeluaran berhasil dicatat"}[modalType];
  closeModal();save();toast(label);
});

// Stok: pencarian, filter kondisi, dan hapus data.
function renderStock(){
  const q=$("#stockSearch").value.toLowerCase(),filter=$("#stockFilter").value;
  const rows=data.stock.filter(x=>x.name.toLowerCase().includes(q)||x.category.toLowerCase().includes(q)).filter(x=>filter==="all"||(filter==="low"?x.qty<=2:x.qty>2));
  $("#stockTable").innerHTML=rows.map(x=>`<tr><td><div class="food-cell"><span class="food-emoji">${x.emoji||"🥬"}</span><strong>${esc(x.name)}</strong></div></td><td>${esc(x.category)}</td><td><strong>${x.qty} ${esc(x.unit)}</strong></td><td><span class="status ${x.qty<=2?"low":"safe"}">${x.qty<=2?"Hampir habis":"Tersedia"}</span></td><td>${esc(x.updated)}</td><td><div class="row-actions"><button class="small-action" data-stock-edit="${x.id}">+1</button><button class="small-action delete" data-stock-delete="${x.id}">Hapus</button></div></td></tr>`).join("");
  $("#stockEmpty").classList.toggle("hidden",rows.length!==0);
}
$("#stockSearch").addEventListener("input",renderStock);$("#stockFilter").addEventListener("change",renderStock);
$("#stockTable").addEventListener("click",e=>{
  const add=e.target.closest("[data-stock-edit]"),del=e.target.closest("[data-stock-delete]");
  if(add){const item=data.stock.find(x=>x.id===Number(add.dataset.stockEdit));item.qty++;item.updated="Baru saja";save();toast("Jumlah stok diperbarui")}
  if(del){data.stock=data.stock.filter(x=>x.id!==Number(del.dataset.stockDelete));save();toast("Bahan dihapus dari daftar")}
});

// Render jadwal dan daftar tugas.
function renderSchedules(){
  const sorted=[...data.schedules].sort((a,b)=>a.date.localeCompare(b.date));
  const item=x=>`<div class="schedule-item"><div class="date-chip"><strong>${formatDate(x.date).split(" ")[0]}</strong><small>${formatDate(x.date).split(" ").slice(1).join(" ")}</small></div><div class="schedule-detail"><strong>${esc(x.meal)}</strong><small>${esc(x.time)} · ${esc(x.person)}</small></div><span class="person-tag">${esc(x.person)}</span></div>`;
  $("#dashboardSchedule").innerHTML=sorted.slice(0,3).map(item).join("")||'<p class="muted">Belum ada jadwal memasak.</p>';
  $("#scheduleCards").innerHTML=sorted.map(x=>`<article class="schedule-card"><div class="date-chip"><strong>${formatDate(x.date).split(" ")[0]}</strong><small>${formatDate(x.date).split(" ").slice(1).join(" ")}</small></div><div class="schedule-detail"><strong>${esc(x.meal)}</strong><small>${esc(x.time)} · Penanggung jawab: ${esc(x.person)}</small></div><button class="small-action delete" data-schedule-delete="${x.id}">Hapus</button></article>`).join("")||'<div class="panel muted">Belum ada jadwal. Tambahkan jadwal pertama.</div>';
  $("#statSchedule").innerHTML=`${data.schedules.length} <small>jadwal</small>`;
}
$("#scheduleCards").addEventListener("click",e=>{const b=e.target.closest("[data-schedule-delete]");if(!b)return;data.schedules=data.schedules.filter(x=>x.id!==Number(b.dataset.scheduleDelete));save();toast("Jadwal dihapus")});
function renderTasks(){
  const done=data.tasks.filter(x=>x.done).length;
  $("#taskSummary").innerHTML=`<div class="task-summary-card"><span>Total tugas</span><strong>${data.tasks.length}</strong></div><div class="task-summary-card"><span>Selesai</span><strong>${done}</strong></div><div class="task-summary-card"><span>Belum selesai</span><strong>${data.tasks.length-done}</strong></div>`;
  $("#taskList").innerHTML=data.tasks.map(x=>`<article class="task-card ${x.done?"done":""}"><input class="task-check" type="checkbox" aria-label="Tandai ${esc(x.title)} selesai" data-task-check="${x.id}" ${x.done?"checked":""}><div class="task-info"><strong>${esc(x.title)}</strong><small>${esc(x.person)} · Tenggat ${esc(x.due)}</small></div><span class="status ${x.done?"safe":"low"}">${x.done?"Selesai":"Berjalan"}</span><button class="small-action delete" data-task-delete="${x.id}">Hapus</button></article>`).join("")||'<div class="panel muted">Belum ada tugas dapur.</div>';
}
$("#taskList").addEventListener("change",e=>{const c=e.target.closest("[data-task-check]");if(!c)return;const t=data.tasks.find(x=>x.id===Number(c.dataset.taskCheck));t.done=c.checked;save();toast("Status tugas diperbarui")});
$("#taskList").addEventListener("click",e=>{const b=e.target.closest("[data-task-delete]");if(!b)return;data.tasks=data.tasks.filter(x=>x.id!==Number(b.dataset.taskDelete));save();toast("Tugas dihapus")});

// Patungan: total, rata-rata, riwayat transaksi, dan pembagian per orang.
function renderExpenses(){
  const total=data.expenses.reduce((s,x)=>s+x.amount,0),per=total/4;
  $("#expenseTotal").textContent=rupiah(total);$("#expensePerPerson").textContent=rupiah(per);$("#splitAmount").textContent=rupiah(per);
  $("#dashboardExpense").textContent=rupiah(total);$("#statExpense").textContent=rupiah(total);
  $("#expenseTable").innerHTML=data.expenses.map(x=>`<tr><td><strong>${esc(x.name)}</strong></td><td>${formatDate(x.date)}</td><td>${esc(x.person)}</td><td><strong>${rupiah(x.amount)}</strong></td><td><button class="small-action delete" data-expense-delete="${x.id}">Hapus</button></td></tr>`).join("");
  $("#expenseEmpty").classList.toggle("hidden",data.expenses.length!==0);
  $("#dashboardTransactions").innerHTML=data.expenses.slice(0,2).map(x=>`<div class="mini-transaction"><span>${esc(x.name)}</span><span>${rupiah(x.amount)}</span></div>`).join("")||'<p class="muted">Belum ada transaksi.</p>';
}
$("#expenseTable").addEventListener("click",e=>{const b=e.target.closest("[data-expense-delete]");if(!b)return;data.expenses=data.expenses.filter(x=>x.id!==Number(b.dataset.expenseDelete));save();toast("Transaksi dihapus")});
function renderDashboard(){const low=data.stock.filter(x=>x.qty<=2).length;$("#statStock").innerHTML=`${data.stock.length} <small>item</small>`;$("#lowStockText").textContent=`${low} bahan hampir habis`}
function renderAll(){renderStock();renderSchedules();renderTasks();renderExpenses();renderDashboard()}
renderAll();
