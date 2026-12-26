// DapurKita — Frontend Integrasi Laravel 12 Sanctum + RBAC + Bukti Pembayaran + Redesign Editorial SaaS
const $ = (selector) => document.querySelector(selector);
const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const today = new Date();
$("#todayLabel").textContent = today.toLocaleDateString("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
$("#welcomeDate").textContent = today
  .toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
  .toUpperCase();

const API_BASE_URL = window.API_BASE_URL || "http://127.0.0.1:8000/api";
const REQUEST_TIMEOUT_MS = 10000;
const TOKEN_STORAGE_KEY = "dapurkita_sanctum_token";
const USER_STORAGE_KEY = "dapurkita_user";
const MAX_PROOF_BYTES = 2 * 1024 * 1024;
const ALLOWED_PROOF_EXTS = ["jpg", "jpeg", "png", "pdf"];

const state = {
  token: localStorage.getItem(TOKEN_STORAGE_KEY) || "",
  user: null,
  stock: [],
  schedules: [],
  tasks: [],
  expenses: [],
  memberCount: 4,
  isLoading: false,
};

function isAdmin() {
  return state.user?.role === "Admin";
}

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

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

function formatDateFull(value) {
  if (!value) return "-";
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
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
  toast.timer = setTimeout(() => el.classList.remove("show"), 3200);
}

function showAuthError(message) {
  const el = $("#authError");
  if (!message) {
    el.textContent = "";
    el.classList.add("hidden");
    return;
  }
  el.textContent = message;
  el.classList.remove("hidden");
}

function setBannerLoading(isLoading, message = "Menyelaraskan data dengan server...") {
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

function saveSession(token, user) {
  state.token = token;
  state.user = user;
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

function clearSession() {
  state.token = "";
  state.user = null;
  state.stock = [];
  state.schedules = [];
  state.tasks = [];
  state.expenses = [];
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

function extractLaravelError(payload, fallback) {
  if (!payload) return fallback;
  if (payload.errors && typeof payload.errors === "object") {
    const firstList = Object.values(payload.errors).flat();
    if (firstList.length > 0) return firstList.join(" ");
  }
  return payload.message || fallback;
}

/**
 * Fetch API helper dengan Laravel Sanctum Bearer Token, timeout AbortController, dan penanganan error.
 */
async function apiRequest(endpoint, options = {}, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const isFormData = options.body instanceof FormData;

  const headers = {
    Accept: "application/json",
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
    ...(options.headers || {}),
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (response.status === 401 && !options.skipAuthRedirect) {
      clearSession();
      showAuthScreen("Sesi login berakhir atau token tidak valid. Silakan masuk kembali.");
      throw new Error(payload?.message || "Sesi login berakhir.");
    }

    if (!response.ok || (payload && payload.success === false)) {
      const serverMsg = extractLaravelError(
        payload,
        `HTTP ${response.status} (${response.statusText})`
      );
      throw new Error(serverMsg);
    }

    return payload;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Koneksi ke server melebihi batas waktu (timeout).");
    }
    if (error instanceof TypeError) {
      throw new Error(
        `Gagal terhubung ke API Laravel (${API_BASE_URL}). Pastikan 'php artisan serve' aktif.`
      );
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function showAuthScreen(errorMessage = "") {
  $("#authOverlay").classList.remove("hidden");
  $("#appShell").classList.add("hidden");
  showAuthError(errorMessage);
}

function applyRoleUI() {
  const user = state.user;
  if (!user) return;

  const firstName = (user.name || "Pengguna").trim().split(/\s+/)[0];
  const initial = (user.avatar_initial || firstName || "U").trim().charAt(0).toUpperCase();
  const role = user.role || "Penghuni";
  const admin = isAdmin();

  $("#sidebarUserName").textContent = user.name || "Pengguna";
  $("#sidebarUserRole").textContent = role;
  $("#sidebarAvatar").textContent = initial;
  $("#topbarAvatar").textContent = initial;
  $("#welcomeHeading").textContent = `${getTimeGreeting()}, ${firstName}`;

  const badge = $("#topbarRoleBadge");
  badge.textContent = role;
  badge.classList.toggle("admin", admin);

  $("#readonlyBanner").classList.toggle("hidden", admin);

  document.querySelectorAll('[data-admin-only="true"]').forEach((el) => {
    el.classList.toggle("hidden", !admin);
  });

  renderSettings();
}

function showAppScreen() {
  $("#authOverlay").classList.add("hidden");
  $("#appShell").classList.remove("hidden");
  showAuthError("");
  applyRoleUI();
}

// Tab switching Login / Register
function switchAuthTab(mode) {
  const isLogin = mode === "login";
  $("#tabLogin").classList.toggle("active", isLogin);
  $("#tabLogin").setAttribute("aria-selected", String(isLogin));
  $("#tabRegister").classList.toggle("active", !isLogin);
  $("#tabRegister").setAttribute("aria-selected", String(!isLogin));
  $("#loginForm").classList.toggle("hidden", !isLogin);
  $("#registerForm").classList.toggle("hidden", isLogin);
  $("#authHeadingTitle").textContent = isLogin ? "Masuk ke akun Anda" : "Buat akun penghuni";
  $("#authHeadingSub").textContent = isLogin
    ? "Lanjutkan pengelolaan dapur dan patungan kontrakan."
    : "Daftar untuk memantau stok, jadwal masak, dan riwayat patungan.";
  showAuthError("");
}

$("#tabLogin").addEventListener("click", () => switchAuthTab("login"));
$("#tabRegister").addEventListener("click", () => switchAuthTab("register"));

// Submit Login
$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  showAuthError("");
  const formData = Object.fromEntries(new FormData(form).entries());
  const btn = $("#loginSubmitBtn");
  const original = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Memproses...";

  try {
    const res = await apiRequest("/login", {
      method: "POST",
      body: JSON.stringify({
        email: String(formData.email || "").trim(),
        password: String(formData.password || ""),
      }),
      skipAuthRedirect: true,
    });

    if (!res?.token || !res?.user) {
      throw new Error("Respons login tidak valid dari server.");
    }

    saveSession(res.token, res.user);
    form.reset();
    showAppScreen();
    toast(`Selamat datang, ${res.user.name}.`, "success");
    await loadAllData();
  } catch (error) {
    showAuthError(error.message || "Gagal login.");
  } finally {
    btn.disabled = false;
    btn.textContent = original;
  }
});

// Submit Register
$("#registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  showAuthError("");
  const formData = Object.fromEntries(new FormData(form).entries());

  if (formData.password !== formData.password_confirmation) {
    showAuthError("Konfirmasi password tidak cocok.");
    return;
  }

  const btn = $("#registerSubmitBtn");
  const original = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Mendaftarkan...";

  try {
    const res = await apiRequest("/register", {
      method: "POST",
      body: JSON.stringify({
        name: String(formData.name || "").trim(),
        email: String(formData.email || "").trim(),
        password: String(formData.password || ""),
        password_confirmation: String(formData.password_confirmation || ""),
      }),
      skipAuthRedirect: true,
    });

    if (!res?.token || !res?.user) {
      throw new Error("Respons registrasi tidak valid dari server.");
    }

    saveSession(res.token, res.user);
    form.reset();
    showAppScreen();
    toast(`Akun ${res.user.name} berhasil didaftarkan.`, "success");
    await loadAllData();
  } catch (error) {
    showAuthError(error.message || "Gagal mendaftar.");
  } finally {
    btn.disabled = false;
    btn.textContent = original;
  }
});

// Logout handler (sidebar & pengaturan)
async function handleLogout(triggerBtn) {
  if (triggerBtn) triggerBtn.disabled = true;
  try {
    if (state.token) {
      await apiRequest("/logout", { method: "POST", skipAuthRedirect: true });
    }
  } catch {
    // Tetap bersihkan sesi lokal walau token sudah expired
  } finally {
    if (triggerBtn) triggerBtn.disabled = false;
    clearSession();
    closeSidebar();
    showPage("dashboard");
    showAuthScreen("");
    toast("Anda telah keluar dari akun.", "success");
  }
}

$("#logoutBtn").addEventListener("click", (e) => handleLogout(e.currentTarget));
$("#settingsLogoutBtn").addEventListener("click", (e) => handleLogout(e.currentTarget));

// Skeleton loading untuk pengalaman muat data yang halus
function renderSkeletons() {
  const rowSkel = (count = 3) =>
    Array.from({ length: count })
      .map(
        () =>
          `<div class="overview-row"><span class="skeleton skeleton-line" style="width:55%"></span><span class="skeleton skeleton-line" style="width:22%"></span></div>`
      )
      .join("");

  $("#dashboardSchedule").innerHTML = rowSkel(3);
  $("#dashboardStock").innerHTML = rowSkel(4);
  $("#dashboardTransactions").innerHTML = rowSkel(3);
  $("#dashboardTasks").innerHTML = rowSkel(3);
}

async function loadAllData() {
  if (!state.token) return;
  state.isLoading = true;
  renderSkeletons();
  setBannerLoading(true, "Menyelaraskan data DapurKita dengan server Laravel...");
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
    if (!state.token) return;
    setBannerError(error.message || "Gagal memuat data dari server.");
    toast(error.message || "Gagal memuat data dari server.", "error");
    renderAll();
  } finally {
    state.isLoading = false;
  }
}

$("#retryLoadBtn").addEventListener("click", loadAllData);

// Navigasi halaman & mobile drawer
function openSidebar() {
  $("#sidebar").classList.add("open");
  $("#sidebarBackdrop").classList.add("show");
}

function closeSidebar() {
  $("#sidebar").classList.remove("open");
  $("#sidebarBackdrop").classList.remove("show");
}

function showPage(page) {
  document.querySelectorAll(".page").forEach((el) => el.classList.toggle("active", el.id === `page-${page}`));
  document.querySelectorAll(".nav-link").forEach((el) => el.classList.toggle("active", el.dataset.page === page));
  const active = $(`.nav-link[data-page="${page}"]`);
  $("#breadcrumbTitle").textContent = active ? active.textContent.trim() : "Dashboard";
  closeSidebar();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-page]").forEach((btn) => btn.addEventListener("click", () => showPage(btn.dataset.page)));
document.querySelectorAll("[data-goto]").forEach((btn) => btn.addEventListener("click", () => showPage(btn.dataset.goto)));
$("#brandHomeLink").addEventListener("click", (e) => {
  e.preventDefault();
  showPage("dashboard");
});
$("#menuToggle").addEventListener("click", () => {
  if ($("#sidebar").classList.contains("open")) closeSidebar();
  else openSidebar();
});
$("#sidebarBackdrop").addEventListener("click", closeSidebar);

// Modal form dinamis untuk CRUD (khusus Admin)
let modalState = { type: null, id: null };

function field(label, name, type = "text", placeholder = "", required = true, value = "") {
  const minAttr = type === "number" ? 'min="1"' : "";
  return `<div class="field"><label for="f-${name}">${label}</label><input id="f-${name}" name="${name}" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}" ${required ? "required" : ""} ${minAttr}></div>`;
}

function openModal(type, existingItem = null) {
  if (!isAdmin()) {
    toast("Hanya Admin yang dapat mengubah data.", "error");
    return;
  }

  modalState = { type, id: existingItem ? existingItem.id : null };
  const isEdit = Boolean(existingItem);

  const configs = {
    stock: {
      title: isEdit ? "Edit bahan makanan" : "Tambah bahan makanan",
      fields:
        field("Nama bahan", "name", "text", "Contoh: Beras pandan wangi", true, existingItem?.name || "") +
        field("Kategori", "category", "text", "Contoh: Sembako / Sayuran", true, existingItem?.category || "") +
        field("Jumlah", "qty", "number", "Jumlah", true, existingItem?.qty ?? "") +
        field("Satuan", "unit", "text", "kg / butir / liter", true, existingItem?.unit || ""),
    },
    schedule: {
      title: "Tambah jadwal memasak",
      fields:
        field("Tanggal", "date", "date", "", true, dateOffset(0)) +
        field("Menu masakan", "meal", "text", "Contoh: Tumis kangkung & tempe") +
        field("Penanggung jawab", "person", "text", "Nama penghuni") +
        field("Waktu", "time", "time", "", true, "18:00"),
    },
    task: {
      title: "Tambah tugas dapur",
      fields:
        field("Nama tugas", "title", "text", "Contoh: Membersihkan kompor") +
        field("Penanggung jawab", "person", "text", "Nama penghuni") +
        field("Tenggat", "due", "text", "Contoh: Besok"),
    },
    expense: {
      title: "Catat pengeluaran",
      fields:
        field("Nama pengeluaran", "name", "text", "Contoh: Belanja sayur mingguan") +
        field("Tanggal", "date", "date", "", true, dateOffset(0)) +
        field("Dibayar oleh", "person", "text", "Nama penghuni") +
        field("Jumlah (Rp)", "amount", "number", "Contoh: 75000"),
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
  if (e.key === "Escape") {
    closeModal();
    closeSidebar();
  }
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
        toast("Stok bahan berhasil diperbarui.", "success");
      } else {
        const res = await apiRequest("/food-stock", {
          method: "POST",
          body: JSON.stringify(validated.data),
        });
        state.stock.unshift(res.data);
        toast("Bahan berhasil ditambahkan.", "success");
      }
    } else if (type === "schedule") {
      const res = await apiRequest("/schedules", {
        method: "POST",
        body: JSON.stringify(validated.data),
      });
      state.schedules.push(res.data);
      toast("Jadwal memasak ditambahkan.", "success");
    } else if (type === "task") {
      const res = await apiRequest("/tasks", {
        method: "POST",
        body: JSON.stringify(validated.data),
      });
      state.tasks.push(res.data);
      toast("Tugas dapur ditambahkan.", "success");
    } else if (type === "expense") {
      const res = await apiRequest("/expenses", {
        method: "POST",
        body: JSON.stringify(validated.data),
      });
      state.expenses.unshift(res.data);
      if (res?.meta?.memberCount) {
        state.memberCount = Number(res.meta.memberCount);
      }
      toast("Pengeluaran berhasil dicatat.", "success");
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

// ==========================================================================
// RENDER: STOK BAHAN
// ==========================================================================
function renderStock() {
  const admin = isAdmin();
  const q = $("#stockSearch").value.toLowerCase();
  const filter = $("#stockFilter").value;
  const rows = state.stock
    .filter((x) => x.name.toLowerCase().includes(q) || x.category.toLowerCase().includes(q))
    .filter((x) => (filter === "all" ? true : filter === "low" ? x.qty <= 2 : x.qty > 2));

  $("#stockTable").innerHTML = rows
    .map(
      (x) => `<tr>
        <td><strong>${esc(x.name)}</strong></td>
        <td class="muted">${esc(x.category)}</td>
        <td class="num"><strong>${x.qty} ${esc(x.unit)}</strong></td>
        <td><span class="status-inline ${x.qty <= 2 ? "low" : "safe"}">${x.qty <= 2 ? "Hampir habis" : "Tersedia"}</span></td>
        <td class="muted">${esc(x.updated)}</td>
        ${
          admin
            ? `<td>
                <div class="row-actions">
                  <button class="small-action" data-stock-plus="${x.id}">+1</button>
                  <button class="small-action" data-stock-edit="${x.id}">Edit</button>
                  <button class="small-action delete" data-stock-delete="${x.id}">Hapus</button>
                </div>
              </td>`
            : ""
        }
      </tr>`
    )
    .join("");

  $("#stockEmpty").classList.toggle("hidden", rows.length !== 0);

  // Dashboard stock overview (prioritaskan yang hampir habis)
  const prioritized = [...state.stock].sort((a, b) => a.qty - b.qty).slice(0, 5);
  $("#dashboardStock").innerHTML =
    prioritized
      .map(
        (x) => `<div class="overview-row">
          <div class="row-main">
            <strong>${esc(x.name)}</strong>
            <small>${esc(x.category)}</small>
          </div>
          <div class="stock-qty-meta">
            <span class="num">${x.qty} ${esc(x.unit)}</span>
            <span class="status-inline ${x.qty <= 2 ? "low" : "safe"}">${x.qty <= 2 ? "Menipis" : "Aman"}</span>
          </div>
        </div>`
      )
      .join("") || '<p class="muted">Belum ada data stok bahan.</p>';
}

$("#stockSearch").addEventListener("input", renderStock);
$("#stockFilter").addEventListener("change", renderStock);

$("#stockTable").addEventListener("click", async (e) => {
  if (!isAdmin()) return;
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
      toast("Jumlah stok diperbarui.", "success");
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
      toast("Bahan dihapus dari daftar.", "success");
    } catch (error) {
      toast(error.message || "Gagal menghapus bahan.", "error");
      delBtn.disabled = false;
    }
  }
});

// ==========================================================================
// RENDER: JADWAL MEMASAK
// ==========================================================================
function renderSchedules() {
  const admin = isAdmin();
  const sorted = [...state.schedules].sort((a, b) => a.date.localeCompare(b.date));

  const renderDateBlock = (dateStr) => {
    const parts = formatDate(dateStr).split(" ");
    return `<div class="date-block"><strong class="num">${esc(parts[0] || "-")}</strong><small>${esc(parts.slice(1).join(" "))}</small></div>`;
  };

  $("#dashboardSchedule").innerHTML =
    sorted
      .slice(0, 4)
      .map(
        (x) => `<div class="timeline-row">
          ${renderDateBlock(x.date)}
          <div class="row-main">
            <strong>${esc(x.meal)}</strong>
            <small>Pukul ${esc(x.time)} WIB</small>
          </div>
          <span class="person-meta">${esc(x.person)}</span>
        </div>`
      )
      .join("") || '<p class="muted">Belum ada jadwal memasak terdekat.</p>';

  $("#scheduleCards").innerHTML =
    sorted
      .map(
        (x) => `<article class="schedule-card">
          ${renderDateBlock(x.date)}
          <div class="row-main">
            <strong>${esc(x.meal)}</strong>
            <small>${esc(x.time)} WIB · ${esc(x.person)}</small>
          </div>
          ${admin ? `<button class="small-action delete" data-schedule-delete="${x.id}">Hapus</button>` : ""}
        </article>`
      )
      .join("") ||
    `<div class="panel empty-state" style="grid-column:1/-1"><strong>Belum ada jadwal memasak</strong><p>Tambahkan jadwal pertama untuk memulai rotasi dapur.</p></div>`;

  $("#statSchedule").innerHTML = `${state.schedules.length} <small>jadwal</small>`;
}

$("#scheduleCards").addEventListener("click", async (e) => {
  if (!isAdmin()) return;
  const b = e.target.closest("[data-schedule-delete]");
  if (!b) return;
  const id = Number(b.dataset.scheduleDelete);
  b.disabled = true;
  try {
    await apiRequest(`/schedules/${id}`, { method: "DELETE" });
    state.schedules = state.schedules.filter((x) => x.id !== id);
    renderAll();
    toast("Jadwal memasak dihapus.", "success");
  } catch (error) {
    toast(error.message || "Gagal menghapus jadwal.", "error");
    b.disabled = false;
  }
});

// ==========================================================================
// RENDER: TUGAS DAPUR
// ==========================================================================
function renderTasks() {
  const admin = isAdmin();
  const done = state.tasks.filter((x) => x.done).length;
  const remaining = state.tasks.length - done;

  $("#statTaskProgress").textContent = `${done}/${state.tasks.length}`;
  $("#statTaskFoot").textContent =
    remaining === 0 && state.tasks.length > 0
      ? "Semua tugas selesai"
      : `${remaining} tugas masih berjalan`;

  $("#taskSummary").innerHTML = `
    <div class="task-metric"><span>Total tugas</span><strong class="num">${state.tasks.length}</strong></div>
    <div class="task-metric"><span>Selesai</span><strong class="num">${done}</strong></div>
    <div class="task-metric"><span>Berjalan</span><strong class="num">${remaining}</strong></div>
  `;

  $("#taskList").innerHTML =
    state.tasks
      .map(
        (x) => `<article class="task-row ${x.done ? "done" : ""}">
          <input class="task-check" type="checkbox" aria-label="Tandai ${esc(x.title)} selesai" data-task-check="${x.id}" ${x.done ? "checked" : ""} ${admin ? "" : "disabled"}>
          <div class="task-info">
            <strong>${esc(x.title)}</strong>
            <small>${esc(x.person)} · Tenggat ${esc(x.due)}</small>
          </div>
          <span class="status-inline ${x.done ? "safe" : "low"}">${x.done ? "Selesai" : "Berjalan"}</span>
          ${admin ? `<button class="small-action delete" data-task-delete="${x.id}">Hapus</button>` : ""}
        </article>`
      )
      .join("") || '<div class="empty-state"><strong>Belum ada tugas dapur</strong><p>Tambahkan tugas harian agar kebersihan dapur terjaga.</p></div>';

  // Dashboard tasks overview
  $("#dashboardTasks").innerHTML =
    state.tasks
      .slice(0, 4)
      .map(
        (x) => `<div class="overview-row">
          <div class="row-main">
            <strong>${esc(x.title)}</strong>
            <small>${esc(x.person)} · ${esc(x.due)}</small>
          </div>
          <span class="status-inline ${x.done ? "safe" : "low"}">${x.done ? "Selesai" : "Berjalan"}</span>
        </div>`
      )
      .join("") || '<p class="muted">Belum ada tugas dapur aktif.</p>';
}

$("#taskList").addEventListener("change", async (e) => {
  if (!isAdmin()) return;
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
    toast("Status tugas diperbarui.", "success");
  } catch (error) {
    c.checked = !nextDone;
    toast(error.message || "Gagal memperbarui status tugas.", "error");
  } finally {
    c.disabled = false;
  }
});

$("#taskList").addEventListener("click", async (e) => {
  if (!isAdmin()) return;
  const b = e.target.closest("[data-task-delete]");
  if (!b) return;
  const id = Number(b.dataset.taskDelete);
  b.disabled = true;
  try {
    await apiRequest(`/tasks/${id}`, { method: "DELETE" });
    state.tasks = state.tasks.filter((x) => x.id !== id);
    renderAll();
    toast("Tugas dihapus.", "success");
  } catch (error) {
    toast(error.message || "Gagal menghapus tugas.", "error");
    b.disabled = false;
  }
});

// ==========================================================================
// RENDER: PENGELUARAN, BUKTI PEMBAYARAN & RIWAYAT TRANSAKSI
// ==========================================================================
let pendingProofExpenseId = null;

function renderProofCell(expense) {
  const admin = isAdmin();
  const hasProof = Boolean(expense.proof_file);

  if (hasProof) {
    return `<div class="row-actions">
      <button class="small-action primary-ghost" data-proof-view="${expense.id}">Unduh bukti</button>
      ${admin ? `<button class="small-action" data-proof-upload="${expense.id}">Ganti</button>` : ""}
      ${admin ? `<button class="small-action delete" data-proof-delete="${expense.id}">Hapus bukti</button>` : ""}
    </div>`;
  }

  if (admin) {
    return `<button class="small-action primary-ghost" data-proof-upload="${expense.id}">Upload bukti</button>`;
  }

  return `<span class="muted">Belum tersedia</span>`;
}

function renderExpenses() {
  const admin = isAdmin();
  const total = state.expenses.reduce((s, x) => s + Number(x.amount), 0);
  const per = total / Math.max(1, state.memberCount);
  const withProofCount = state.expenses.filter((x) => Boolean(x.proof_file)).length;

  $("#expenseTotal").textContent = rupiah(total);
  $("#expensePerPerson").textContent = rupiah(per);
  $("#dashboardPerPerson").textContent = rupiah(per);
  $("#statExpense").textContent = rupiah(total);
  $("#statExpensePerPerson").textContent = `${rupiah(per)} / orang`;
  $("#statMembers").textContent = `${state.memberCount} penghuni`;
  $("#expenseSplitNote").textContent = `Dibagi rata untuk ${state.memberCount} penghuni aktif`;
  $("#expenseCountLabel").textContent = `${state.expenses.length} transaksi`;
  $("#expenseProofCountLabel").textContent = `${withProofCount} dengan bukti`;
  $("#expenseProofRatio").textContent = `${withProofCount}/${state.expenses.length}`;

  $("#expenseTable").innerHTML = state.expenses
    .map(
      (x) => `<tr>
        <td><strong>${esc(x.name)}</strong></td>
        <td class="muted">${formatDateFull(x.date)}</td>
        <td>${esc(x.person)}</td>
        <td class="num"><strong>${rupiah(x.amount)}</strong></td>
        <td>${renderProofCell(x)}</td>
        ${admin ? `<td><button class="small-action delete" data-expense-delete="${x.id}">Hapus</button></td>` : ""}
      </tr>`
    )
    .join("");

  $("#expenseEmpty").classList.toggle("hidden", state.expenses.length !== 0);

  $("#dashboardTransactions").innerHTML =
    state.expenses
      .slice(0, 4)
      .map(
        (x) => `<div class="overview-row">
          <div class="row-main">
            <strong>${esc(x.name)}</strong>
            <small>${esc(x.person)} · ${formatDate(x.date)}</small>
          </div>
          <strong class="num">${rupiah(x.amount)}</strong>
        </div>`
      )
      .join("") || '<p class="muted">Belum ada transaksi tercatat.</p>';

  renderHistory();
}

function renderHistory() {
  const q = ($("#historySearch")?.value || "").toLowerCase();
  const proofFilter = $("#historyProofFilter")?.value || "all";

  const rows = state.expenses
    .filter((x) => x.name.toLowerCase().includes(q) || x.person.toLowerCase().includes(q))
    .filter((x) =>
      proofFilter === "all"
        ? true
        : proofFilter === "with-proof"
          ? Boolean(x.proof_file)
          : !x.proof_file
    );

  $("#historyTable").innerHTML = rows
    .map(
      (x) => `<tr>
        <td class="muted">${formatDateFull(x.date)}</td>
        <td><strong>${esc(x.name)}</strong></td>
        <td>${esc(x.person)}</td>
        <td class="num"><strong>${rupiah(x.amount)}</strong></td>
        <td><span class="status-inline ${x.proof_file ? "safe" : "low"}">${x.proof_file ? "Tersedia" : "Belum ada"}</span></td>
        <td>${x.proof_file ? `<button class="small-action primary-ghost" data-proof-view="${x.id}">Unduh</button>` : '<span class="muted">-</span>'}</td>
      </tr>`
    )
    .join("");

  $("#historyEmpty").classList.toggle("hidden", rows.length !== 0);
}

$("#historySearch").addEventListener("input", renderHistory);
$("#historyProofFilter").addEventListener("change", renderHistory);

async function downloadProofFile(expenseId, buttonEl) {
  buttonEl.disabled = true;
  const original = buttonEl.textContent;
  buttonEl.textContent = "Mengunduh...";

  try {
    const response = await fetch(`${API_BASE_URL}/expenses/${expenseId}/proof`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${state.token}`,
        Accept: "*/*",
      },
    });

    if (response.status === 401) {
      clearSession();
      showAuthScreen("Sesi login berakhir. Silakan masuk kembali.");
      return;
    }

    if (!response.ok) {
      let msg = "Bukti pembayaran tidak ditemukan.";
      try {
        const err = await response.json();
        if (err?.message) msg = err.message;
      } catch {
        // abaikan jika bukan JSON
      }
      throw new Error(msg);
    }

    const blob = await response.blob();
    const disposition = response.headers.get("Content-Disposition") || "";
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const filename = match ? match[1] : `bukti-patungan-${expenseId}`;

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast("Bukti pembayaran berhasil diunduh.", "success");
  } catch (error) {
    toast(error.message || "Gagal mengunduh bukti pembayaran.", "error");
  } finally {
    buttonEl.disabled = false;
    buttonEl.textContent = original;
  }
}

$("#proofFileInput").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  const expenseId = pendingProofExpenseId;
  pendingProofExpenseId = null;

  if (!file || !expenseId) return;

  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  if (!ALLOWED_PROOF_EXTS.includes(ext)) {
    toast("Format file harus JPG, JPEG, PNG, atau PDF.", "error");
    return;
  }

  if (file.size > MAX_PROOF_BYTES) {
    toast("Ukuran file maksimal 2 MB.", "error");
    return;
  }

  const formData = new FormData();
  formData.append("proof_file", file);

  toast("Mengupload bukti pembayaran...", "default");
  try {
    const res = await apiRequest(`/expenses/${expenseId}/proof`, {
      method: "POST",
      body: formData,
    });
    state.expenses = state.expenses.map((x) =>
      x.id === expenseId ? { ...x, proof_file: res.proof_file } : x
    );
    renderExpenses();
    toast(res.message || "Bukti pembayaran berhasil diupload.", "success");
  } catch (error) {
    toast(error.message || "Gagal mengupload bukti pembayaran.", "error");
  }
});

$("#expenseTable").addEventListener("click", async (e) => {
  const viewBtn = e.target.closest("[data-proof-view]");
  if (viewBtn) {
    await downloadProofFile(Number(viewBtn.dataset.proofView), viewBtn);
    return;
  }

  const uploadBtn = e.target.closest("[data-proof-upload]");
  if (uploadBtn) {
    if (!isAdmin()) return;
    pendingProofExpenseId = Number(uploadBtn.dataset.proofUpload);
    $("#proofFileInput").click();
    return;
  }

  const delProofBtn = e.target.closest("[data-proof-delete]");
  if (delProofBtn) {
    if (!isAdmin()) return;
    const id = Number(delProofBtn.dataset.proofDelete);
    delProofBtn.disabled = true;
    try {
      const res = await apiRequest(`/expenses/${id}/proof`, { method: "DELETE" });
      state.expenses = state.expenses.map((x) =>
        x.id === id ? { ...x, proof_file: null } : x
      );
      renderExpenses();
      toast(res.message || "Bukti pembayaran dihapus.", "success");
    } catch (error) {
      toast(error.message || "Gagal menghapus bukti pembayaran.", "error");
      delProofBtn.disabled = false;
    }
    return;
  }

  const delBtn = e.target.closest("[data-expense-delete]");
  if (delBtn) {
    if (!isAdmin()) return;
    const id = Number(delBtn.dataset.expenseDelete);
    delBtn.disabled = true;
    try {
      const res = await apiRequest(`/expenses/${id}`, { method: "DELETE" });
      state.expenses = state.expenses.filter((x) => x.id !== id);
      if (res?.meta?.memberCount) {
        state.memberCount = Number(res.meta.memberCount);
      }
      renderAll();
      toast("Transaksi dihapus.", "success");
    } catch (error) {
      toast(error.message || "Gagal menghapus transaksi.", "error");
      delBtn.disabled = false;
    }
  }
});

$("#historyTable").addEventListener("click", async (e) => {
  const viewBtn = e.target.closest("[data-proof-view]");
  if (viewBtn) {
    await downloadProofFile(Number(viewBtn.dataset.proofView), viewBtn);
  }
});

// ==========================================================================
// RENDER: PENGATURAN & DASHBOARD STATS
// ==========================================================================
function renderSettings() {
  const user = state.user;
  if (!user) return;
  const admin = isAdmin();

  $("#settingsName").textContent = user.name || "-";
  $("#settingsEmail").textContent = user.email || "-";
  $("#settingsRole").textContent = user.role || "Penghuni";
  $("#settingsStatus").textContent = user.is_active === false ? "Nonaktif" : "Aktif";
  $("#settingsApiUrl").textContent = API_BASE_URL;

  const perms = [
    { label: "Melihat stok bahan, jadwal memasak, tugas, dan pengeluaran", allowed: true },
    { label: "Mengunduh bukti pembayaran patungan secara aman", allowed: true },
    { label: "Menambah, mengubah, dan menghapus stok bahan", allowed: admin },
    { label: "Mengatur jadwal memasak & status tugas dapur", allowed: admin },
    { label: "Mencatat, menghapus pengeluaran & upload/hapus bukti", allowed: admin },
  ];

  const checkIco = `<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;
  const lockIco = `<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

  $("#settingsPermissions").innerHTML = perms
    .map(
      (p) => `<li class="${p.allowed ? "" : "denied"}">${p.allowed ? checkIco : lockIco}<span>${esc(p.label)}</span></li>`
    )
    .join("");
}

function renderDashboard() {
  const low = state.stock.filter((x) => x.qty <= 2).length;
  $("#statStock").innerHTML = `${state.stock.length} <small>item</small>`;
  $("#lowStockText").textContent =
    low > 0 ? `${low} bahan hampir habis` : "Semua persediaan aman";
  $("#lowStockDot").className = low > 0 ? "dot-warn" : "dot-ok";
}

function renderAll() {
  renderStock();
  renderSchedules();
  renderTasks();
  renderExpenses();
  renderDashboard();
}

// Inisialisasi sesi saat halaman dibuka
async function initApp() {
  if (!state.token) {
    showAuthScreen("");
    return;
  }

  try {
    const res = await apiRequest("/me", { skipAuthRedirect: true });
    if (!res?.user) throw new Error("Sesi tidak valid.");
    saveSession(state.token, res.user);
    showAppScreen();
    await loadAllData();
  } catch {
    clearSession();
    showAuthScreen("Silakan masuk untuk melanjutkan ke DapurKita.");
  }
}

initApp();
