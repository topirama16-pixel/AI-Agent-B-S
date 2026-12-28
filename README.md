# AI Agent BĐS — Real Estate AI Agency Skill (`ai-agent-bds`)

Bộ Skill hoàn chỉnh biến AI Agent (Antigravity) thành **AI Manager (Agent 01)** điều phối đội ngũ **12 AI Agent Marketing & Kinh doanh Bất động sản** theo quy trình 8 bước khép kín:

- **Nhóm A (Nghiên cứu & Chiến lược):** AI 02 Research · AI 03 Project Analyst · AI 04 Strategy
- **Nhóm B (Sáng tạo & Sản xuất):** AI 05 Content · AI 06 SEO & Website CRO · AI 07 Design · AI 08 Video 9:16 (Giọng Nam Baritone + CapCut Desktop Draft)
- **Nhóm C (Phân phối, Dữ liệu & Kiểm duyệt):** AI 09 Ads (Media Plan 40/30/15/10/5) · AI 10 Social · AI 11 Data & Analytics · AI 12 Legal & QC

---

## Cài đặt nhanh trên máy mới

### Windows (PowerShell)
```powershell
git clone https://github.com/topirama16-pixel/AI-Agent-B-S.git "$env:TEMP\AI-Agent-B-S"
New-Item -ItemType Directory -Force "$env:USERPROFILE\.gemini\config\skills\ai-agent-bds" | Out-Null
Copy-Item -Recurse -Force "$env:TEMP\AI-Agent-B-S\skills\ai-agent-bds\*" "$env:USERPROFILE\.gemini\config\skills\ai-agent-bds\"
```

### macOS / Linux (Bash/Zsh)
```bash
git clone https://github.com/topirama16-pixel/AI-Agent-B-S.git /tmp/AI-Agent-B-S
mkdir -p ~/.gemini/config/skills/ai-agent-bds
cp -R /tmp/AI-Agent-B-S/skills/ai-agent-bds/* ~/.gemini/config/skills/ai-agent-bds/
```

Hoặc copy thư mục `skills/ai-agent-bds/` vào `.agents/skills/ai-agent-bds/` trong bất kỳ workspace dự án nào để dùng theo cấp độ dự án.

---

## Cấu trúc thư mục
```text
skills/ai-agent-bds/
├── SKILL.md                           # Playbook chính (Workflow 8 bước + 4 quy tắc chống lỗi thực chiến)
├── references/
│   ├── agents-roster.md               # Chức năng & đầu ra chuẩn của 12 AI Agent
│   ├── media-kpi-framework.md         # Ma trận ngân sách 40/30/15/10/5, phễu TOFU/MOFU/BOFU, Kill Rule & SLA
│   └── legal-qc-checklist.md          # 6 cổng kiểm duyệt pháp lý & chất lượng (AI 12)
└── scripts/
    ├── generate_vo_batched.mjs        # Tạo giọng Nam Baritone (Edge TTS batched + silencedetect + FFmpeg mastering)
    └── build_reel_and_capcut.mjs      # Dựng Video 9:16 sạch + Contact Sheet QA + CapCut Desktop Draft
```

## Cách kích hoạt
Sau khi cài đặt, chỉ cần nhắn trong Antigravity:
> *"Dùng skill `ai-agent-bds` nghiên cứu dự án [Tên dự án] và lập kế hoạch marketing 3 tháng với ngân sách [X] triệu/tháng."*
