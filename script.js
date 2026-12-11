// DapurKita Tahap 3: integrasi REST API dengan Fetch API, Async/Await, AbortController, dan DOM.
const $ = (selector) => document.querySelector(selector);
const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const today = new Date();
$("#todayLabel").textContent = today.toLocaleDateString("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const API_BASE_URL =
  window.API_BASE_URL ||
  (window.location.protocol !== "file:" &&
  (window.location.port === "" || window.location.port === "80")
    ? "./backend/public/api"
    : "http://localhost:8000/api");

const REQUEST_TIMEOUT_MS = 8000;

const state = {
  stock: [],
  schedules: [],
  tasks: [],
  expenses: [],
  memberCount: 4,
};

function dateOffset(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

function formatDate(value) {
  if (!value) return "-";
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

function toast(message, variant = "default") {
  const el = $("#toast");
  el.textContent = message;
  el.classList.remove("success", "error");
  if (variant === "success" || variant === "error") {
    el.classList.add(variant);
  }
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 3000);
}

function setBannerLoading(isLoading, message = "Memuat data dari server...") {
  const banner = $("#apiBanner");
  const spinner = $("#apiSpinner");
  const retryBtn = $("#retryLoadBtn");
  const text = $("#apiBannerText");

  if (isLoading) {
    banner.classList.remove("hidden", "error");
    spinner.classList.remove("hidden");
    retryBtn.classList.add("hidden");
    text.textContent = message;
  } else {
    banner.classList.add("hidden");
    spinner.classList.add("hidden");
  }
}

function setBannerError(message) {
  const banner = $("#apiBanner");
  const spinner = $("#apiSpinner");
  const retryBtn = $("#retryLoadBtn");
  const text = $("#apiBannerText");

  banner.classList.remove("hidden");
  banner.classList.add("error");
  spinner.classList.add("hidden");
  retryBtn.classList.remove("hidden");
  text.textContent = message;
}

/**
 * Helper Fetch API dengan timeout AbortController dan penanganan HTTP error.
 */
async function apiRequest(endpoint, options = {}, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok || (payload && payload.success === false)) {
      const serverMsg = payload?.message || `HTTP ${response.status} (${response.statusText})`;
      throw new Error(serverMsg);
    }

    return payload;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Koneksi ke server melebihi batas waktu (timeout).");
    }
    if (error instanceof TypeError) {
      throw new Error("Gagal terhubung ke server API. Pastikan backend PHP aktif.");
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function loadAllData() {
  setBannerLoading(true, "Memuat data DapurKita dari server...");
  try {
    const [stockRes, schedulesRes, tasksRes, expensesRes] = await Promise.all([
      apiRequest("/food-stock"),
      apiRequest("/schedules"),
      apiRequest("/tasks"),
      apiRequest("/expenses"),
    ]);

    state.stock = Array.isArray(stockRes?.data) ? stockRes.data : [];
    state.schedules = Array.isArray(schedulesRes?.data) ? schedulesRes.data : [];
    state.tasks = Array.isArray(tasksRes?.data) ? tasksRes.data : [];
    state.expenses = Array.isArray(expensesRes?.data) ? expensesRes.data : [];
    state.memberCount = Number(expensesRes?.meta?.memberCount) || 4;

    setBannerLoading(false);
    renderAll();
  } catch (error) {
    setBannerError(error.message || "Gagal memuat data dari server.");
    toast(error.message || "Gagal memuat data dari server.", "error");
    renderAll();
  }
}

$("#retryLoadBtn").addEventListener("click", loadAllData);

// Navigasi halaman: event delegation pada tombol menu dan shortcut.
function showPage(page) {
  document.querySelectorAll(".page").forEach((el) => el.classList.toggle("active", el.id === `page-${page}`));
  document.querySelectorAll(".nav-link").forEach((el) => el.classList.toggle("active", el.dataset.page === page));
  const active = $(`.nav-link[data-page="${page}"]`);
  $("#breadcrumbTitle").textContent = active ? active.textContent.trim() : "Dashboard";
  $("#sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.querySelectorAll("[data-page]").forEach((btn) => btn.addEventListener("click", () => showPage(btn.dataset.page)));
document.querySelectorAll("[data-goto]").forEach((btn) => btn.addEventListener("click", () => showPage(btn.dataset.goto)));
$("#menuToggle").addEventListener("click", () => $("#sidebar").classList.toggle("open"));

// Modal form dinamis untuk stok, jadwal, tugas, dan transaksi.
let modalState = { type: null, id: null };

function field(label, name, type = "text", placeholder = "", required = true, value = "") {
  const minAttr = type === "number" ? 'min="1"' : "";
  return `<div class="field"><label for="f-${name}">${label}</label><input id="f-${name}" name="${name}" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}" ${required ? "required" : ""} ${minAttr}></div>`;
}

function openModal(type, existingItem = null) {
  modalState = { type, id: existingItem ? existingItem.id : null };
  const isEdit = Boolean(existingItem);

  const configs = {
    stock: {
      title: isEdit ? "Edit bahan makanan" : "Tambah bahan makanan",
      fields:
        field("Nama bahan", "name", "text", "Contoh: Tomat", true, existingItem?.name || "") +
        field("Kategori", "category", "text", "Contoh: Sayuran", true, existingItem?.category || "") +
        field("Jumlah", "qty", "number", "Jumlah", true, existingItem?.qty ?? "") +
        field("Satuan", "unit", "text", "kg / butir / liter", true, existingItem?.unit || ""),
    },
    schedule: {
      title: "Tambah jadwal memasak",
      fields:
        field("Tanggal", "date", "date", "", true, dateOffset(0)) +
        field("Menu masakan", "meal", "text", "Contoh: Tumis kangkung") +
        field("Penanggung jawab", "person", "text", "Nama penghuni") +
        field("Waktu", "time", "time", "", true, "18:00"),
    },
    task: {
      title: "Tambah tugas dapur",
      fields:
        field("Nama tugas", "title", "text", "Contoh: Membersihkan meja") +
        field("Penanggung jawab", "person", "text", "Nama penghuni") +
        field("Tenggat", "due", "text", "Contoh: Besok"),
    },
    expense: {
      title: "Catat pengeluaran",
      fields:
        field("Nama pengeluaran", "name", "text", "Contoh: Belanja sayur") +
        field("Tanggal", "date", "date", "", true, dateOffset(0)) +
        field("Dibayar oleh", "person", "text", "Nama penghuni") +
        field("Jumlah (Rp)", "amount", "number", "Contoh: 50000"),
    },
  };

  $("#modalTitle").textContent = configs[type].title;
  $("#modalFields").innerHTML = configs[type].fields;
  $("#modalBackdrop").classList.remove("hidden");
  setTimeout(() => $("#modalFields input")?.focus(), 50);
}

function closeModal() {
  $("#modalBackdrop").classList.add("hidden");
  $("#modalForm").reset();
  modalState = { type: null, id: null };
}

$("#closeModal").addEventListener("click", closeModal);
$("#cancelModal").addEventListener("click", closeModal);
$("#modalBackdrop").addEventListener("click", (e) => {
  if (e.target.id === "modalBackdrop") closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});
$("#addStockBtn").addEventListener("click", () => openModal("stock"));
$("#addScheduleBtn").addEventListener("click", () => openModal("schedule"));
$("#addTaskBtn").addEventListener("click", () => openModal("task"));
$("#addExpenseBtn").addEventListener("click", () => openModal("expense"));

function validateModalInput(type, raw) {
  const cleaned = {};
  for (const [k, v] of Object.entries(raw)) {
    cleaned[k] = typeof v === "string" ? v.trim() : v;
  }

  if (type === "stock") {
    if (!cleaned.name || !cleaned.category || !cleaned.unit) {
      return { error: "Nama bahan, kategori, dan satuan wajib diisi." };
    }
    const qty = Number(cleaned.qty);
    if (!Number.isFinite(qty) || qty < 1) {
      return { error: "Jumlah bahan harus berupa angka minimal 1." };
    }
    return { data: { ...cleaned, qty } };
  }

  if (type === "schedule") {
    if (!cleaned.date || !cleaned.meal || !cleaned.person || !cleaned.time) {
      return { error: "Tanggal, menu, penanggung jawab, dan waktu wajib diisi." };
    }
    return { data: cleaned };
  }

  if (type === "task") {
    if (!cleaned.title || !cleaned.person || !cleaned.due) {
      return { error: "Nama tugas, penanggung jawab, dan tenggat wajib diisi." };
    }
    return { data: cleaned };
  }

  if (type === "expense") {
    if (!cleaned.name || !cleaned.date || !cleaned.person) {
      return { error: "Nama pengeluaran, tanggal, dan pembayar wajib diisi." };
    }
    const amount = Number(cleaned.amount);
    if (!Number.isFinite(amount) || amount < 1) {
      return { error: "Jumlah pengeluaran harus lebih dari Rp 0." };
    }
    return { data: { ...cleaned, amount } };
  }

  return { error: "Tipe form tidak dikenal." };
}

$("#modalForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const { type, id } = modalState;
  if (!type) return;

  const raw = Object.fromEntries(new FormData(e.currentTarget).entries());
  const validated = validateModalInput(type, raw);
  if (validated.error) {
    toast(validated.error, "error");
    return;
  }

  const saveBtn = $("#saveModal");
  const originalText = saveBtn.textContent;
  saveBtn.disabled = true;
  saveBtn.textContent = "Menyimpan...";

  try {
    if (type === "stock") {
      if (id) {
        const res = await apiRequest(`/food-stock/${id}`, {
          method: "PUT",
          body: JSON.stringify(validated.data),
        });
        state.stock = state.stock.map((item) => (item.id === id ? res.data : item));
        toast("Stok bahan berhasil diperbarui", "success");
      } else {
        const res = await apiRequest("/food-stock", {
          method: "POST",
          body: JSON.stringify({ ...validated.data, emoji: "🥬" }),
        });
        state.stock.unshift(res.data);
        toast("Bahan berhasil ditambahkan", "success");
      }
    } else if (type === "schedule") {
      const res = await apiRequest("/schedules", {
        method: "POST",
        body: JSON.stringify(validated.data),
      });
      state.schedules.push(res.data);
      toast("Jadwal berhasil ditambahkan", "success");
    } else if (type === "task") {
      const res = await apiRequest("/tasks", {
        method: "POST",
        body: JSON.stringify(validated.data),
      });
      state.tasks.push(res.data);
      toast("Tugas berhasil ditambahkan", "success");
    } else if (type === "expense") {
      const res = await apiRequest("/expenses", {
        method: "POST",
        body: JSON.stringify(validated.data),
      });
      state.expenses.unshift(res.data);
      if (res?.meta?.memberCount) {
        state.memberCount = Number(res.meta.memberCount);
      }
      toast("Pengeluaran berhasil dicatat", "success");
    }

    closeModal();
    renderAll();
  } catch (error) {
    toast(error.message || "Gagal menyimpan data.", "error");
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = originalText;
  }
});

// Stok: pencarian, filter kondisi, +1, edit, dan hapus data.
function renderStock() {
  const q = $("#stockSearch").value.toLowerCase();
  const filter = $("#stockFilter").value;
  const rows = state.stock
    .filter((x) => x.name.toLowerCase().includes(q) || x.category.toLowerCase().includes(q))
    .filter((x) => (filter === "all" ? true : filter === "low" ? x.qty <= 2 : x.qty > 2));

  $("#stockTable").innerHTML = rows
    .map(
      (x) => `<tr>
        <td><div class="food-cell"><span class="food-emoji">${x.emoji || "🥬"}</span><strong>${esc(x.name)}</strong></div></td>
        <td>${esc(x.category)}</td>
        <td><strong>${x.qty} ${esc(x.unit)}</strong></td>
        <td><span class="status ${x.qty <= 2 ? "low" : "safe"}">${x.qty <= 2 ? "Hampir habis" : "Tersedia"}</span></td>
        <td>${esc(x.updated)}</td>
        <td>
          <div class="row-actions">
            <button class="small-action" data-stock-plus="${x.id}">+1</button>
            <button class="small-action" data-stock-edit="${x.id}">Edit</button>
            <button class="small-action delete" data-stock-delete="${x.id}">Hapus</button>
          </div>
        </td>
      </tr>`
    )
    .join("");

  $("#stockEmpty").classList.toggle("hidden", rows.length !== 0);
}

$("#stockSearch").addEventListener("input", renderStock);
$("#stockFilter").addEventListener("change", renderStock);

$("#stockTable").addEventListener("click", async (e) => {
  const plusBtn = e.target.closest("[data-stock-plus]");
  const editBtn = e.target.closest("[data-stock-edit]");
  const delBtn = e.target.closest("[data-stock-delete]");

  if (plusBtn) {
    const id = Number(plusBtn.dataset.stockPlus);
    plusBtn.disabled = true;
    try {
      const res = await apiRequest(`/food-stock/${id}`, {
        method: "PUT",
        body: JSON.stringify({ increment: 1 }),
      });
      state.stock = state.stock.map((x) => (x.id === id ? res.data : x));
      renderAll();
      toast("Jumlah stok diperbarui", "success");
    } catch (error) {
      toast(error.message || "Gagal memperbarui stok.", "error");
    } finally {
      plusBtn.disabled = false;
    }
    return;
  }

  if (editBtn) {
    const id = Number(editBtn.dataset.stockEdit);
    const item = state.stock.find((x) => x.id === id);
    if (item) openModal("stock", item);
    return;
  }

  if (delBtn) {
    const id = Number(delBtn.dataset.stockDelete);
    delBtn.disabled = true;
    try {
      await apiRequest(`/food-stock/${id}`, { method: "DELETE" });
      state.stock = state.stock.filter((x) => x.id !== id);
      renderAll();
      toast("Bahan dihapus dari daftar", "success");
    } catch (error) {
      toast(error.message || "Gagal menghapus bahan.", "error");
      delBtn.disabled = false;
    }
  }
});

// Render jadwal dan daftar tugas.
function renderSchedules() {
  const sorted = [...state.schedules].sort((a, b) => a.date.localeCompare(b.date));
  const item = (x) =>
    `<div class="schedule-item"><div class="date-chip"><strong>${formatDate(x.date).split(" ")[0]}</strong><small>${formatDate(x.date).split(" ").slice(1).join(" ")}</small></div><div class="schedule-detail"><strong>${esc(x.meal)}</strong><small>${esc(x.time)} · ${esc(x.person)}</small></div><span class="person-tag">${esc(x.person)}</span></div>`;

  $("#dashboardSchedule").innerHTML = sorted.slice(0, 3).map(item).join("") || '<p class="muted">Belum ada jadwal memasak.</p>';
  $("#scheduleCards").innerHTML =
    sorted
      .map(
        (x) =>
          `<article class="schedule-card"><div class="date-chip"><strong>${formatDate(x.date).split(" ")[0]}</strong><small>${formatDate(x.date).split(" ").slice(1).join(" ")}</small></div><div class="schedule-detail"><strong>${esc(x.meal)}</strong><small>${esc(x.time)} · Penanggung jawab: ${esc(x.person)}</small></div><button class="small-action delete" data-schedule-delete="${x.id}">Hapus</button></article>`
      )
      .join("") || '<div class="panel muted">Belum ada jadwal. Tambahkan jadwal pertama.</div>';

  $("#statSchedule").innerHTML = `${state.schedules.length} <small>jadwal</small>`;
}

$("#scheduleCards").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-schedule-delete]");
  if (!b) return;
  const id = Number(b.dataset.scheduleDelete);
  b.disabled = true;
  try {
    await apiRequest(`/schedules/${id}`, { method: "DELETE" });
    state.schedules = state.schedules.filter((x) => x.id !== id);
    renderAll();
    toast("Jadwal dihapus", "success");
  } catch (error) {
    toast(error.message || "Gagal menghapus jadwal.", "error");
    b.disabled = false;
  }
});

function renderTasks() {
  const done = state.tasks.filter((x) => x.done).length;
  $("#taskSummary").innerHTML = `<div class="task-summary-card"><span>Total tugas</span><strong>${state.tasks.length}</strong></div><div class="task-summary-card"><span>Selesai</span><strong>${done}</strong></div><div class="task-summary-card"><span>Belum selesai</span><strong>${state.tasks.length - done}</strong></div>`;
  $("#taskList").innerHTML =
    state.tasks
      .map(
        (x) =>
          `<article class="task-card ${x.done ? "done" : ""}"><input class="task-check" type="checkbox" aria-label="Tandai ${esc(x.title)} selesai" data-task-check="${x.id}" ${x.done ? "checked" : ""}><div class="task-info"><strong>${esc(x.title)}</strong><small>${esc(x.person)} · Tenggat ${esc(x.due)}</small></div><span class="status ${x.done ? "safe" : "low"}">${x.done ? "Selesai" : "Berjalan"}</span><button class="small-action delete" data-task-delete="${x.id}">Hapus</button></article>`
      )
      .join("") || '<div class="panel muted">Belum ada tugas dapur.</div>';
}

$("#taskList").addEventListener("change", async (e) => {
  const c = e.target.closest("[data-task-check]");
  if (!c) return;
  const id = Number(c.dataset.taskCheck);
  const nextDone = c.checked;
  c.disabled = true;

  try {
    const res = await apiRequest(`/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify({ done: nextDone }),
    });
    state.tasks = state.tasks.map((x) => (x.id === id ? res.data : x));
    renderAll();
    toast("Status tugas diperbarui", "success");
  } catch (error) {
    c.checked = !nextDone;
    toast(error.message || "Gagal memperbarui status tugas.", "error");
  } finally {
    c.disabled = false;
  }
});

$("#taskList").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-task-delete]");
  if (!b) return;
  const id = Number(b.dataset.taskDelete);
  b.disabled = true;
  try {
    await apiRequest(`/tasks/${id}`, { method: "DELETE" });
    state.tasks = state.tasks.filter((x) => x.id !== id);
    renderAll();
    toast("Tugas dihapus", "success");
  } catch (error) {
    toast(error.message || "Gagal menghapus tugas.", "error");
    b.disabled = false;
  }
});

// Patungan: total, rata-rata, riwayat transaksi, dan pembagian per orang.
function renderExpenses() {
  const total = state.expenses.reduce((s, x) => s + Number(x.amount), 0);
  const per = total / Math.max(1, state.memberCount);
  $("#expenseTotal").textContent = rupiah(total);
  $("#expensePerPerson").textContent = rupiah(per);
  $("#splitAmount").textContent = rupiah(per);
  $("#dashboardExpense").textContent = rupiah(total);
  $("#statExpense").textContent = rupiah(total);
  $("#expenseTable").innerHTML = state.expenses
    .map(
      (x) =>
        `<tr><td><strong>${esc(x.name)}</strong></td><td>${formatDate(x.date)}</td><td>${esc(x.person)}</td><td><strong>${rupiah(x.amount)}</strong></td><td><button class="small-action delete" data-expense-delete="${x.id}">Hapus</button></td></tr>`
    )
    .join("");
  $("#expenseEmpty").classList.toggle("hidden", state.expenses.length !== 0);
  $("#dashboardTransactions").innerHTML =
    state.expenses
      .slice(0, 2)
      .map((x) => `<div class="mini-transaction"><span>${esc(x.name)}</span><span>${rupiah(x.amount)}</span></div>`)
      .join("") || '<p class="muted">Belum ada transaksi.</p>';
}

$("#expenseTable").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-expense-delete]");
  if (!b) return;
  const id = Number(b.dataset.expenseDelete);
  b.disabled = true;
  try {
    const res = await apiRequest(`/expenses/${id}`, { method: "DELETE" });
    state.expenses = state.expenses.filter((x) => x.id !== id);
    if (res?.meta?.memberCount) {
      state.memberCount = Number(res.meta.memberCount);
    }
    renderAll();
    toast("Transaksi dihapus", "success");
  } catch (error) {
    toast(error.message || "Gagal menghapus transaksi.", "error");
    b.disabled = false;
  }
});

function renderDashboard() {
  const low = state.stock.filter((x) => x.qty <= 2).length;
  $("#statStock").innerHTML = `${state.stock.length} <small>item</small>`;
  $("#lowStockText").textContent = `${low} bahan hampir habis`;
}

function renderAll() {
  renderStock();
  renderSchedules();
  renderTasks();
  renderExpenses();
  renderDashboard();
}

renderAll();
loadAllData();
