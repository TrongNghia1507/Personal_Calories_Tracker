# Theo Dõi Calo & Cân Nặng 2027 (PWA Cá Nhân)

Ứng dụng web cá nhân cài lên điện thoại như app thật (PWA), 100% tiếng Việt, đơn vị thống nhất `g`, đồng bộ 2 chiều qua Supabase.

## Tính năng chính
- **Nhật ký theo ngày (Block):** Bấm tạo ngày mới (tự lấy ngày hiện tại), mở block nhập món liên tục trong ngày, cuối ngày bấm **Chốt ngày** để xem tổng kết Calo đã ăn vs Mục tiêu (Thiếu / Dư bao nhiêu kcal) và Macro.
- **Kho nguyên liệu (DB):** Sẵn 18 nguyên liệu chuẩn 100g, hỗ trợ thêm/sửa/xóa trực tiếp trên điện thoại hoặc máy tính và tự động đồng bộ 2 chiều.
- **Hồ sơ & Mục tiêu:** Tự tính BMI, BMR, TDEE, Mục tiêu Calo & Macro mỗi ngày.
- **Theo dõi cân nặng 2027:** Bảng 12 tháng + biểu đồ đường so sánh Thực tế vs Mục tiêu.

## Chạy thử trên máy (Local)
```bash
npm install
npm run dev
```
Mở `http://localhost:3000`.

## Cấu hình Supabase & Deploy Vercel
Xem hướng dẫn chi tiết từng bước tại [DEPLOY_GUIDE.md](./DEPLOY_GUIDE.md).
## Link Vercel: https://personal-calories-tracker.vercel.app/
