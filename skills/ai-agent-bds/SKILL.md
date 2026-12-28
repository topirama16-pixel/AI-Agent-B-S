---
name: ai-agent-bds
description: >-
  Operating system for a 12-agent Vietnamese Real Estate AI Marketing & Sales Agency
  (AI Manager + Research, Project Analyst, Strategy, Content, SEO/Website, Design,
  Video Production, Ads, Social Media, Data Analytics, and Legal & QC). Use whenever
  the user activates the Real Estate AI Agency / AI Manager role, requests market
  research or project profiling for a Vietnam real estate project, asks for a
  multi-month real estate marketing/media plan with KPIs, or launches end-to-end
  real estate campaign production (Content Calendar, Ads Copy, CRO Landing Page,
  Key Visuals/E-book, and 9:16 Baritone Voiceover + CapCut Desktop Video).
---

# Real Estate AI Agency (`ai-agent-bds`)

Hệ điều hành phối hợp **12 AI Agent** do **AI 01 (AI Manager)** điều phối nhằm triển khai trọn gói chiến dịch Marketing & Kinh doanh Bất động sản tại Việt Nam — từ nghiên cứu thị trường, phân tích dự án, lập chiến lược & Media Plan đến sản xuất nội dung, Website CRO, thiết kế ấn phẩm và video 9:16 bàn giao trên CapCut Desktop.

## Tài liệu tham chiếu & Script đi kèm
- **Sơ đồ 12 AI Agent (Nhóm A, B, C):** [references/agents-roster.md](./references/agents-roster.md)
- **Khung phân bổ Media Plan & KPI Đại lý:** [references/media-kpi-framework.md](./references/media-kpi-framework.md)
- **Khung kiểm duyệt Pháp lý & Chất lượng (AI 12):** [references/legal-qc-checklist.md](./references/legal-qc-checklist.md)
- **Script Voiceover Nam Baritone (Batched + Silencedetect):** [scripts/generate_vo_batched.mjs](./scripts/generate_vo_batched.mjs)
- **Script dựng Video 9:16 + CapCut Desktop Draft:** [scripts/build_reel_and_capcut.mjs](./scripts/build_reel_and_capcut.mjs)

---

## Quy trình điều phối 8 bước (AI Manager Playbook)

1. **Bước 1 — AI 01 (AI Manager) tiếp nhận Brief:** Chốt tên dự án, khu vực, mục tiêu chiến dịch, ngân sách/tháng, khung thời gian và đầu ra ưu tiên.
2. **Bước 2 — AI 02 (Research) + AI 03 (Project Analyst):**
   - Tìm kiếm dữ liệu thị trường thực tế, hạ tầng liên vùng, mốc pháp lý mới nhất và tiến độ công trường.
   - Lập **Project Profile** chuẩn hóa (1 nguồn sự thật: tổng diện tích = tổng chính xác các phân khu), bảng **USP**, ma trận **SWOT**, so sánh đối thủ và tiềm năng lãi vốn/dòng tiền.
   - Chạy vòng kiểm duyệt đầu tiên của **AI 12** ngay sau bước 2 (đặc biệt: phân biệt các dự án dễ nhầm tên và trạng thái mở bán thực tế).
3. **Bước 3 — AI 04 (Strategy) + AI 09 (Ads) + AI 11 (Analytics):**
   - Xây dựng 3 tệp **Buyer Personas**, Big Idea, Key Message, 5 Content Pillars và lộ trình truyền thông theo từng tháng.
   - Tính bảng phân bổ ngân sách theo kênh (`40% Facebook / 30% Google / 15% TikTok / 10% Zalo-PR / 5% A/B Test`) và phễu `TOFU / MOFU / BOFU`, kèm KPI mục tiêu (Reach, MQL, CPL, SQL, Site Tour, Booking). Đọc [references/media-kpi-framework.md](./references/media-kpi-framework.md).
4. **Bước 4 — AI 05 (Content) + AI 10 (Social):**
   - Lập **Content Calendar** chi tiết từng ngày, viết bài mẫu hoàn chỉnh, bộ 5 mẫu Ads Copy đa góc tiếp cận và 5 kịch bản TikTok/Reels 9:16 (45–65s).
5. **Bước 5 — AI 07 (Design) + AI 08 (Video Production):**
   - **Design:** Tạo Key Visual (`16:9` & `9:16`), Infographic so sánh & bản đồ phân khu, E-book Lead Magnet (PDF/Web `/ebook`).
   - **Video:** Phối hợp cùng skill `bds-luxury-video-editor` (nếu có) và chạy [scripts/generate_vo_batched.mjs](./scripts/generate_vo_batched.mjs) → [scripts/build_reel_and_capcut.mjs](./scripts/build_reel_and_capcut.mjs) để xuất MP4 `1080×1920` `30 fps` + **CapCut Desktop Draft** + Fallback Pack (`clips/`, `audio/`, `.srt`).
6. **Bước 6 — AI 06 (SEO & Website):**
   - Phối hợp cùng skill `website-bds` (nếu có) để dựng/nâng cấp Landing Page Next.js chuẩn CRO (Hero 1 ảnh panorama, CRO Countdown Banner, trang `/ebook`, bộ lọc sản phẩm & máy tính vay, bản đồ tương tác, `/admin` no-code studio).
7. **Bước 7 — Sales Handoff & Nuôi dưỡng Lead:**
   - Gắn form Lead có câu hỏi lọc nhu cầu + xác thực SĐT Việt Nam; áp dụng **SLA phản hồi 5 phút** để tối ưu tỷ lệ SQL ≥ 25–28%.
8. **Bước 8 — AI 12 (Legal & QC) & AI 01 Tổng hợp bàn giao:**
   - Bắt buộc hoàn tất toàn bộ bài kiểm duyệt bên dưới trước khi bàn giao.

---

## 4 Quy tắc chống lỗi thực chiến (Bắt buộc)

1. **Single Source of Truth & Kiểm tra Override trên Website (AI 06 + AI 12):**
   - Luôn đảm bảo tổng diện tích các phân khu cộng lại khớp chính xác số tổng ở Hero và metadata.
   - Khi cập nhật `src/data/project.ts` hoặc `src/lib/content-types.ts`, **bắt buộc kiểm tra và reset/đồng bộ `data/site-content.json`** cũng như grep toàn bộ chuỗi số liệu cũ trong `src/` để tránh dữ liệu cũ ghi đè.
   - Luôn chạy `npm.cmd run build` (0 lỗi) và **Browser QA** trên cả Desktop (`1440×900`) & Mobile (`390×844`) để xác nhận 0 lỗi console, 0 ảnh vỡ, 0 tràn ngang, header 1 dòng và modal/form hoạt động đúng.
2. **Chống Rate-Limit Edge TTS & Chuẩn hóa Giọng #01 (AI 08):**
   - Không gọi `msedge-tts` tuần tự quá nhiều lần liên tiếp cho từng câu lẻ. Luôn gộp lời thoại thành **1–2 lần gọi batch** (`vi-VN-NamMinhNeural`, `AUDIO_24KHZ_48KBITRATE_MONO_MP3`), cắt câu bằng `ffmpeg silencedetect`, sau đó chạy chuỗi master **GIỌNG #01 — Nam Baritone Trầm Ấm Nội Lực** (`48 kHz` stereo, `loudnorm=I=-15.5:TP=-1.5:LRA=6`).
3. **Kiểm duyệt Contact Sheet & Loudness trước khi đóng gói CapCut (AI 08 + AI 12):**
   - Bắt buộc trích Contact Sheet `4×4` từ file MP4 xuất ra và xem trực tiếp từng ô ảnh: loại bỏ tuyệt đối mọi ảnh infographic dính chữ cũ làm B-roll, kiểm tra header 1 dòng và dấu tiếng Việt trên phụ đề.
   - Đo `ffmpeg -af volumedetect`: đảm bảo `mean_volume` quanh **`-20 dB` đến `-17 dB`** và `max_volume < -1.0 dB` (không clipping).
   - Luôn bàn giao đồng thời **CapCut Desktop Draft** (đăng ký trong `root_meta_info.json`, sao lưu `.bak` trước khi sửa) và thư mục dự phòng `05_project-files/capcut-pack/`.
4. **Hàng rào Pháp lý & Chống nhầm tên dự án (AI 12):**
   - Luôn áp dụng [references/legal-qc-checklist.md](./references/legal-qc-checklist.md): không nhầm các dự án tương đồng tên gọi, tách bạch *quyết định giao đất* với *văn bản đủ điều kiện bán nhà ở hình thành trong tương lai*, không tự bịa bảng giá hoặc cam kết lợi nhuận chắc chắn.
