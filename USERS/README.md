# NEXORA Store — Capstone JavaScript (Phần 1)

Giao diện website bán hàng điện thoại được xây dựng bằng **HTML + TailwindCSS + JavaScript thuần**. Đây là phần storefront dành cho khách hàng, không bao gồm trang quản trị ở Phần 2.

## 1. Chạy thử

1. Giải nén thư mục dự án.
2. Mở `index.html` bằng trình duyệt. Có thể dùng extension **Live Server** trong VS Code để chạy tại `http://127.0.0.1:5500`.
3. TailwindCSS và font Inter đang được nạp qua CDN, vì vậy cần có kết nối Internet để hiển thị đúng style và font.
4. Khi chưa cấu hình API, website dùng dữ liệu demo để bạn thử giao diện và các chức năng giỏ hàng.

## 2. Kết nối MockAPI

Mở `js/services/productService.js`, tìm dòng:

```js
export const DEFAULT_API_URL = "...";
```

Thay bằng endpoint resource Products của MockAPI, ví dụ:

```js
export const DEFAULT_API_URL =
  "https://YOUR_PROJECT.mockapi.io/Products";
```

Endpoint phải trả về một **mảng JSON sản phẩm**. Mỗi sản phẩm nên có các trường:

| Trường | Ý nghĩa |
|---|---|
| `id` | ID sản phẩm do MockAPI cấp |
| `name` | Tên sản phẩm |
| `price` | Giá bán dạng số |
| `screen` | Thông tin màn hình |
| `backCamera` | Camera sau |
| `frontCamera` | Camera trước |
| `img` | URL hình ảnh sản phẩm |
| `desc` | Mô tả sản phẩm |
| `type` | `samsung` hoặc `iphone` |

Khi API chưa hoạt động, website tự chuyển sang dữ liệu demo.

## 3. Chức năng đã triển khai theo Phần 1

- Tạo lớp `Product` để chuẩn hóa dữ liệu sản phẩm.
- Gọi API lấy danh sách sản phẩm bằng Axios qua `js/services/productService.js` (có dữ liệu mẫu dự phòng).
- Render danh sách sản phẩm thành các thẻ `<div>`.
- Lọc theo `type`: tất cả / Samsung / iPhone bằng `<select>`.
- Tìm kiếm theo tên sản phẩm (bổ sung để tiện sử dụng).
- Tạo lớp `CartItem` riêng, lưu sản phẩm kèm `quantity`.
- Thêm sản phẩm: nếu đã có trong giỏ thì tăng số lượng, nếu chưa có thì thêm mới với số lượng 1.
- Render giỏ hàng; tăng, giảm số lượng và xóa sản phẩm.
- Tính tổng tiền theo `price × quantity`.
- Lưu và khôi phục giỏ hàng bằng `localStorage`.
- Thanh toán demo: xóa toàn bộ giỏ hàng và cập nhật `localStorage`.
- Responsive cho màn hình điện thoại, máy tính bảng và desktop.

## 4. Cấu trúc thư mục

```text
nexora-store/
├── index.html
├── styles.css
├── README.md
└── js/
    ├── controllers/
    │   └── main.js
    ├── models/
    │   ├── CartItem.js
    │   └── Product.js
    └── services/
        └── productService.js
```

## 5. Lưu ý

- Nút **Thanh toán** hiện chỉ mô phỏng thao tác hoàn tất đơn và làm trống giỏ hàng. Đề Phần 1 không cung cấp API tạo đơn/thanh toán.
- TailwindCSS đang dùng CDN để dễ chạy thử. Với bản production, nên cài Tailwind qua npm và build CSS.
- Giá và thông số trong dữ liệu demo chỉ nhằm minh họa giao diện; hãy thay bằng dữ liệu từ MockAPI của nhóm.
