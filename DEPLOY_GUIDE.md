# Hướng Dẫn Cài Đặt Supabase, Deploy Vercel & Cài Lên Điện Thoại (Miễn Phí 100%)

App hiện đã chạy được ngay ở máy bạn (**Chế độ Local**). Để đồng bộ 2 chiều giữa điện thoại và web máy tính mọi lúc mọi nơi, bạn chỉ cần làm đúng 3 bước dưới đây (tổng ~5 phút):

---

## Bước 1: Tạo Database miễn phí trên Supabase (2 phút)

1. Truy cập [https://supabase.com](https://supabase.com) → Đăng nhập bằng GitHub hoặc Google → Bấm **New Project**.
2. Đặt tên project (vd: `calo-2027`), chọn Region gần Việt Nam (**Singapore**), đặt mật khẩu DB rồi bấm **Create new project**.
3. Đợi ~1 phút tạo xong → ở menu trái chọn **SQL Editor** → bấm **New Query**.
4. Mở file `supabase/schema.sql` trong thư mục dự án, copy toàn bộ dán vào ô SQL rồi bấm **Run** (nút xanh góc dưới phải).
   - Xong bước này là đã tạo đủ 5 bảng, nạp sẵn **18 nguyên liệu 100g** và bật **Realtime** đồng bộ 2 chiều!
5. Lấy 2 khóa kết nối: vào **Project Settings** (biểu tượng bánh răng góc dưới trái) → **API** → copy 2 giá trị:
   - `Project URL` → dán vào `NEXT_PUBLIC_SUPABASE_URL`
   - `anon / public key` → dán vào `NEXT_PUBLIC_SUPABASE_ANON_KEY`

*(Nếu muốn test kết nối Cloud ngay trên máy: tạo file `.env.local` dựa theo `.env.example`, dán 2 khóa trên vào và chạy `npm run dev`.)*

---

## Bước 2: Đưa app lên mạng miễn phí bằng Vercel (2 phút)

1. Tạo 1 repository riêng tư (Private) trên [https://github.com](https://github.com) và đẩy thư mục `fitness-tracker-app` lên đó.
2. Truy cập [https://vercel.com](https://vercel.com) → Đăng nhập bằng GitHub → bấm **Add New... → Project** → chọn repo vừa tạo.
3. Ở mục **Environment Variables**, thêm 3 biến:
   - `NEXT_PUBLIC_SUPABASE_URL` = *(Project URL từ bước 1)*
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = *(anon key từ bước 1)*
   - `NEXT_PUBLIC_APP_PIN` = *(tùy chọn, vd `2027` để khóa riêng tư chỉ mình bạn vào được)*
4. Bấm **Deploy** → đợi ~1 phút là có link riêng dạng `https://calo-2027-xxx.vercel.app`.

---

## Bước 3: Cài lên điện thoại như App thật (PWA — 30 giây)

- **Trên iPhone (Safari):** Mở link Vercel bằng **Safari** → bấm nút **Chia sẻ (Share)** ở giữa phía dưới → chọn **Thêm vào Màn hình chính (Add to Home Screen)** → **Thêm**.
- **Trên Android (Chrome):** Mở link Vercel bằng **Chrome** → bấm dấu **3 chấm** góc trên phải → chọn **Cài đặt ứng dụng (Install app)** hoặc **Thêm vào màn hình chính**.

Từ lúc này, bạn mở icon **Calo 2027** trên điện thoại để tạo ngày, nhập món, thêm nguyên liệu vào `DB` → mở trên máy tính sẽ thấy tự động đồng bộ tức thì!
