import Api from "../services/productService.js";
import Product from "../models/Product.js";
import CartItem from "../models/CartItem.js";

const api = new Api();

const STORAGE_KEY_CART = "nexora_cart_v1";
const FALLBACK_IMG = "https://placehold.co/600x600/f1f1ff/5b5ce2?text=NEXORA";

const FALLBACK_PRODUCTS = [
  {
    id: "demo-iphone-16-pro-max",
    name: "iPhone 16 Pro Max",
    price: 34990000,
    screen: "6.9 inch Super Retina XDR",
    backCamera: "48MP Fusion + 48MP Ultra Wide + 12MP Telephoto",
    frontCamera: "12MP TrueDepth",
    img: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=900&q=85",
    desc: "Hiệu năng mạnh mẽ, camera chuyên nghiệp và thời lượng pin ấn tượng.",
    type: "iphone",
  },
  {
    id: "demo-samsung-s25-ultra",
    name: "Samsung Galaxy S25 Ultra",
    price: 33990000,
    screen: "6.9 inch Dynamic AMOLED 2X",
    backCamera: "200MP + 50MP + 50MP + 10MP",
    frontCamera: "12MP",
    img: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=900&q=85",
    desc: "Màn hình cao cấp, camera độ phân giải cao và trải nghiệm Galaxy AI.",
    type: "samsung",
  },
  {
    id: "demo-iphone-15",
    name: "iPhone 15",
    price: 18990000,
    screen: "6.1 inch Super Retina XDR",
    backCamera: "48MP Main + 12MP Ultra Wide",
    frontCamera: "12MP TrueDepth",
    img: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=85",
    desc: "Thiết kế gọn nhẹ, Dynamic Island và camera kép linh hoạt.",
    type: "iphone",
  },
  {
    id: "demo-samsung-z-flip6",
    name: "Samsung Galaxy Z Flip6",
    price: 24990000,
    screen: "6.7 inch Foldable Dynamic AMOLED 2X",
    backCamera: "50MP Wide + 12MP Ultra Wide",
    frontCamera: "10MP",
    img: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=85",
    desc: "Thiết kế gập nhỏ gọn, FlexWindow tiện lợi và camera sắc nét.",
    type: "samsung",
  },
];

const state = {
  products: [],
  cart: loadCart(),
  activeFilter: "all",
  searchKeyword: "",
};

const dom = {
  productGrid: document.getElementById("productGrid"),
  emptyState: document.getElementById("emptyState"),
  resultCount: document.getElementById("resultCount"),
  apiStatus: document.getElementById("apiStatus"),
  typeFilter: document.getElementById("typeFilter"),
  searchInput: document.getElementById("searchInput"),
  cartDrawer: document.getElementById("cartDrawer"),
  cartOverlay: document.getElementById("cartOverlay"),
  cartItems: document.getElementById("cartItems"),
  cartCount: document.getElementById("cartCount"),
  drawerCartCount: document.getElementById("drawerCartCount"),
  subtotal: document.getElementById("subtotal"),
  totalPrice: document.getElementById("totalPrice"),
  checkoutBtn: document.getElementById("checkoutBtn"),
  openCartBtn: document.getElementById("openCartBtn"),
  closeCartBtn: document.getElementById("closeCartBtn"),
  toast: document.getElementById("toast"),
};

let toastTimer;

// Định dạng giá tiền theo chuẩn tiền tệ Việt Nam.
function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
}

// Chuyển các ký tự đặc biệt thành HTML entity để tránh chèn mã không an toàn.
function escapeHTML(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
}

// Đọc giỏ hàng từ localStorage và khôi phục thành các đối tượng CartItem.
function loadCart() {
  try {
    const savedCart = JSON.parse(
      localStorage.getItem(STORAGE_KEY_CART) || "[]",
    );

    if (!Array.isArray(savedCart)) return [];

    return savedCart
      .filter((item) => item?.product?.id)
      .map((item) => new CartItem(item.product, item.quantity));
  } catch (error) {
    console.warn("Không thể đọc giỏ hàng đã lưu:", error);
    return [];
  }
}

// Lưu trạng thái giỏ hàng hiện tại vào localStorage.
function saveCart() {
  localStorage.setItem(STORAGE_KEY_CART, JSON.stringify(state.cart));
}

// Hiển thị thông báo tạm thời và tự động ẩn sau 2.6 giây.
function showToast(message) {
  dom.toast.textContent = message;
  dom.toast.classList.remove("translate-y-4", "opacity-0");
  dom.toast.classList.add("translate-y-0", "opacity-100");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    dom.toast.classList.add("translate-y-4", "opacity-0");
    dom.toast.classList.remove("translate-y-0", "opacity-100");
  }, 2600);
}

const BRAND_LABELS = {
  iphone: "iPhone",
  samsung: "Samsung",
  xiaomi: "Xiaomi",
  oppo: "OPPO",
};

function formatBrandLabel(type) {
  const normalized = String(type || "").trim().toLowerCase();
  if (BRAND_LABELS[normalized]) return BRAND_LABELS[normalized];
  if (!normalized) return "Smartphone";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

// Đồng bộ danh mục hãng từ dữ liệu API vào dropdown lọc mà vẫn giữ nguyên giao diện.
function syncTypeFilterOptions(products) {
  if (!dom.typeFilter) return;
  const currentVal = dom.typeFilter.value || "all";
  const baseTypes = ["iphone", "samsung", "xiaomi", "oppo"];
  const apiTypes = products
    .map((p) => p.normalizedType)
    .filter(Boolean);
  const allTypes = Array.from(new Set([...baseTypes, ...apiTypes]));

  dom.typeFilter.innerHTML = [
    '<option value="all">Tất cả sản phẩm</option>',
    ...allTypes.map(
      (t) => `<option value="${escapeHTML(t)}">${escapeHTML(formatBrandLabel(t))}</option>`
    ),
  ].join("");

  if (currentVal === "all" || allTypes.includes(currentVal)) {
    dom.typeFilter.value = currentVal;
  } else {
    dom.typeFilter.value = "all";
    state.activeFilter = "all";
  }
}

// Tạo đối tượng Product từ dữ liệu trả về của API.
function createProduct(item) {
  return new Product(
    item.id,
    item.name,
    item.price,
    item.screen,
    item.backCamera ?? item.blackCamera ?? "",
    item.frontCamera,
    item.img || item.image || item.thumbnail,
    item.desc || item.description,
    item.type,
  );
}

// Tải danh sách sản phẩm từ API; nếu lỗi thì dùng dữ liệu mẫu.
function loadProducts() {
  dom.apiStatus.textContent = "Đang tải từ MockAPI...";
  const promise = api.getProductListApi();

  promise
    .then((result) => {
      const data = Array.isArray(result.data) ? result.data : [];
      state.products = data.map(createProduct);
      syncTypeFilterOptions(state.products);
      dom.apiStatus.textContent = "Đã kết nối MockAPI";
      renderProducts();
    })
    .catch((error) => {
      console.error("Lỗi tải sản phẩm từ API:", error);
      dom.apiStatus.textContent =
        "Không kết nối được API · Đang dùng dữ liệu demo";
      showToast("Không tải được API. Đang hiển thị dữ liệu mẫu.");
      state.products = FALLBACK_PRODUCTS.map(createProduct);
      syncTypeFilterOptions(state.products);
      renderProducts();
    });
}

// Lọc sản phẩm theo hãng và từ khóa tìm kiếm đang được chọn.
function getVisibleProducts() {
  const keyword = state.searchKeyword.trim().toLocaleLowerCase("vi-VN");

  return state.products.filter((product) => {
    const matchesFilter =
      state.activeFilter === "all" ||
      product.normalizedType === state.activeFilter;
    const matchesSearch =
      !keyword || product.name.toLocaleLowerCase("vi-VN").includes(keyword);
    return matchesFilter && matchesSearch;
  });
}

// Tạo và hiển thị danh sách sản phẩm dưới dạng HTML.
function renderProducts() {
  const visibleProducts = getVisibleProducts();

  dom.resultCount.textContent = `${visibleProducts.length} sản phẩm`;
  dom.emptyState.classList.toggle("hidden", visibleProducts.length !== 0);
  dom.productGrid.classList.toggle("hidden", visibleProducts.length === 0);

  dom.productGrid.innerHTML = visibleProducts
    .map((product) => {
      const brandName = formatBrandLabel(product.normalizedType);

      return `
        <article class="product-card group flex flex-col">
          <div class="product-image-wrap">
            <span class="brand-pill">${escapeHTML(brandName)}</span>
            <img
              class="product-image"
              src="${escapeHTML(product.img)}"
              alt="${escapeHTML(product.name)}"
              loading="lazy"
              onerror="this.onerror=null;this.src='${FALLBACK_IMG}'"
            />
            <span class="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold text-emerald-600 shadow-sm">Chính hãng</span>
          </div>
          <div class="flex flex-1 flex-col p-5">
            <div class="flex-1">
              <p class="text-[10px] font-bold uppercase tracking-[.15em] text-slate-400">${escapeHTML(brandName)} · Smartphone</p>
              <h3 class="mt-2 min-h-[48px] text-base font-extrabold leading-6">${escapeHTML(product.name)}</h3>
              <p class="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">${escapeHTML(product.desc)}</p>
              <div class="mt-4 space-y-1.5 text-[11px] text-slate-500">
                ${product.screen ? `<p><span class="font-semibold text-slate-700">Màn hình:</span> ${escapeHTML(product.screen)}</p>` : ""}
                ${product.backCamera ? `<p><span class="font-semibold text-slate-700">Camera sau:</span> ${escapeHTML(product.backCamera)}</p>` : ""}
              </div>
            </div>
            <div class="mt-5 flex items-end justify-between gap-2 border-t border-slate-100 pt-4">
              <div>
                <p class="text-[10px] font-medium text-slate-400">Giá bán</p>
                <p class="mt-1 text-lg font-extrabold tracking-tight text-brand">${formatCurrency(product.price)}</p>
              </div>
              <button type="button" data-action="add" data-id="${escapeHTML(product.id)}" class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-white transition hover:bg-brand" aria-label="Thêm ${escapeHTML(product.name)} vào giỏ hàng" title="Thêm vào giỏ hàng">
                <svg viewBox="0 0 24 24" fill="none" class="h-5 w-5" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
              </button>
            </div>
          </div>
        </article>`;
    })
    .join("");
}

// Thêm sản phẩm vào giỏ hoặc tăng số lượng nếu đã tồn tại.
function addToCart(productId) {
  const product = state.products.find(
    (item) => String(item.id) === String(productId),
  );
  if (!product) return;

  const existingItem = state.cart.find(
    (item) => String(item.product.id) === String(product.id),
  );

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    state.cart.push(new CartItem(product, 1));
  }

  saveCart();
  renderCart();
  showToast(`Đã thêm ${product.name} vào giỏ hàng`);
}

// Thay đổi số lượng sản phẩm và xóa sản phẩm khi số lượng về 0.
function changeQuantity(productId, amount) {
  const item = state.cart.find(
    (cartItem) => String(cartItem.product.id) === String(productId),
  );
  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    state.cart = state.cart.filter(
      (cartItem) => String(cartItem.product.id) !== String(productId),
    );
  }

  saveCart();
  renderCart();
}

// Xóa một sản phẩm khỏi giỏ hàng.
function removeFromCart(productId) {
  state.cart = state.cart.filter(
    (item) => String(item.product.id) !== String(productId),
  );
  saveCart();
  renderCart();
  showToast("Đã xóa sản phẩm khỏi giỏ hàng");
}

// Cập nhật giao diện giỏ hàng, tổng số lượng và tổng tiền.
function renderCart() {
  const totalQuantity = state.cart.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
  const totalPrice = state.cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  dom.cartCount.textContent = totalQuantity;
  dom.drawerCartCount.textContent = `(${totalQuantity})`;
  dom.subtotal.textContent = formatCurrency(totalPrice);
  dom.totalPrice.textContent = formatCurrency(totalPrice);
  dom.checkoutBtn.disabled = state.cart.length === 0;

  if (state.cart.length === 0) {
    dom.cartItems.innerHTML = `
      <div class="flex h-full min-h-64 flex-col items-center justify-center text-center">
        <div class="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-3xl">🛍️</div>
        <h3 class="mt-5 font-extrabold">Giỏ hàng đang trống</h3>
        <p class="mt-2 max-w-[230px] text-xs leading-5 text-slate-500">Hãy chọn sản phẩm bạn yêu thích và thêm vào giỏ hàng.</p>
        <button type="button" data-action="continue-shopping" class="mt-5 rounded-full bg-brand px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-dark">Tiếp tục mua sắm</button>
      </div>`;
    return;
  }

  dom.cartItems.innerHTML = state.cart
    .map(
      (item) => `
        <div class="cart-line flex gap-4 py-5">
          <div class="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
            <img src="${escapeHTML(item.product.img)}" alt="${escapeHTML(item.product.name)}" class="h-full w-full object-contain p-2" onerror="this.onerror=null;this.src='${FALLBACK_IMG}'" />
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-start justify-between gap-2">
              <h3 class="line-clamp-2 text-sm font-bold leading-5">${escapeHTML(item.product.name)}</h3>
              <button type="button" data-action="remove" data-id="${escapeHTML(item.product.id)}" class="remove-btn text-lg leading-none" aria-label="Xóa ${escapeHTML(item.product.name)}">×</button>
            </div>
            <p class="mt-1 text-xs font-bold text-brand">${formatCurrency(item.product.price)}</p>
            <div class="mt-3 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <button type="button" data-action="decrease" data-id="${escapeHTML(item.product.id)}" class="quantity-btn" aria-label="Giảm số lượng">−</button>
                <span class="w-4 text-center text-xs font-bold">${item.quantity}</span>
                <button type="button" data-action="increase" data-id="${escapeHTML(item.product.id)}" class="quantity-btn" aria-label="Tăng số lượng">+</button>
              </div>
              <span class="text-xs font-extrabold">${formatCurrency(item.product.price * item.quantity)}</span>
            </div>
          </div>
        </div>`,
    )
    .join("");
}

// Mở ngăn giỏ hàng và khóa cuộn trang nền.
function openCart() {
  dom.cartDrawer.classList.add("is-open");
  dom.cartDrawer.setAttribute("aria-hidden", "false");
  dom.cartOverlay.classList.remove("hidden");
  dom.cartOverlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("overflow-hidden");
  dom.closeCartBtn.focus();
}

// Đóng ngăn giỏ hàng và trả lại trạng thái cuộn trang.
function closeCart() {
  dom.cartDrawer.classList.remove("is-open");
  dom.cartDrawer.setAttribute("aria-hidden", "true");
  dom.cartOverlay.classList.add("hidden");
  dom.cartOverlay.setAttribute("aria-hidden", "true");
  document.body.classList.remove("overflow-hidden");
}

// Xử lý thanh toán demo bằng cách xóa giỏ hàng sau khi tính tổng tiền.
function checkout() {
  if (state.cart.length === 0) return;

  const orderTotal = state.cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  state.cart = [];
  saveCart();
  renderCart();
  closeCart();
  showToast(`Đặt hàng demo thành công · ${formatCurrency(orderTotal)}`);
}

// Gắn các sự kiện tương tác cho sản phẩm, giỏ hàng và bộ lọc.
function bindEvents() {
  dom.productGrid.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action='add']");
    if (button) addToCart(button.dataset.id);
  });

  dom.cartItems.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const { action, id } = button.dataset;
    if (action === "increase") changeQuantity(id, 1);
    if (action === "decrease") changeQuantity(id, -1);
    if (action === "remove") removeFromCart(id);
    if (action === "continue-shopping") closeCart();
  });

  dom.typeFilter.addEventListener("change", (event) => {
    state.activeFilter = event.target.value;
    renderProducts();
  });

  dom.searchInput.addEventListener("input", (event) => {
    state.searchKeyword = event.target.value;
    renderProducts();
  });

  dom.openCartBtn.addEventListener("click", openCart);
  dom.closeCartBtn.addEventListener("click", closeCart);
  dom.cartOverlay.addEventListener("click", closeCart);
  dom.checkoutBtn.addEventListener("click", checkout);

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      dom.cartDrawer.classList.contains("is-open")
    ) {
      closeCart();
    }
  });
}

bindEvents();
renderCart();
loadProducts();
