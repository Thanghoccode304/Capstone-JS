import { Product } from "../models/Product.js";
import {
  productService,
  getApiUrl,
  setApiUrl,
  DEFAULT_API_URL,
} from "../services/productService.js";
import { validateProductForm } from "../utils/validation.js";

const FALLBACK_IMG = "https://placehold.co/64x64?text=No+Img";

const state = {
  products: [],
  searchQuery: "",
  filterType: "all",
  sortOrder: "default",
  editingId: null,
  deletingId: null,
};

// DOM Elements
const dom = {
  tableBody: document.getElementById("productTableBody"),
  loadingState: document.getElementById("loadingState"),
  emptyState: document.getElementById("emptyState"),
  searchInput: document.getElementById("searchInput"),
  filterType: document.getElementById("filterType"),
  sortPrice: document.getElementById("sortPrice"),
  btnRefresh: document.getElementById("btnRefresh"),

  // Stats
  statTotal: document.getElementById("statTotal"),
  statIphone: document.getElementById("statIphone"),
  statSamsung: document.getElementById("statSamsung"),
  statAvgPrice: document.getElementById("statAvgPrice"),

  // API Banner & Status
  apiStatusDot: document.getElementById("apiStatusDot"),
  apiErrorBanner: document.getElementById("apiErrorBanner"),
  apiErrorDetail: document.getElementById("apiErrorDetail"),
  btnOpenApiModal: document.getElementById("btnOpenApiModal"),
  btnBannerConfigApi: document.getElementById("btnBannerConfigApi"),

  // Product Modal & Form
  productModal: document.getElementById("productModal"),
  modalTitle: document.getElementById("modalTitle"),
  productForm: document.getElementById("productForm"),
  btnOpenAddModal: document.getElementById("btnOpenAddModal"),
  btnCloseProductModal: document.getElementById("btnCloseProductModal"),
  btnCancelProductModal: document.getElementById("btnCancelProductModal"),
  btnSubmitProduct: document.getElementById("btnSubmitProduct"),
  prodName: document.getElementById("prodName"),
  prodPrice: document.getElementById("prodPrice"),
  prodType: document.getElementById("prodType"),
  prodScreen: document.getElementById("prodScreen"),
  prodBackCam: document.getElementById("prodBackCam"),
  prodFrontCam: document.getElementById("prodFrontCam"),
  prodImg: document.getElementById("prodImg"),
  prodImgPreview: document.getElementById("prodImgPreview"),
  prodDesc: document.getElementById("prodDesc"),

  // Delete Modal
  deleteModal: document.getElementById("deleteModal"),
  deleteProductName: document.getElementById("deleteProductName"),
  btnCancelDelete: document.getElementById("btnCancelDelete"),
  btnConfirmDelete: document.getElementById("btnConfirmDelete"),

  // API Config Modal
  apiConfigModal: document.getElementById("apiConfigModal"),
  apiConfigForm: document.getElementById("apiConfigForm"),
  apiUrlInput: document.getElementById("apiUrlInput"),
  btnCloseApiModal: document.getElementById("btnCloseApiModal"),
  btnCancelApiModal: document.getElementById("btnCancelApiModal"),
  btnResetApiUrl: document.getElementById("btnResetApiUrl"),

  // Toast
  toastContainer: document.getElementById("toastContainer"),
};

const FORM_FIELDS = [
  { key: "name", input: dom.prodName },
  { key: "price", input: dom.prodPrice },
  { key: "type", input: dom.prodType },
  { key: "screen", input: dom.prodScreen },
  { key: "backCamera", input: dom.prodBackCam },
  { key: "frontCamera", input: dom.prodFrontCam },
  { key: "img", input: dom.prodImg },
  { key: "desc", input: dom.prodDesc },
];

// Helpers
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatCurrency(value) {
  const num = Number(value) || 0;
  return `${num.toLocaleString("vi-VN")} ₫`;
}

const BRAND_STYLE_MAP = {
  iphone: { label: "iPhone", badgeClass: "bg-blue-100 text-blue-800" },
  samsung: { label: "Samsung", badgeClass: "bg-emerald-100 text-emerald-800" },
  xiaomi: { label: "Xiaomi", badgeClass: "bg-orange-100 text-orange-800" },
  oppo: { label: "OPPO", badgeClass: "bg-purple-100 text-purple-800" },
};

function showModal(modalEl) {
  modalEl.classList.remove("hidden");
  modalEl.classList.add("flex");
}

function hideModal(modalEl) {
  modalEl.classList.add("hidden");
  modalEl.classList.remove("flex");
}

function showToast(message, type = "success") {
  const isSuccess = type === "success";
  const toast = document.createElement("div");
  toast.className = `flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg transition-all ${
    isSuccess
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : "border-red-200 bg-red-50 text-red-800"
  }`;

  const iconSvg = isSuccess
    ? `<svg class="h-5 w-5 shrink-0 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>`
    : `<svg class="h-5 w-5 shrink-0 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;

  toast.innerHTML = `${iconSvg}<span>${escapeHtml(message)}</span>`;
  dom.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("opacity-0", "translate-y-2");
    setTimeout(() => toast.remove(), 250);
  }, 3500);
}

function setApiStatus(connected, detailMessage = "") {
  if (connected) {
    dom.apiStatusDot.className = "h-2 w-2 rounded-full bg-emerald-500";
    dom.apiErrorBanner.classList.add("hidden");
  } else {
    dom.apiStatusDot.className = "h-2 w-2 rounded-full bg-red-500";
    dom.apiErrorDetail.textContent =
      detailMessage ||
      `Endpoint hiện tại (${getApiUrl()}) không phản hồi. Hãy kiểm tra hoặc cập nhật URL MockAPI.`;
    dom.apiErrorBanner.classList.remove("hidden");
  }
}

// Stats & Filtering
function updateStats(products) {
  const total = products.length;
  const iphoneCount = products.filter((p) => p.normalizedType === "iphone").length;
  const samsungCount = products.filter((p) => p.normalizedType === "samsung").length;
  const avgPrice =
    total > 0
      ? Math.round(
          products.reduce((sum, p) => sum + (Number(p.price) || 0), 0) / total
        )
      : 0;

  dom.statTotal.textContent = total;
  dom.statIphone.textContent = iphoneCount;
  dom.statSamsung.textContent = samsungCount;
  dom.statAvgPrice.textContent = formatCurrency(avgPrice);
}

function getProcessedProducts() {
  const query = state.searchQuery.trim().toLowerCase();

  let result = state.products.filter((product) => {
    const matchesSearch =
      !query || product.name.toLowerCase().includes(query);
    const matchesType =
      state.filterType === "all" || product.normalizedType === state.filterType;
    return matchesSearch && matchesType;
  });

  if (state.sortOrder === "asc") {
    result = [...result].sort((a, b) => a.price - b.price);
  } else if (state.sortOrder === "desc") {
    result = [...result].sort((a, b) => b.price - a.price);
  }

  return result;
}

function renderTable() {
  const list = getProcessedProducts();

  if (list.length === 0) {
    dom.tableBody.innerHTML = "";
    dom.emptyState.classList.remove("hidden");
    return;
  }

  dom.emptyState.classList.add("hidden");

  dom.tableBody.innerHTML = list
    .map((product) => {
      const brand = BRAND_STYLE_MAP[product.normalizedType] || {
        label: product.type || "Khác",
        badgeClass: "bg-gray-100 text-gray-800",
      };
      const badgeClass = brand.badgeClass;
      const typeLabel = brand.label;

      return `
        <tr class="hover:bg-gray-50 transition-colors">
          <td class="whitespace-nowrap px-4 py-3.5 font-medium text-gray-900">
            #${escapeHtml(product.id)}
          </td>
          <td class="px-4 py-3.5">
            <div class="flex items-center gap-3">
              <img
                src="${escapeHtml(product.img || FALLBACK_IMG)}"
                alt="${escapeHtml(product.name)}"
                onerror="this.onerror=null;this.src='${FALLBACK_IMG}'"
                class="h-12 w-12 shrink-0 rounded-lg border border-gray-200 object-cover bg-white"
              />
              <div class="min-w-[140px]">
                <p class="font-semibold text-gray-900">${escapeHtml(product.name)}</p>
              </div>
            </div>
          </td>
          <td class="whitespace-nowrap px-4 py-3.5 font-semibold text-gray-900">
            ${formatCurrency(product.price)}
          </td>
          <td class="whitespace-nowrap px-4 py-3.5">
            <span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}">
              ${typeLabel}
            </span>
          </td>
          <td class="px-4 py-3.5 text-xs text-gray-600 min-w-[210px]">
            <p><span class="font-medium text-gray-800">Màn hình:</span> ${escapeHtml(product.screen)}</p>
            <p><span class="font-medium text-gray-800">Cam sau:</span> ${escapeHtml(product.backCamera)}</p>
            <p><span class="font-medium text-gray-800">Cam trước:</span> ${escapeHtml(product.frontCamera)}</p>
          </td>
          <td class="px-4 py-3.5 text-xs text-gray-600 max-w-xs">
            <p class="line-clamp-2">${escapeHtml(product.desc)}</p>
          </td>
          <td class="whitespace-nowrap px-4 py-3.5 text-right">
            <div class="inline-flex items-center gap-2">
              <button
                type="button"
                data-action="edit"
                data-id="${escapeHtml(product.id)}"
                class="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
              >
                Sửa
              </button>
              <button
                type="button"
                data-action="delete"
                data-id="${escapeHtml(product.id)}"
                class="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                Xóa
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

// API Operations
async function fetchProducts() {
  dom.loadingState.classList.remove("hidden");
  dom.emptyState.classList.add("hidden");
  dom.tableBody.innerHTML = "";

  try {
    const response = await productService.getProducts();
    const rawList = Array.isArray(response.data) ? response.data : [];

    state.products = rawList.map(
      (item) =>
        new Product({
          id: item.id ?? item.name ?? "",
          name: item.name,
          price: item.price,
          screen: item.screen,
          backCamera: item.backCamera ?? "",
          frontCamera: item.frontCamera,
          img: item.img,
          desc: item.desc,
          type: item.type,
        })
    );

    setApiStatus(true);
    updateStats(state.products);
    renderTable();
  } catch (error) {
    console.error("Fetch products error:", error);
    state.products = [];
    updateStats([]);
    renderTable();
    const statusText = error?.response?.status
      ? `Lỗi HTTP ${error.response.status}`
      : "Lỗi kết nối mạng";
    setApiStatus(
      false,
      `${statusText} khi gọi ${getApiUrl()}. Hãy bấm "Cập nhật URL API" để dán endpoint MockAPI của bạn.`
    );
  } finally {
    dom.loadingState.classList.add("hidden");
  }
}

// Form & Validation
function clearFormErrors() {
  FORM_FIELDS.forEach(({ key, input }) => {
    const errorEl = document.getElementById(`error-${key}`);
    if (errorEl) {
      errorEl.textContent = "";
      errorEl.classList.add("hidden");
    }
    input.classList.remove("border-red-500", "focus:border-red-500", "focus:ring-red-500");
    input.classList.add("border-gray-300", "focus:border-blue-500", "focus:ring-blue-500");
  });
}

function showFormErrors(errors) {
  FORM_FIELDS.forEach(({ key, input }) => {
    const errorEl = document.getElementById(`error-${key}`);
    const message = errors[key];
    if (message && errorEl) {
      errorEl.textContent = message;
      errorEl.classList.remove("hidden");
      input.classList.remove("border-gray-300", "focus:border-blue-500", "focus:ring-blue-500");
      input.classList.add("border-red-500", "focus:border-red-500", "focus:ring-red-500");
    }
  });
}

function getFormPayload() {
  return {
    name: dom.prodName.value.trim(),
    price: Number(dom.prodPrice.value),
    screen: dom.prodScreen.value.trim(),
    backCamera: dom.prodBackCam.value.trim(),
    frontCamera: dom.prodFrontCam.value.trim(),
    img: dom.prodImg.value.trim(),
    desc: dom.prodDesc.value.trim(),
    type: dom.prodType.value.trim(),
  };
}

function openAddModal() {
  state.editingId = null;
  dom.productForm.reset();
  clearFormErrors();
  dom.prodImgPreview.src = FALLBACK_IMG;
  dom.modalTitle.textContent = "Thêm sản phẩm mới";
  dom.btnSubmitProduct.querySelector("span").textContent = "Thêm sản phẩm";
  showModal(dom.productModal);
}

function openEditModal(id) {
  const product = state.products.find((p) => String(p.id) === String(id));
  if (!product) return;

  state.editingId = product.id;
  clearFormErrors();

  dom.prodName.value = product.name;
  dom.prodPrice.value = product.price;
  dom.prodType.value = product.normalizedType;
  dom.prodScreen.value = product.screen;
  dom.prodBackCam.value = product.backCamera;
  dom.prodFrontCam.value = product.frontCamera;
  dom.prodImg.value = product.img;
  dom.prodImgPreview.src = product.img || FALLBACK_IMG;
  dom.prodDesc.value = product.desc;

  dom.modalTitle.textContent = `Cập nhật sản phẩm #${product.id}`;
  dom.btnSubmitProduct.querySelector("span").textContent = "Lưu thay đổi";
  showModal(dom.productModal);
}

async function handleFormSubmit(event) {
  event.preventDefault();
  clearFormErrors();

  const payload = getFormPayload();
  const { isValid, errors } = validateProductForm(payload);

  if (!isValid) {
    showFormErrors(errors);
    return;
  }

  dom.btnSubmitProduct.disabled = true;

  try {
    if (state.editingId) {
      const response = await productService.updateProduct(state.editingId, payload);
      if (
        response?.data &&
        payload.name &&
        response.data.name !== payload.name
      ) {
        showToast(
          "MockAPI không cho sửa Tên vì trường Object ID trên MockAPI đang đặt là 'name' thay vì 'id'!",
          "error"
        );
      } else {
        showToast("Cập nhật sản phẩm thành công!");
      }
    } else {
      await productService.createProduct(payload);
      showToast("Thêm sản phẩm mới thành công!");
    }

    hideModal(dom.productModal);
    await fetchProducts();
  } catch (error) {
    console.error("Save product error:", error);
    showToast("Lưu sản phẩm thất bại. Vui lòng kiểm tra lại API!", "error");
  } finally {
    dom.btnSubmitProduct.disabled = false;
  }
}

function openDeleteModal(id) {
  const product = state.products.find((p) => String(p.id) === String(id));
  if (!product) return;

  state.deletingId = product.id;
  dom.deleteProductName.textContent = `"${product.name}"`;
  showModal(dom.deleteModal);
}

async function handleConfirmDelete() {
  if (!state.deletingId) return;
  dom.btnConfirmDelete.disabled = true;

  try {
    await productService.deleteProduct(state.deletingId);
    showToast("Đã xóa sản phẩm thành công!");
    hideModal(dom.deleteModal);
    state.deletingId = null;
    await fetchProducts();
  } catch (error) {
    console.error("Delete product error:", error);
    showToast("Xóa sản phẩm thất bại. Vui lòng thử lại!", "error");
  } finally {
    dom.btnConfirmDelete.disabled = false;
  }
}

function openApiConfigModal() {
  dom.apiUrlInput.value = getApiUrl();
  showModal(dom.apiConfigModal);
}

// Event Listeners
function bindEvents() {
  dom.searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderTable();
  });

  dom.filterType.addEventListener("change", (e) => {
    state.filterType = e.target.value;
    renderTable();
  });

  dom.sortPrice.addEventListener("change", (e) => {
    state.sortOrder = e.target.value;
    renderTable();
  });

  dom.btnRefresh.addEventListener("click", fetchProducts);

  // Table action delegation (Sửa / Xóa)
  dom.tableBody.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === "edit") openEditModal(id);
    if (action === "delete") openDeleteModal(id);
  });

  // Product Modal
  dom.btnOpenAddModal.addEventListener("click", openAddModal);
  dom.btnCloseProductModal.addEventListener("click", () => hideModal(dom.productModal));
  dom.btnCancelProductModal.addEventListener("click", () => hideModal(dom.productModal));
  dom.productForm.addEventListener("submit", handleFormSubmit);

  dom.prodImg.addEventListener("input", (e) => {
    const val = e.target.value.trim();
    dom.prodImgPreview.src = val || FALLBACK_IMG;
  });
  dom.prodImgPreview.addEventListener("error", () => {
    dom.prodImgPreview.src = FALLBACK_IMG;
  });

  // Delete Modal
  dom.btnCancelDelete.addEventListener("click", () => hideModal(dom.deleteModal));
  dom.btnConfirmDelete.addEventListener("click", handleConfirmDelete);

  // API Config Modal
  dom.btnOpenApiModal.addEventListener("click", openApiConfigModal);
  dom.btnBannerConfigApi.addEventListener("click", openApiConfigModal);
  dom.btnCloseApiModal.addEventListener("click", () => hideModal(dom.apiConfigModal));
  dom.btnCancelApiModal.addEventListener("click", () => hideModal(dom.apiConfigModal));
  dom.btnResetApiUrl.addEventListener("click", () => {
    dom.apiUrlInput.value = DEFAULT_API_URL;
  });
  dom.apiConfigForm.addEventListener("submit", (e) => {
    e.preventDefault();
    setApiUrl(dom.apiUrlInput.value);
    hideModal(dom.apiConfigModal);
    showToast("Đã cập nhật API Endpoint!");
    fetchProducts();
  });

  // Close modals on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      hideModal(dom.productModal);
      hideModal(dom.deleteModal);
      hideModal(dom.apiConfigModal);
    }
  });
}

// Init
bindEvents();
fetchProducts();
