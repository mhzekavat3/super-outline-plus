/* ============================================================================
 * Super Outline Plus — Obsidian Plugin (v2.4.1)
 * MH.Zekavat (mohammadhoseinzekavat@gmail.com)
 * ========================================================================== */
"use strict";

const {
  Plugin,
  ItemView,
  PluginSettingTab,
  Setting,
  Modal,
  Notice,
  Platform,
  MarkdownView
} = require("obsidian");

const VIEW_TYPE_SUPER_OUTLINE = "super-outline-plus-view";
const PLUGIN_ID = "super-outline-plus";
const PLUGIN_VERSION = "2.4.1";
const DEFAULT_LEVEL_COLORS = { 1: "#2563eb", 2: "#059669", 3: "#d97706", 4: "#7c3aed", 5: "#db2777", 6: "#64748b" };
const POSITIONS_FILENAME = "positions.json";

const FONT_PRESETS = [
  { id: "theme", label: "پیش‌فرض پوسته (هماهنگ با تم)", css: "" },
  { id: "vazirmatn", label: "Vazirmatn VF / Vazirmatn (وزیرمتن)", css: "'Vazirmatn VF', 'Vazirmatn Variable', 'Vazirmatn UI VF', 'Vazirmatn', Tahoma, sans-serif" },
  { id: "sahel", label: "Sahel VF / Sahel (ساحل)", css: "'Sahel VF', 'Sahel Variable', 'Sahel', 'Vazirmatn VF', 'Vazirmatn', Tahoma, sans-serif" },
  { id: "estedad", label: "Estedad VF / Estedad (استعداد)", css: "'Estedad VF', 'Estedad Variable', 'Estedad', 'Vazirmatn VF', 'Vazirmatn', Tahoma, sans-serif" },
  { id: "shabnam", label: "Shabnam (شبنم)", css: "'Shabnam VF', 'Shabnam', 'Vazirmatn VF', 'Vazirmatn', Tahoma, sans-serif" },
  { id: "iransans", label: "IRANSansX / IRANSans (ایران‌سنس)", css: "'IRANSansX VF', 'IRANSansX', 'IRANSans', 'Vazirmatn VF', 'Vazirmatn', Tahoma, sans-serif" },
  { id: "samim", label: "Samim (صمیم)", css: "'Samim VF', 'Samim', 'Vazirmatn VF', 'Vazirmatn', Tahoma, sans-serif" },
  { id: "inter", label: "Inter Variable / Inter VF (انگلیسی مدرن)", css: "'Inter Variable', 'Inter VF', 'Inter', system-ui, -apple-system, sans-serif" },
  { id: "segoe", label: "Segoe UI / SF Pro (سیستم)", css: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" },
  { id: "custom", label: "فونت دلخواه (تایپ نام فونت)", css: "" }
];

const HEADING_MARKER_STYLES = [
  { id: "classic", fa: "مربع شماره‌دار", en: "Numbered square", ar: "مربع مرقم" },
  { id: "drop-tree", fa: "قطره‌ای", en: "Droplet", ar: "قطرة" },
  { id: "circle", fa: "دایره رنگی", en: "Filled circle", ar: "دائرة ممتلئة" },
  { id: "outline", fa: "دایره دورخط", en: "Outlined circle", ar: "دائرة محددة" },
  { id: "pill", fa: "کپسولی", en: "Pill badge", ar: "شارة كبسولة" },
  { id: "diamond", fa: "لوزی", en: "Diamond", ar: "ماسة" },
  { id: "hexagon", fa: "شش‌ضلعی", en: "Hexagon", ar: "سداسي" },
  { id: "tag", fa: "برچسب نواری", en: "Ribbon tag", ar: "شارة شريطية" },
  { id: "h-label", fa: "برچسب H1 تا H6", en: "H1–H6 label", ar: "تسمية H1 إلى H6" },
  { id: "roman", fa: "اعداد رومی", en: "Roman numerals", ar: "أرقام رومانية" },
  { id: "minimal", fa: "مینیمال کوچک", en: "Small minimal badge", ar: "شارة مصغرة" }
];

const APPEARANCE_PRESETS = [
  { id: "frameless", fa: "۱. مینیمال بدون کادر (Frameless)", en: "1. Frameless Minimal", ar: "١. بسيط بلا إطار" },
  { id: "no-rules", fa: "۲. حذف خطوط افقی + عدد نامرئی", en: "2. No Dividers + Hidden Numbers", ar: "٢. بلا فواصل وأرقام مخفية" },
  { id: "fine-guides", fa: "۳. خطوط راهنمای عمودی ظریف", en: "3. Fine Vertical Guides", ar: "٣. أدلة عمودية دقيقة" },
  { id: "ghost-ui", fa: "۴. کنترل‌های شبحی (Ghost UI)", en: "4. Ghost Controls", ar: "٤. عناصر تحكم شبحية" },
  { id: "whitespace", fa: "۵. جداسازی با فضای سفید", en: "5. Whitespace Separation", ar: "٥. فصل بالمساحة البيضاء" },
  { id: "geometry", fa: "۶. نشانگر نقطه‌ای هندسی", en: "6. Geometric Dot Markers", ar: "٦. مؤشرات هندسية نقطية" },
  { id: "arrows", fa: "۷. فقط فلش باز و بسته، بدون عدد", en: "7. Expand/Collapse Arrows Only", ar: "٧. أسهم الفتح والطي فقط" },
  { id: "rounded-type", fa: "۸. اعداد تایپوگرافیک گرد", en: "8. Rounded Typography", ar: "٨. أرقام بطباعة مستديرة" },
  { id: "side-rule", fa: "۹. خط عمودی کنار تیتر", en: "9. Vertical Heading Rule", ar: "٩. خط عمودي بجانب العنوان" },
  { id: "faded-pills", fa: "۱۰. کپسول‌های رنگی ریز و محو", en: "10. Tiny Faded Color Pills", ar: "١٠. شارات لونية صغيرة باهتة" },
  { id: "type-only", fa: "۱۱. سلسله‌مراتب صرفاً تایپوگرافی", en: "11. Typography-Only Hierarchy", ar: "١١. تسلسل هرمي بالطباعة فقط" },
  { id: "spotlight", fa: "۱۲. نورپردازی شاخه فعال (Spotlight)", en: "12. Active Branch Spotlight", ar: "١٢. إبراز الفرع النشط" },
  { id: "large-controls", fa: "۱۳. نوار ابزار و آیکون بزرگ", en: "13. Large Toolbar Icons", ar: "١٣. أيقونات شريط كبيرة" },
  { id: "soft-cards", fa: "۱۴. کارت‌بندی نرم با طیف رنگ", en: "14. Soft Tinted Cards", ar: "١٤. بطاقات ناعمة ملونة" },
  { id: "linear-dim", fa: "۱۵. تمرکز خطی (Dim و بلوک رنگی)", en: "15. Linear Focus with Dimmed Rows", ar: "١٥. تركيز خطي مع تعتيم الصفوف" },
  { id: "notion-clean", fa: "۱۶. سبک Notion Clean", en: "16. Notion Clean", ar: "١٦. نمط Notion النقي" },
  { id: "soft-ui", fa: "۱۷. لایه‌بندی سطح نرم (Soft UI)", en: "17. Soft UI Surfaces", ar: "١٧. أسطح واجهة ناعمة" },
  { id: "swiss-linear", fa: "۱۸. خطوط دقیق سوئیسی (Linear)", en: "18. Swiss Linear", ar: "١٨. نمط سويسري خطي" },
  { id: "editorial", fa: "۱۹. سبک کتاب و پژوهش (Editorial)", en: "19. Editorial Reading", ar: "١٩. نمط تحريري للقراءة" },
  { id: "zen", fa: "۲۰. فوکوس مینیمال (Zen Mode)", en: "20. Minimal Zen Focus", ar: "٢٠. تركيز زن البسيط" }
];

function getMarkerNumberLang(settings) {
  if (!settings || !settings.markerNumberLang || settings.markerNumberLang === "auto") {
    return (settings && settings.language) || "fa";
  }
  return settings.markerNumberLang;
}

function truncateBreadcrumbWords(text, maxWords = 1) {
  const clean = String(text || "").trim();
  if (!clean) return "";
  const words = clean.split(/\s+/);
  if (words.length <= maxWords) return clean;
  return words.slice(0, maxWords).join(" ") + "…";
}

function makeFloatingDraggable(el, handleEl, onDragStart) {
  if (!el || !handleEl) return;
  handleEl.style.cursor = "grab";
  handleEl.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (e.target.closest("button, select, input, textarea, a, .sop-floating-close")) return;
    e.preventDefault();
    const rect = el.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const pointerId = e.pointerId;
    let dragged = false;

    const onMove = (mv) => {
      if (mv.pointerId !== pointerId) return;
      const dx = mv.clientX - startX;
      const dy = mv.clientY - startY;
      if (!dragged && Math.hypot(dx, dy) < 3) return;
      if (!dragged) {
        dragged = true;
        handleEl.style.cursor = "grabbing";
        el.classList.add("is-dragged");
        if (onDragStart) onDragStart();
      }
      const nextLeft = Math.max(6, Math.min(window.innerWidth - rect.width - 6, rect.left + dx));
      const nextTop = Math.max(6, Math.min(window.innerHeight - rect.height - 6, rect.top + dy));
      el.style.left = `${Math.round(nextLeft)}px`;
      el.style.top = `${Math.round(nextTop)}px`;
    };

    const onUp = (up) => {
      if (up.pointerId !== pointerId) return;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      handleEl.style.cursor = "grab";
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  });
}

function localizeLevelNumber(level, language) {
  const digits = language === "fa" ? "۰۱۲۳۴۵۶۷۸۹" : language === "ar" ? "٠١٢٣٤٥٦٧٨٩" : "0123456789";
  return String(level).replace(/\d/g, digit => digits[Number(digit)]);
}

function formatMarkerLevel(level, style, language) {
  if (style === "h-label") return `H${localizeLevelNumber(level, language)}`;
  if (style === "roman") return ["", "I", "II", "III", "IV", "V", "VI"][level] || String(level);
  return localizeLevelNumber(level, language);
}

const THEMES = {
  "obsidian-default": {
    id: "obsidian-default",
    name: "۱. پیش‌فرض آبسیدین",
    nameEn: "1. Obsidian Default",
    nameAr: "١. افتراضي أوبسيديان",
    shortName: "پیش‌فرض آبسیدین",
    shortNameEn: "Obsidian Default",
    shortNameAr: "افتراضي أوبسيديان",
    description: "رنگ‌ها و پس‌زمینه کاملاً بر اساس پوسته فعال خود آبسیدین اعمال می‌شود",
    fontName: "فونت پوسته آبسیدین (System / Interface)",
    fontFamily: "var(--font-interface, system-ui, sans-serif)",
    lineHeight: 1.6,
    swatch: "linear-gradient(135deg, var(--interactive-accent, #6366f1) 45%, var(--background-secondary, #e2e8f0) 45%)",
    isTransparent: false,
    vars: {
      "--sop-bg": "var(--background-secondary)",
      "--sop-surface": "var(--background-primary-alt, var(--background-primary))",
      "--sop-fg": "var(--text-normal)",
      "--sop-fg-muted": "var(--text-muted)",
      "--sop-accent": "var(--interactive-accent)",
      "--sop-accent-soft": "rgba(var(--interactive-accent-rgb, 99, 102, 241), 0.14)",
      "--sop-border": "var(--background-modifier-border)",
      "--sop-hover": "var(--background-modifier-hover)",
      "--sop-active-bg": "rgba(var(--interactive-accent-rgb, 99, 102, 241), 0.16)",
      "--sop-branch-guide": "var(--interactive-accent)",
      "--sop-shadow": "0 4px 14px rgba(0, 0, 0, 0.14)"
    }
  },
  "minimal-clean": {
    id: "minimal-clean",
    name: "۲. مینیمال خالص (بدون سایه)",
    nameEn: "2. Minimal Clean (No Shadow)",
    nameAr: "٢. بسيط نقي (بلا ظل)",
    shortName: "مینیمال خالص",
    shortNameEn: "Minimal",
    shortNameAr: "بسيط",
    description: "طراحی بسیار خلوت با حداقل خطوط، بدون سایه و تمرکز کامل روی متن",
    fontName: "Vazirmatn VF / Inter",
    fontFamily: "'Vazirmatn VF', 'Vazirmatn', 'Inter Variable', 'Inter', system-ui, sans-serif",
    lineHeight: 1.65,
    swatch: "#f8fafc",
    isMinimal: true,
    vars: {
      "--sop-bg": "var(--background-primary)",
      "--sop-surface": "var(--background-primary)",
      "--sop-fg": "var(--text-normal)",
      "--sop-fg-muted": "var(--text-faint)",
      "--sop-accent": "var(--interactive-accent)",
      "--sop-accent-soft": "rgba(var(--interactive-accent-rgb, 79, 70, 229), 0.08)",
      "--sop-border": "transparent",
      "--sop-hover": "rgba(128, 128, 128, 0.07)",
      "--sop-active-bg": "rgba(var(--interactive-accent-rgb, 79, 70, 229), 0.1)",
      "--sop-branch-guide": "#e11d48",
      "--sop-shadow": "none"
    }
  },
  "paper-light": {
    id: "paper-light",
    name: "۳. کاغذی کتابی (Minimal Paper)",
    nameEn: "3. Minimal Paper Light",
    nameAr: "٣. ورقي فاتح",
    shortName: "کاغذی روشن",
    shortNameEn: "Paper",
    shortNameAr: "ورقي",
    description: "زمینه سفید-کرمی لطیف شبیه کاغذ کتاب با کنتراست بسیار خوانا",
    fontName: "Sahel VF / Vazirmatn VF",
    fontFamily: "'Sahel VF', 'Sahel', 'Vazirmatn VF', 'Vazirmatn', 'Segoe UI', Tahoma, sans-serif",
    lineHeight: 1.66,
    swatch: "#fbfaf6",
    vars: {
      "--sop-bg": "#fbfaf6",
      "--sop-surface": "#f2efe6",
      "--sop-fg": "#1e242b",
      "--sop-fg-muted": "#5c6672",
      "--sop-accent": "#1d4ed8",
      "--sop-accent-soft": "rgba(29, 78, 216, 0.11)",
      "--sop-border": "#e5e0d4",
      "--sop-hover": "#efebe0",
      "--sop-active-bg": "rgba(29, 78, 216, 0.12)",
      "--sop-branch-guide": "#d97706",
      "--sop-shadow": "0 4px 12px rgba(30, 36, 43, 0.07)"
    }
  },
  "sepia-warm": {
    id: "sepia-warm",
    name: "۴. سپیا گرم مطالعه‌ای (Sepia Warm)",
    nameEn: "4. Sepia Warm Reading",
    nameAr: "٤. بني دافئ للقراءة",
    shortName: "سپیا گرم",
    shortNameEn: "Sepia",
    shortNameAr: "دافئ",
    description: "پوسته گرم و چشم‌نواز مناسب مطالعه طولانی‌مدت بدون خستگی چشم",
    fontName: "Samim / Vazirmatn VF",
    fontFamily: "'Samim', 'Vazirmatn VF', 'Vazirmatn', 'Sahel VF', 'Sahel', Georgia, serif",
    lineHeight: 1.68,
    swatch: "#f5ebd6",
    vars: {
      "--sop-bg": "#f5ebd6",
      "--sop-surface": "#ecdec0",
      "--sop-fg": "#382b24",
      "--sop-fg-muted": "#6e5a49",
      "--sop-accent": "#b45309",
      "--sop-accent-soft": "rgba(180, 83, 9, 0.14)",
      "--sop-border": "#dfd0b0",
      "--sop-hover": "#eadbbe",
      "--sop-active-bg": "rgba(180, 83, 9, 0.15)",
      "--sop-branch-guide": "#c2410c",
      "--sop-shadow": "0 4px 12px rgba(56, 43, 36, 0.09)"
    }
  },
  "soft-blue-calm": {
    id: "soft-blue-calm",
    name: "۵. آبی ملایم آرامش‌بخش (Soft Blue)",
    nameEn: "5. Soft Blue Calm",
    nameAr: "٥. أزرق هادئ",
    shortName: "آبی ملایم",
    shortNameEn: "Soft Blue",
    shortNameAr: "أزرق",
    description: "طیف آبی-سرد لطیف با تفکیک بصری شفاف برای متون علمی و فنی",
    fontName: "Shabnam / Vazirmatn VF",
    fontFamily: "'Shabnam', 'Vazirmatn VF', 'Vazirmatn', 'Inter Variable', 'Inter', system-ui, sans-serif",
    lineHeight: 1.64,
    swatch: "#eef5fc",
    vars: {
      "--sop-bg": "#eef5fc",
      "--sop-surface": "#e1edf8",
      "--sop-fg": "#172536",
      "--sop-fg-muted": "#4b627a",
      "--sop-accent": "#0369a1",
      "--sop-accent-soft": "rgba(3, 105, 161, 0.12)",
      "--sop-border": "#d0e1f2",
      "--sop-hover": "#dfecf8",
      "--sop-active-bg": "rgba(3, 105, 161, 0.14)",
      "--sop-branch-guide": "#ea580c",
      "--sop-shadow": "0 4px 12px rgba(23, 37, 54, 0.08)"
    }
  },
  "sage-botanical": {
    id: "sage-botanical",
    name: "۶. سبز مریم‌گلی آرام (Sage Calm)",
    nameEn: "6. Sage Botanical Calm",
    nameAr: "٦. أخضر مريمي هادئ",
    shortName: "سبز آرام",
    shortNameEn: "Sage",
    shortNameAr: "أخضر",
    description: "ته‌رنگ سبز طبیعی ملایم برای کاهش تنش بینایی در متون حجیم",
    fontName: "Estedad VF / Vazirmatn VF",
    fontFamily: "'Estedad VF', 'Estedad', 'Vazirmatn VF', 'Vazirmatn', 'Sahel VF', system-ui, sans-serif",
    lineHeight: 1.64,
    swatch: "#eff6f2",
    vars: {
      "--sop-bg": "#eff6f2",
      "--sop-surface": "#e2efe8",
      "--sop-fg": "#182b22",
      "--sop-fg-muted": "#466656",
      "--sop-accent": "#047857",
      "--sop-accent-soft": "rgba(4, 120, 87, 0.12)",
      "--sop-border": "#cfe2d8",
      "--sop-hover": "#e1ede6",
      "--sop-active-bg": "rgba(4, 120, 87, 0.14)",
      "--sop-branch-guide": "#d97706",
      "--sop-shadow": "0 4px 12px rgba(24, 43, 34, 0.08)"
    }
  },
  "focus-dim": {
    id: "focus-dim",
    name: "۷. تمرکز کم‌نور (Focus Dim)",
    nameEn: "7. Focus Dim",
    nameAr: "٧. تركيز خافت",
    shortName: "تمرکز کم‌نور",
    shortNameEn: "Focus Dim",
    shortNameAr: "خافت",
    description: "تیترهای غیرفعال را کم‌رنگ می‌کند تا مسیر فعال با بیشترین وضوح دیده شود",
    fontName: "Vazirmatn VF / Inter",
    fontFamily: "'Vazirmatn VF', 'Vazirmatn', 'IRANSansX', 'IRANSans', 'Inter Variable', 'Inter', system-ui, sans-serif",
    lineHeight: 1.6,
    swatch: "linear-gradient(135deg, #334155 50%, #94a3b8 50%)",
    isFocusDim: true,
    vars: {
      "--sop-bg": "var(--background-secondary)",
      "--sop-surface": "var(--background-primary-alt)",
      "--sop-fg": "var(--text-normal)",
      "--sop-fg-muted": "var(--text-muted)",
      "--sop-accent": "var(--interactive-accent)",
      "--sop-accent-soft": "rgba(var(--interactive-accent-rgb, 99, 102, 241), 0.16)",
      "--sop-border": "var(--background-modifier-border)",
      "--sop-hover": "var(--background-modifier-hover)",
      "--sop-active-bg": "rgba(var(--interactive-accent-rgb, 99, 102, 241), 0.18)",
      "--sop-branch-guide": "#f59e0b",
      "--sop-shadow": "0 4px 12px rgba(0, 0, 0, 0.15)"
    }
  },
  "night-easy-eyes": {
    id: "night-easy-eyes",
    name: "۸. شبانه ملایم (Night Easy Eyes)",
    nameEn: "8. Night Easy Eyes",
    nameAr: "٨. ليلي مريح للعين",
    shortName: "شبانه ملایم",
    shortNameEn: "Night Easy",
    shortNameAr: "ليلي",
    description: "تم تیره با کنتراست متعادل و بدون خیرگی برای کار در نور کم",
    fontName: "Vazirmatn VF / Sahel VF",
    fontFamily: "'Vazirmatn VF', 'Vazirmatn', 'Sahel VF', 'Sahel', 'Segoe UI', system-ui, sans-serif",
    lineHeight: 1.64,
    swatch: "#1c2129",
    isDark: true,
    vars: {
      "--sop-bg": "#1c2129",
      "--sop-surface": "#242a35",
      "--sop-fg": "#e2e8f0",
      "--sop-fg-muted": "#94a3b8",
      "--sop-accent": "#60a5fa",
      "--sop-accent-soft": "rgba(96, 165, 250, 0.16)",
      "--sop-border": "#2f3746",
      "--sop-hover": "#28303d",
      "--sop-active-bg": "rgba(96, 165, 250, 0.19)",
      "--sop-branch-guide": "#f59e0b",
      "--sop-shadow": "0 6px 18px rgba(0, 0, 0, 0.35)"
    }
  },
  "nord-frost": {
    id: "nord-frost",
    name: "۹. نوردیک یخی (Nord Frost)",
    nameEn: "9. Nord Frost",
    nameAr: "٩. نورديك جليدي",
    shortName: "نوردیک یخی",
    shortNameEn: "Nord Frost",
    shortNameAr: "نورديك",
    description: "پالت محبوب Nord با رنگ‌های سرد قطبی و خوانایی بسیار بالا",
    fontName: "IRANSansX / Inter VF",
    fontFamily: "'IRANSansX', 'IRANSans', 'Vazirmatn VF', 'Vazirmatn', 'Inter Variable', 'Inter', system-ui, sans-serif",
    lineHeight: 1.64,
    swatch: "#2e3440",
    isDark: true,
    vars: {
      "--sop-bg": "#2e3440",
      "--sop-surface": "#3b4252",
      "--sop-fg": "#eceff4",
      "--sop-fg-muted": "#aeb9cc",
      "--sop-accent": "#88c0d0",
      "--sop-accent-soft": "rgba(136, 192, 208, 0.18)",
      "--sop-border": "#434c5e",
      "--sop-hover": "#3b4252",
      "--sop-active-bg": "rgba(136, 192, 208, 0.22)",
      "--sop-branch-guide": "#ebcb8b",
      "--sop-shadow": "0 6px 18px rgba(0, 0, 0, 0.35)"
    }
  },
  "oled-midnight": {
    id: "oled-midnight",
    name: "۱۰. نیمه‌شب OLED (کنتراست بالا)",
    nameEn: "10. OLED Midnight High-Contrast",
    nameAr: "١٠. منتصف الليل OLED",
    shortName: "نیمه‌شب OLED",
    shortNameEn: "OLED",
    shortNameAr: "OLED",
    description: "سیاه عمیق مخصوص نمایشگرهای OLED با متن سفید شفاف و خوانا",
    fontName: "Vazirmatn VF / Estedad VF",
    fontFamily: "'Vazirmatn VF', 'Vazirmatn', 'Estedad VF', 'Estedad', 'Inter Variable', 'Inter', system-ui, sans-serif",
    lineHeight: 1.64,
    swatch: "#0a0c10",
    isDark: true,
    vars: {
      "--sop-bg": "#0a0c10",
      "--sop-surface": "#131720",
      "--sop-fg": "#f1f5f9",
      "--sop-fg-muted": "#94a3b8",
      "--sop-accent": "#818cf8",
      "--sop-accent-soft": "rgba(129, 140, 248, 0.18)",
      "--sop-border": "#202634",
      "--sop-hover": "#161b26",
      "--sop-active-bg": "rgba(129, 140, 248, 0.22)",
      "--sop-branch-guide": "#fb923c",
      "--sop-shadow": "0 6px 20px rgba(0, 0, 0, 0.55)"
    }
  }
};

function applyOverlayTheme(el, plugin) {
  const settings = plugin.settings || {};
  const theme = THEMES[settings.theme] || THEMES["obsidian-default"];
  for (const [key, value] of Object.entries(theme.vars)) el.style.setProperty(key, value);
  const customBg = settings.panelBgMode === "custom" && settings.customPanelBg;
  el.style.setProperty("--sop-overlay-bg", customBg || (theme.isTransparent ? "var(--background-primary)" : theme.vars["--sop-bg"]));
  el.style.setProperty("--sop-overlay-surface", theme.vars["--sop-surface"] || "var(--background-secondary)");
  el.style.setProperty("--sop-overlay-fg", theme.vars["--sop-fg"] || "var(--text-normal)");
  el.style.setProperty("--sop-overlay-muted", theme.vars["--sop-fg-muted"] || "var(--text-muted)");
  el.style.setProperty("--sop-overlay-accent", theme.vars["--sop-accent"] || "var(--interactive-accent)");
  el.style.setProperty("--sop-overlay-border", theme.vars["--sop-border"] || "var(--background-modifier-border)");
  el.style.setProperty("--sop-overlay-hover", theme.vars["--sop-hover"] || "var(--background-modifier-hover)");
  el.style.fontFamily = settings.fontPreset && settings.fontPreset !== "theme"
    ? (settings.fontPreset === "custom" ? settings.customFontFamily || theme.fontFamily : (FONT_PRESETS.find(f => f.id === settings.fontPreset)?.css || theme.fontFamily))
    : theme.fontFamily;
  el.dataset.theme = theme.id;
}

const I18N = {
  fa: {
    searchPlaceholder: "جستجو در تیترها (+ یا فاصله: AND | خط عمودی: OR)...",
    searchClear: "پاک کردن جستجو",
    emptyNoNote: "یک یادداشت مارک‌داون باز کنید.",
    emptyNoHeadings: "این فایل هیچ تیتر (هیدینگ) ندارد.",
    emptyNoMatch: "هیچ تیتری با فیلتر یا جستجوی فعلی مطابقت ندارد.",
    breadcrumbEmpty: "مسیر فعال",
    linePrefix: "خط",
    focusTip: "حالت تمرکز (Active Branch): فقط شاخه فعال باز می‌ماند؛ با خاموش کردن، همه شاخه‌ها باز می‌شوند",
    refreshTip: "رفرش هیدینگ‌ها و پرش فوری به تیتر فعال در متن",
    returnTip: "کلیک: بازگشت به آخرین خط مطالعه | راست‌کلیک یا نگه داشتن ۰.۵ ثانیه: تاریخچه خطوط",
    dragTip: "فعال‌سازی دستگیره ۶ نقطه‌ای درگ‌انددراپ برای جابه‌جایی تیترها",
    wrapTip: "نمایش هوشمند چندخطی (Wrap + Justify): تیترهای طولانی به خط بعد می‌روند",
    expandPanelTip: "بزرگ‌نمایی عرض پنل تا طولانی‌ترین تیتر (کلیک مجدد: بازگشت به اندازه قبل)",
    themeTip: "تغییر سریع پوسته (۱۰ پوسته خوانا)",
    drawerTip: "مخفی یا نمایش دادن نوار زیر فلش کنار جستجو",
    quickSettingsTip: "تنظیمات فوری، ابزارهای ذیل چرخ‌دنده و شخصی‌سازی پنل",
    customizeToggleTip: "شخصی‌سازی لغزان چیدمان ابزارها و گروه‌های تو در تو",
    invertTip: "معکوس‌سازی فیلتر سطوح (Invert)",
    // Customize mode
    customizeBannerTitle: "حالت چیدمان لغزان — ابزارها را بین نواحی یا داخل گروه‌ها بکشید:",
    zoneTop: "بالای پنل",
    zoneSearch: "کنار جستجو",
    zoneDrawer: "ذیل فلش کنار جستجو (›)",
    zoneGear: "ذیل کلید چرخ‌دنده (⚙️)",
    zoneBottom: "پایین پنل",
    zoneHidden: "ناحیه مخفی (لغزان)",
    btnAddGroup: "گروه تو در تو +",
    groupDefaultName: "گروه",
    groupDropHint: "ابزارها را اینجا بکشید...",
    btnSetDefault: "ذخیره پیش‌فرض من",
    btnExportLayout: "خروجی",
    btnImportLayout: "وارد کردن",
    btnResetLayout: "پیش‌فرض کارخانه",
    btnDoneCustomize: "اتمام",
    // Floating menu
    multiTitle: "تیتر انتخاب‌شده",
    singleTitle: "عملیات تیتر",
    promote: "بالا بردن سطح",
    demote: "پایین آوردن سطح",
    selectContent: "انتخاب محتوا در متن",
    copyContent: "کپی محتوا",
    copyLinks: "کپی لینک تیتر (استاندارد آبسیدین)",
    copyTree: "کپی درختواره تیتر",
    selectAll: "انتخاب همه تیترها",
    // Timeline & Quick settings
    timelineTitle: "تاریخچه خطوط مطالعه",
    timelineEmpty: "هنوز موقعیتی برای این فایل ثبت نشده است.",
    clearFile: "پاک کردن این فایل",
    clearAll: "پاک کردن همه فایل‌ها",
    qsTitle: "تنظیمات فوری",
    qsAppearancePreset: "قالب کلی پنل:",
    qsCustomWidgetsTitle: "ابزارهای قرارگرفته ذیل چرخ‌دنده:",
    qsTheme: "پوسته پنل (۱۰ پوسته خوانا):",
    qsMarkerStyle: "سبک نشانگر هیدینگ‌ها:",
    qsFontPreset: "انتخاب فونت:",
    qsThemeSection: "پوسته، قالب و فونت پنل",
    qsTogglesSection: "تنظیمات تیکی (نمایش و عملکرد)",
    qsMarkerSection: "نشانگر هیدینگ‌ها",
    qsMarkerNumLang: "زبان اعداد نشانگر:",
    qsMarkerNumSize: "اندازه اعداد داخل نشانگر (اسکرول یا +/-):",
    qsManageBtn: "مدیریت گزینه‌ها",
    qsManageTitle: "انتخاب گزینه‌های نمایش‌داده‌شده در تنظیمات فوری:",
    qsFontSize: "اندازه فونت:",
    qsFontWeight: "ضخامت فونت (VF):",
    qsProgressive: "پله‌ای (H1→H6)",
    qsUniform: "ثابت",
    qsWrap: "نمایش چندخطی با تراز دوطرفه (Justify)",
    qsBreadcrumb: "نوار سلسله فعال تیترها (Breadcrumb)",
    qsLiveCustomize: "🎛️ چیدمان لغزان ابزارهای پنل",
    qsFullSettings: "تنظیمات کامل پلاگین"
  },
  en: {
    searchPlaceholder: "Search headings (space/+ = AND, | = OR)...",
    searchClear: "Clear search",
    emptyNoNote: "Open a Markdown note to view its outline.",
    emptyNoHeadings: "This note has no headings.",
    emptyNoMatch: "No headings match the current search or filter.",
    breadcrumbEmpty: "Active Path",
    linePrefix: "Line",
    focusTip: "Focus Mode (Active Branch): keeps only the active branch open; turning off expands all branches",
    refreshTip: "Refresh headings & locate active heading",
    returnTip: "Click: return to last line | Right-click or hold 0.5s: line history",
    dragTip: "Toggle 6-dot drag handles to reorder headings",
    wrapTip: "Smart Multi-line Wrap (Justified): wraps long headings cleanly",
    expandPanelTip: "Fit panel width to longest heading (click again to restore)",
    themeTip: "Quick Theme Switcher (10 readable themes)",
    drawerTip: "Show/hide the collapsible drawer under the search arrow",
    quickSettingsTip: "Instant Settings, gear tools & panel customization",
    customizeToggleTip: "Live Drag-and-Drop Panel Layout & Nested Groups",
    invertTip: "Invert level filters",
    customizeBannerTitle: "Live Layout Mode — Drag tools between zones or into groups:",
    zoneTop: "Top Bar",
    zoneSearch: "Search Bar",
    zoneDrawer: "Under Search Arrow (›)",
    zoneGear: "Under Gear Menu (⚙️)",
    zoneBottom: "Bottom Bar",
    zoneHidden: "Hidden Tray",
    btnAddGroup: "Add Group +",
    groupDefaultName: "Group",
    groupDropHint: "Drop tools here...",
    btnSetDefault: "Set as My Default",
    btnExportLayout: "Export",
    btnImportLayout: "Import",
    btnResetLayout: "Factory Reset",
    btnDoneCustomize: "Done",
    multiTitle: "headings selected",
    singleTitle: "Heading Actions",
    promote: "Promote Level",
    demote: "Demote Level",
    selectContent: "Select Section Content",
    copyContent: "Copy Content",
    copyLinks: "Copy Obsidian Link",
    copyTree: "Copy Heading Tree",
    selectAll: "Select All Headings",
    timelineTitle: "Reading Position History",
    timelineEmpty: "No saved positions for this file yet.",
    clearFile: "Clear This File",
    clearAll: "Clear All Files",
    qsTitle: "Instant Settings",
    qsAppearancePreset: "Overall Panel Style:",
    qsCustomWidgetsTitle: "Tools assigned under Gear:",
    qsTheme: "Panel Theme (10 Readable):",
    qsMarkerStyle: "Heading Marker Style:",
    qsFontPreset: "Font Family:",
    qsThemeSection: "Theme, Style & Font",
    qsTogglesSection: "Toggle Options (Display & Behavior)",
    qsMarkerSection: "Heading Markers",
    qsMarkerNumLang: "Marker Number Language:",
    qsMarkerNumSize: "Marker Number Size (Scroll or +/-):",
    qsManageBtn: "Customize Options",
    qsManageTitle: "Select options to show in Instant Settings:",
    qsFontSize: "Font Size:",
    qsFontWeight: "Font Weight (VF):",
    qsProgressive: "Progressive (H1→H6)",
    qsUniform: "Uniform",
    qsWrap: "Smart Multi-line Wrap (Justified)",
    qsBreadcrumb: "Active Heading Breadcrumb",
    qsLiveCustomize: "🎛️ Live Drag-to-Customize Panel",
    qsFullSettings: "Full Plugin Settings"
  },
  ar: {
    searchPlaceholder: "بحث في العناوين (مسافة/+ = AND | علامة | = OR)...",
    searchClear: "مسح البحث",
    emptyNoNote: "افتح ملاحظة ماركداون لعرض المخطط.",
    emptyNoHeadings: "لا يحتوي هذا الملف على عناوين.",
    emptyNoMatch: "لا توجد عناوين تطابق البحث أو التصفية الحالية.",
    breadcrumbEmpty: "المسار النشط",
    linePrefix: "السطر",
    focusTip: "وضع التركيز (الفرع النشط): يبقي الفرع النشط مفتوحاً؛ وعند إيقافه تتوسع جميع الفروع",
    refreshTip: "تحديث العناوين والانتقال إلى العنوان النشط",
    returnTip: "نقرة: العودة لآخر سطر | نقرة يمين أو ضغط مطول: سجل المواضع",
    dragTip: "تفعيل مقبض السحب ذي 6 نقاط لإعادة ترتيب العناوين",
    wrapTip: "التفاف ذكي متعدد الأسطر (Justify): يلف العناوين الطويلة",
    expandPanelTip: "توسيع اللوحة لاحتواء أطول عنوان (انقر مجدداً للاستعادة)",
    themeTip: "تبديل السمة بسرعة (١٠ سمات مقروءة)",
    drawerTip: "إظهار/إخفاء الشريط أسفل سهم البحث",
    quickSettingsTip: "الإعدادات السريعة وأدوات الترس وتخصيص اللوحة",
    customizeToggleTip: "وضع السحب والإفلات لتخصيص أزرار اللوحة والمجموعات",
    invertTip: "عكس تصفية المستويات",
    customizeBannerTitle: "وضع التخصيص المباشر — اسحب الأزرار إلى المناطق أو داخل المجموعات:",
    zoneTop: "الشريط العلوي",
    zoneSearch: "بجانب البحث",
    zoneDrawer: "أسفل سهم البحث (›)",
    zoneGear: "أسفل زر الترس (⚙️)",
    zoneBottom: "الشريط السفلي",
    zoneHidden: "المخفية",
    btnAddGroup: "إضافة مجموعة +",
    groupDefaultName: "مجموعة",
    groupDropHint: "أفلت الأدوات هنا...",
    btnSetDefault: "حفظ كافتراضي",
    btnExportLayout: "تصدير",
    btnImportLayout: "استيراد",
    btnResetLayout: "استعادة الافتراضي",
    btnDoneCustomize: "تم",
    multiTitle: "عناوين محددة",
    singleTitle: "إجراءات العنوان",
    promote: "رفع المستوى",
    demote: "خفض المستوى",
    selectContent: "تحديد المحتوى في النص",
    copyContent: "نسخ المحتوى",
    copyLinks: "نسخ رابط أوبسيديان",
    copyTree: "نسخ شجرة العناوين",
    selectAll: "تحديد كل العناوين",
    timelineTitle: "سجل مواضع القراءة",
    timelineEmpty: "لا توجد مواضع محفوظة لهذا الملف بعد.",
    clearFile: "مسح هذا الملف",
    clearAll: "مسح جميع الملفات",
    qsTitle: "الإعدادات الفورية",
    qsAppearancePreset: "قالب اللوحة العام:",
    qsCustomWidgetsTitle: "الأدوات الموضوعة تحت الترس:",
    qsTheme: "سمة اللوحة (١٠ سمات):",
    qsMarkerStyle: "نمط مؤشرات العناوين:",
    qsFontPreset: "اختيار الخط:",
    qsThemeSection: "السمة والمظهر والخط",
    qsTogglesSection: "خيارات التبديل (العرض والسلوك)",
    qsMarkerSection: "مؤشر العناوين",
    qsMarkerNumLang: "لغة أرقام المؤشرات:",
    qsMarkerNumSize: "حجم أرقام المؤشر (تمرير أو +/-):",
    qsManageBtn: "تخصيص الخيارات",
    qsManageTitle: "اختر الخيارات المعروضة في الإعدادات الفورية:",
    qsFontSize: "حجم الخط:",
    qsFontWeight: "سمك الخط (VF):",
    qsProgressive: "تدريجي (H1→H6)",
    qsUniform: "ثابت",
    qsWrap: "التفاف ذكي متعدد الأسطر (محاذاة Justify)",
    qsBreadcrumb: "شريط المسار النشط (Breadcrumb)",
    qsLiveCustomize: "🎛️ تخصيص تخطيط اللوحة بالسحب",
    qsFullSettings: "إعدادات الإضافة الكاملة"
  }
};

function t(lang, key) {
  const dict = I18N[lang] || I18N.fa;
  return dict[key] || I18N.fa[key] || key;
}

const DEFAULT_TOOLBAR_LAYOUT = [
  { id: "focus", zone: "top", parentId: null },
  { id: "refresh", zone: "top", parentId: null },
  { id: "returnPos", zone: "top", parentId: null },
  { id: "dragToggle", zone: "top", parentId: null },
  { id: "wrapToggle", zone: "top", parentId: null },
  { id: "expandToggle", zone: "top", parentId: null },
  { id: "themePicker", zone: "top", parentId: null },
  { id: "customizeToggle", zone: "top", parentId: null },
  { id: "drawerToggle", zone: "search", parentId: null },
  { id: "quickSettings", zone: "top", parentId: null },
  { id: "levelFilters", zone: "drawer", parentId: null }
];

const MOBILE_HEAVY_DEFAULTS = {
  dragHandlesEnabled: false,
  positionMemoryEnabled: false,
  progressBarEnabled: false,
  textWrap: false,
  autoScroll: false,
  smoothScroll: false,
  progressAnimation: false,
  hoverTooltip: false,
  ctrlHoverPreview: false
};

const MOBILE_HEAVY_DESCRIPTIONS = [
  "دستگیره درگ‌انددراپ (۶ نقطه)",
  "حافظه موقعیت و ذخیره خودکار خط مطالعه",
  "نوار پیشرفت مطالعه عمودی",
  "نمایش چندخطی هوشمند (Text Wrap)",
  "اسکرول خودکار لیست به هیدینگ فعال",
  "اسکرول نرم (Smooth Scroll)",
  "انیمیشن نوار پیشرفت مطالعه",
  "تولتیپ شماره خط هنگام هاور",
  "پیش‌نمایش صفحه با Ctrl + Hover"
];

const DEFAULT_SETTINGS = {
  // Language & Auto-Direction
  language: "fa",
  direction: "rtl",
  autoNoteDirection: true,

  // Theme & Colors
  theme: "obsidian-default",
  panelBgMode: "theme",
  customPanelBg: "",
  colorHistory: [],
  useCustomLevelColors: false,
  levelColors: { 1: "", 2: "", 3: "", 4: "", 5: "", 6: "" },
  useCustomMarkerColors: false,
  markerLevelColors: { 1: "", 2: "", 3: "", 4: "", 5: "", 6: "" },
  headingMarkerStyle: "classic",
  markerNumberLang: "auto",
  markerNumberScale: 1.0,
  topMenuScale: 1.0,
  bottomMenuScale: 1.0,
  appearancePreset: "classic",

  // Typography & Font Picker
  fontPreset: "theme",
  customFontFamily: "'Vazirmatn VF', 'Vazirmatn', 'Sahel VF', 'Sahel', 'IRANSansX', Tahoma, sans-serif",
  fontSizeMode: "progressive",
  fontSizeUniform: 13.5,
  fontSizeMax: 15.5,
  fontSizeMin: 11.5,
  fontWeightMode: "progressive",
  fontWeightUniform: 450,
  fontWeightMax: 700,
  fontWeightMin: 400,
  textWrap: false,

  // Structure & Indentation
  indentMode: "compressed",
  indentStep: 14,
  markerType: "number",
  markerEdgeGap: 4,
  markerTextGap: 6,
  rowHeight: 28,
  rowGap: 2,
  horizontalPadding: 8,
  borderRadius: 5,

  // Dividers & Directory Opus Active Branch Guides
  showDividers: true,
  dividerLength: 100,
  dividerThickness: 1,
  dividerOpacity: 0.14,
  showIndentGuides: true,
  guideWidth: 1,
  guideOpacity: 0.25,
  highlightActiveBranchGuide: true,
  activeBranchGuideColor: "",
  activeBranchGuideWidth: 2,
  activeHeadingStyle: "accent-bar",

  // Reading Progress & Breadcrumb
  showBreadcrumb: true,
  progressBarEnabled: true,
  progressBarWidth: 3,
  progressBarShape: "rounded",
  progressBarColor: "",
  allowFlexibleResize: true,

  // Filters & Search
  enabledLevels: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true },
  drawerOpen: true,
  normalizePersian: true,
  searchDebounceMs: 400,
  searchHistoryLimit: 5,
  searchHistory: [],

  // Focus Mode & Tree State
  focusMode: false,
  dragHandlesEnabled: false,
  collapsedByFile: {},
  studyingByFile: {},

  // Position Memory
  positionMemoryEnabled: true,
  positionSaveIntervalSec: 20,

  // Hover & Interactions
  hoverTooltip: true,
  ctrlHoverPreview: true,
  autoScroll: true,

  // Performance & Visual Effects
  smoothScroll: false,
  progressAnimation: false,
  headingFlash: false,
  uiTransitions: false,
  headingRefreshDebounceMs: 180,

  // Panel Customization & User Default Layout & Quick Settings Items
  toolbarLayout: DEFAULT_TOOLBAR_LAYOUT.map(x => ({ ...x })),
  userDefaultToolbarLayout: null,
  quickSettingsItems: [
    "theme",
    "fontPreset",
    "headingMarkerStyle",
    "markerNumberLang",
    "markerNumberScale",
    "useCustomMarkerColors",
    "highlightActiveBranchGuide",
    "activeBranchGuideColor",
    "activeBranchGuideWidth",
    "appearancePreset",
    "fontSize",
    "fontWeight",
    "textWrap",
    "showBreadcrumb"
  ],

  mobileDefaultsApplied: false
};

const QUICK_SETTINGS_CATALOG = [
  { id: "theme", group: "settings", fa: "پوسته پنل (۱۰ پوسته)", en: "Panel Theme (10 Themes)", ar: "سمة اللوحة" },
  { id: "fontPreset", group: "settings", fa: "انتخاب فونت (VF)", en: "Font Family (VF)", ar: "اختيار الخط" },
  { id: "headingMarkerStyle", group: "settings", fa: "سبک نشانگر هیدینگ‌ها", en: "Heading Marker Style", ar: "نمط مؤشرات العناوين" },
  { id: "markerNumberLang", group: "settings", fa: "زبان اعداد نشانگر (فارسی/انگلیسی)", en: "Marker Number Language (FA/EN)", ar: "لغة أرقام المؤشرات" },
  { id: "markerNumberScale", group: "settings", fa: "اندازه اعداد داخل نشانگر (+/- و اسکرول)", en: "Marker Number Size (+/- & Scroll)", ar: "حجم أرقام المؤشر (+/- وتمرير)" },
  { id: "useCustomMarkerColors", group: "settings", fa: "رنگ اختصاصی نشانگر سطوح (جدا از متن)", en: "Custom Marker Colors (H1–H6)", ar: "ألوان مخصصة لمؤشرات المستويات" },
  { id: "appearancePreset", group: "settings", fa: "قالب کلی پنل (۲۰ طرح)", en: "Overall Panel Style", ar: "المظهر العام للوحة" },
  { id: "fontSize", group: "settings", fa: "اندازه فونت (پله‌ای/ثابت)", en: "Font Size (Progressive/Uniform)", ar: "حجم الخط" },
  { id: "fontWeight", group: "settings", fa: "ضخامت فونت VF (۱۰۰ تا ۹۰۰)", en: "VF Font Weight (100–900)", ar: "سمك الخط (VF)" },
  { id: "textWrap", group: "settings", fa: "نمایش چندخطی با تراز دوطرفه", en: "Smart Multi-line Wrap", ar: "الالتفاف الذكي" },
  { id: "showBreadcrumb", group: "settings", fa: "نوار سلسله فعال تیترها", en: "Active Heading Breadcrumb", ar: "شريط المسار النشط" },
  { id: "indentMode", group: "settings", fa: "حالت تورفتگی سطوح", en: "Indentation Mode", ar: "وضع المسافة البادئة" },
  { id: "markerType", group: "settings", fa: "نوع نشانگر (عدد/بولت/فلش/بدون)", en: "Marker Type", ar: "نوع المؤشر" },
  { id: "showDividers", group: "settings", fa: "خط جداکننده بین سطور", en: "Indented Row Dividers", ar: "فواصل الأسطر" },
  { id: "showIndentGuides", group: "settings", fa: "خطوط راهنمای فرزندان", en: "Indent Guides", ar: "خطوط الإرشاد" },
  { id: "highlightActiveBranchGuide", group: "settings", fa: "خط مسیر پله‌ای شاخه فعال (روشن/خاموش)", en: "Stepped Active Branch Path (On/Off)", ar: "مسار الفرع النشط" },
  { id: "activeBranchGuideColor", group: "settings", fa: "رنگ نوار/خط شاخه فعال", en: "Active Branch Guide Color", ar: "لون خط الفرع النشط" },
  { id: "activeBranchGuideWidth", group: "settings", fa: "ضخامت خط شاخه فعال (px)", en: "Active Branch Guide Thickness (px)", ar: "سمك خط الفرع النشط (px)" },
  { id: "activeHeadingStyle", group: "settings", fa: "سبک نمایش هیدینگ فعال", en: "Active Heading Style", ar: "نمط العنوان النشط" },
  { id: "progressBarEnabled", group: "settings", fa: "نوار پیمایش مطالعه", en: "Reading Progress Bar", ar: "شريط تقدم القراءة" },
  { id: "autoScroll", group: "settings", fa: "اسکرول خودکار به هیدینگ فعال", en: "Auto-Scroll to Active", ar: "التمرير التلقائي" },
  { id: "positionMemoryEnabled", group: "settings", fa: "حافظه سطر فعال (هیستوری)", en: "Reading Position Memory", ar: "ذاكرة موضع القراءة" },
  { id: "normalizePersian", group: "settings", fa: "نرمال‌سازی حروف فارسی/عربی", en: "Normalize Persian/Arabic", ar: "توحيد الحروف" },
  { id: "useCustomLevelColors", group: "settings", fa: "رنگ اختصاصی سطوح H1–H6", en: "Custom Level Colors", ar: "ألوان المستويات" },
  { id: "widget:focus", group: "panel", fa: "دکمه پنل راست: حالت تمرکز (◎)", en: "Panel: Focus Mode (◎)", ar: "اللوحة: وضع التركيز (◎)" },
  { id: "widget:refresh", group: "panel", fa: "دکمه پنل راست: رفرش و پرش (🔄)", en: "Panel: Refresh & Locate (🔄)", ar: "اللوحة: تحديث وانتقال (🔄)" },
  { id: "widget:returnPos", group: "panel", fa: "دکمه پنل راست: بازگشت به خط (↩️)", en: "Panel: Return to Line (↩️)", ar: "اللوحة: العودة للسطر (↩️)" },
  { id: "widget:dragToggle", group: "panel", fa: "دکمه پنل راست: درگ‌انددراپ (⠿)", en: "Panel: Drag Handles (⠿)", ar: "اللوحة: مقبض السحب (⠿)" },
  { id: "widget:wrapToggle", group: "panel", fa: "دکمه پنل راست: چندخطی (⩸)", en: "Panel: Wrap Toggle (⩸)", ar: "اللوحة: التفاف النص (⩸)" },
  { id: "widget:expandToggle", group: "panel", fa: "دکمه پنل راست: بزرگ/کوچک کردن عرض پنل (⤢)", en: "Panel: Expand/Restore Width (⤢)", ar: "اللوحة: توسيع/استعادة العرض (⤢)" },
  { id: "widget:themePicker", group: "panel", fa: "ابزار پنل راست: تغییر سریع پوسته (🎨)", en: "Panel: Quick Theme Picker (🎨)", ar: "اللوحة: مبدل السمة (🎨)" },
  { id: "widget:levelFilters", group: "panel", fa: "ابزار پنل راست: فیلتر سطوح H1–H6", en: "Panel: H1–H6 Level Filters", ar: "اللوحة: تصفية المستويات H1–H6" },
  { id: "widget:customizeToggle", group: "panel", fa: "دکمه پنل راست: چیدمان لغزان (🎛️)", en: "Panel: Live Layout (🎛️)", ar: "اللوحة: التخصيص المباشر (🎛️)" }
];

/* ============================================================================
 * 02. Core Pure Utilities: Normalization, Auto-Dir, Highlight, Tree, Stepped Active Path
 * ========================================================================== */

function cleanHeadingText(raw) {
  if (!raw) return "";
  let s = String(raw);
  s = s.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2");
  s = s.replace(/\[\[([^\]]+)\]\]/g, "$1");
  s = s.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
  s = s.replace(/<[^>]+>/g, "");
  s = s.replace(/[*_~=`\[\]]+/g, "");
  return s.replace(/\s+/g, " ").trim();
}

function normalizePersian(text) {
  if (!text) return "";
  return String(text)
    .replace(/[\u064A\u0626\u0649]/g, "\u06CC")
    .replace(/\u0643/g, "\u06A9")
    .replace(/[\u0629\u06C0]/g, "\u0647")
    .replace(/[\u0623\u0625\u0622]/g, "\u0627")
    .replace(/[\u064B-\u065F\u0670\u0640\u200C]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function _normalizeSingleChar(ch) {
  if (/[\u064B-\u065F\u0670\u0640\u200C]/.test(ch)) return "";
  if (/[\u064A\u0626\u0649]/.test(ch)) return "\u06CC";
  if (ch === "\u0643") return "\u06A9";
  if (/[\u0629\u06C0]/.test(ch)) return "\u0647";
  if (/[\u0623\u0625\u0622]/.test(ch)) return "\u0627";
  if (/\s/.test(ch)) return " ";
  return ch.toLowerCase();
}

function _buildNormalizedWithMap(text) {
  const normChars = [];
  const origIndices = [];
  let lastWasSpace = true;
  for (let i = 0; i < text.length; i++) {
    const nc = _normalizeSingleChar(text[i]);
    if (!nc) continue;
    if (nc === " ") {
      if (lastWasSpace) continue;
      lastWasSpace = true;
    } else {
      lastWasSpace = false;
    }
    normChars.push(nc);
    origIndices.push(i);
  }
  while (normChars.length > 0 && normChars[normChars.length - 1] === " ") {
    normChars.pop();
    origIndices.pop();
  }
  return { norm: normChars.join(""), origIndices };
}

function renderHighlightedText(containerEl, text, rawQuery, useNormalize) {
  containerEl.textContent = "";
  const str = String(text || "");
  const q = (rawQuery || "").trim();
  if (!q || !str) {
    containerEl.textContent = str;
    return;
  }

  const parsedGroups = parseSearchQuery(q, useNormalize);
  const terms = [];
  for (const g of parsedGroups) {
    for (const term of g) {
      if (term && !terms.includes(term)) terms.push(term);
    }
  }
  if (terms.length === 0) {
    containerEl.textContent = str;
    return;
  }

  const ranges = [];
  if (useNormalize) {
    const { norm, origIndices } = _buildNormalizedWithMap(str);
    for (const term of terms) {
      let from = 0;
      while (from <= norm.length - term.length) {
        const idx = norm.indexOf(term, from);
        if (idx === -1) break;
        const startOrig = origIndices[idx];
        const endOrig = origIndices[idx + term.length - 1] + 1;
        ranges.push([startOrig, endOrig]);
        from = idx + Math.max(1, term.length);
      }
    }
  } else {
    const lower = str.toLowerCase();
    for (const term of terms) {
      let from = 0;
      while (from <= lower.length - term.length) {
        const idx = lower.indexOf(term, from);
        if (idx === -1) break;
        ranges.push([idx, idx + term.length]);
        from = idx + Math.max(1, term.length);
      }
    }
  }

  if (ranges.length === 0) {
    containerEl.textContent = str;
    return;
  }

  ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged = [ranges[0]];
  for (let i = 1; i < ranges.length; i++) {
    const prev = merged[merged.length - 1];
    if (ranges[i][0] <= prev[1]) {
      prev[1] = Math.max(prev[1], ranges[i][1]);
    } else {
      merged.push(ranges[i]);
    }
  }

  let cursor = 0;
  for (const [s, e] of merged) {
    if (s > cursor) {
      containerEl.appendChild(document.createTextNode(str.slice(cursor, s)));
    }
    const mark = document.createElement("mark");
    mark.className = "sop-search-highlight";
    mark.textContent = str.slice(s, e);
    containerEl.appendChild(mark);
    cursor = e;
  }
  if (cursor < str.length) {
    containerEl.appendChild(document.createTextNode(str.slice(cursor)));
  }
}

function detectNoteDirection(nodes, fallbackDir = "rtl") {
  if (!Array.isArray(nodes) || nodes.length === 0) return fallbackDir;
  let rtlCount = 0;
  let ltrCount = 0;
  const sampleLimit = Math.min(nodes.length, 40);
  for (let i = 0; i < sampleLimit; i++) {
    const txt = nodes[i].text || "";
    const rtlMatches = txt.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g);
    const ltrMatches = txt.match(/[A-Za-z]/g);
    if (rtlMatches) rtlCount += rtlMatches.length;
    if (ltrMatches) ltrCount += ltrMatches.length;
  }
  if (rtlCount === 0 && ltrCount === 0) return fallbackDir;
  if (ltrCount > rtlCount) return "ltr";
  if (rtlCount > ltrCount) return "rtl";
  return fallbackDir;
}

function parseSearchQuery(rawQuery, useNormalize) {
  const trimmed = (rawQuery || "").trim();
  if (!trimmed) return [];
  const orParts = trimmed.split("|").map(p => p.trim()).filter(Boolean);
  return orParts.map(part => {
    return part
      .split(/[\s+]+/)
      .map(t => (useNormalize ? normalizePersian(t) : t.toLowerCase().trim()))
      .filter(Boolean);
  }).filter(group => group.length > 0);
}

function matchesSearchQuery(text, parsedGroups, useNormalize) {
  if (!parsedGroups || parsedGroups.length === 0) return true;
  const hay = useNormalize ? normalizePersian(text) : String(text || "").toLowerCase();
  return parsedGroups.some(andGroup => andGroup.every(term => hay.includes(term)));
}

function buildHeadingTree(rawHeadings) {
  if (!Array.isArray(rawHeadings) || rawHeadings.length === 0) return [];
  const nodes = rawHeadings.map((h, idx) => ({
    index: idx,
    level: h.level,
    rawHeading: h.heading || "",
    text: cleanHeadingText(h.heading || ""),
    line: h.position && h.position.start ? h.position.start.line : 0,
    parentIndex: -1,
    children: [],
    depth: 0,
    key: `${h.level}:${h.position && h.position.start ? h.position.start.line : idx}:${(h.heading || "").slice(0, 32)}`
  }));

  const stack = [];
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    while (stack.length > 0 && stack[stack.length - 1].level >= node.level) {
      stack.pop();
    }
    if (stack.length > 0) {
      const parent = stack[stack.length - 1];
      node.parentIndex = parent.index;
      node.depth = parent.depth + 1;
      parent.children.push(node.index);
    } else {
      node.parentIndex = -1;
      node.depth = 0;
    }
    stack.push(node);
  }
  return nodes;
}

function getAncestorSet(nodes, index) {
  const set = new Set();
  if (index < 0 || index >= nodes.length) return set;
  let cur = index;
  while (cur !== -1 && cur >= 0 && cur < nodes.length) {
    set.add(cur);
    cur = nodes[cur].parentIndex;
  }
  return set;
}

function computeVisibleNodes(nodes, opts) {
  if (!nodes || nodes.length === 0) return [];
  const {
    enabledLevels,
    searchQuery,
    normalizePersian: useNorm,
    focusMode,
    activeIndex,
    collapsedSet,
    studyingSet,
    indentMode
  } = opts;

  const parsedSearch = parseSearchQuery(searchQuery, useNorm);
  const hasSearch = parsedSearch.length > 0;
  const activeAncestors = getAncestorSet(nodes, activeIndex);

  const directMatchSet = new Set();
  const searchIncludeSet = new Set();

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (enabledLevels && enabledLevels[n.level] === false) continue;
    if (!hasSearch) {
      directMatchSet.add(i);
      searchIncludeSet.add(i);
    } else if (matchesSearchQuery(n.text, parsedSearch, useNorm)) {
      directMatchSet.add(i);
      let cur = i;
      while (cur !== -1) {
        searchIncludeSet.add(cur);
        cur = nodes[cur].parentIndex;
      }
    }
  }

  const hasVisibleChildrenArr = new Array(nodes.length).fill(false);
  for (let i = nodes.length - 1; i >= 0; i--) {
    if (!searchIncludeSet.has(i)) continue;
    const p = nodes[i].parentIndex;
    if (p !== -1) hasVisibleChildrenArr[p] = true;
  }

  const isNodeCollapsed = new Array(nodes.length).fill(false);
  for (let i = 0; i < nodes.length; i++) {
    if (!hasVisibleChildrenArr[i]) continue;
    const key = nodes[i].key;
    if (hasSearch) {
      isNodeCollapsed[i] = false;
    } else if (focusMode) {
      if (collapsedSet && collapsedSet.has(key)) {
        isNodeCollapsed[i] = true;
      } else if (activeAncestors.has(i) || (studyingSet && studyingSet.has(key))) {
        isNodeCollapsed[i] = false;
      } else {
        isNodeCollapsed[i] = true;
      }
    } else {
      isNodeCollapsed[i] = Boolean(collapsedSet && collapsedSet.has(key));
    }
  }

  const visible = [];
  for (let i = 0; i < nodes.length; i++) {
    if (!searchIncludeSet.has(i)) continue;
    let hiddenByAncestor = false;
    let p = nodes[i].parentIndex;
    while (p !== -1) {
      if (searchIncludeSet.has(p) && isNodeCollapsed[p]) {
        hiddenByAncestor = true;
        break;
      }
      p = nodes[p].parentIndex;
    }
    if (hiddenByAncestor) continue;
    visible.push({
      node: nodes[i],
      index: i,
      hasChildren: hasVisibleChildrenArr[i],
      isCollapsed: isNodeCollapsed[i],
      isActive: i === activeIndex,
      isInActivePath: activeAncestors.has(i),
      isSearchMatch: hasSearch && directMatchSet.has(i),
      indentLevel: 0,
      activeTrunkFullCols: new Set(),
      activeTrunkBottomCol: -1,
      activeTrunkTopCol: -1,
      activeElbow: null
    });
  }

  if (indentMode === "compressed") {
    const presentLevels = Array.from(new Set(visible.map(v => v.node.level))).sort((a, b) => a - b);
    const levelToIndent = new Map();
    presentLevels.forEach((lvl, idx) => levelToIndent.set(lvl, idx));
    for (const item of visible) {
      item.indentLevel = levelToIndent.get(item.node.level) || 0;
    }
  } else if (indentMode === "depth") {
    const visibleIndexToIndent = new Map();
    for (const item of visible) {
      let p = item.node.parentIndex;
      while (p !== -1 && !visibleIndexToIndent.has(p)) {
        p = nodes[p].parentIndex;
      }
      const d = p === -1 ? 0 : visibleIndexToIndent.get(p) + 1;
      item.indentLevel = d;
      visibleIndexToIndent.set(item.index, d);
    }
  } else {
    for (const item of visible) {
      item.indentLevel = Math.max(0, item.node.level - 1);
    }
  }

  if (activeIndex >= 0 && activeIndex < nodes.length) {
    const posByNodeIdx = new Map();
    for (let pos = 0; pos < visible.length; pos++) {
      if (visible[pos].isInActivePath) {
        posByNodeIdx.set(visible[pos].index, pos);
      }
    }

    const chain = [];
    let cur = activeIndex;
    while (cur !== -1) {
      if (posByNodeIdx.has(cur)) chain.unshift(cur);
      cur = nodes[cur].parentIndex;
    }

    for (let c = 0; c < chain.length - 1; c++) {
      const parentIdx = chain[c];
      const childIdx = chain[c + 1];
      const pPos = posByNodeIdx.get(parentIdx);
      const cPos = posByNodeIdx.get(childIdx);
      if (pPos === undefined || cPos === undefined || cPos <= pPos) continue;

      const pIndent = visible[pPos].indentLevel;
      const cIndent = visible[cPos].indentLevel;

      visible[pPos].activeTrunkBottomCol = pIndent;

      for (let r = pPos + 1; r < cPos; r++) {
        visible[r].activeTrunkFullCols.add(pIndent);
      }

      visible[cPos].activeTrunkTopCol = pIndent;
      visible[cPos].activeElbow = { fromCol: pIndent, toCol: cIndent };
    }
  }

  return visible;
}

function computeSectionRanges(nodes, totalLines) {
  const ranges = new Map();
  for (let i = 0; i < nodes.length; i++) {
    const startLine = nodes[i].line;
    let endLine = totalLines - 1;
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[j].level <= nodes[i].level) {
        endLine = nodes[j].line - 1;
        break;
      }
    }
    if (endLine < startLine) endLine = startLine;
    ranges.set(i, { startLine, endLine });
  }
  return ranges;
}

function deduplicateSelectedIndices(selectedIndices, nodes) {
  const sorted = Array.from(new Set(selectedIndices))
    .filter(i => i >= 0 && i < nodes.length)
    .sort((a, b) => a - b);
  const selectedSet = new Set(sorted);
  return sorted.filter(idx => {
    let p = nodes[idx].parentIndex;
    while (p !== -1) {
      if (selectedSet.has(p)) return false;
      p = nodes[p].parentIndex;
    }
    return true;
  });
}

function buildTreeMarkdown(selectedIndices, nodes) {
  const roots = deduplicateSelectedIndices(selectedIndices, nodes);
  const lines = [];
  const collectSubtree = (idx, baseDepth) => {
    const n = nodes[idx];
    const relDepth = Math.max(0, n.depth - baseDepth);
    const indent = "\t".repeat(relDepth);
    const hashes = "#".repeat(Math.min(6, Math.max(1, n.level)));
    lines.push(`${indent}- ${hashes} ${n.text}`);
    for (const childIdx of n.children) {
      collectSubtree(childIdx, baseDepth);
    }
  };
  for (const r of roots) {
    collectSubtree(r, nodes[r].depth);
  }
  return lines.join("\n");
}

function computeProgressiveValue(level, minVal, maxVal) {
  const clamped = Math.min(6, Math.max(1, level));
  const ratio = (6 - clamped) / 5;
  return minVal + (maxVal - minVal) * ratio;
}

function formatRelativeTimeFa(ts, lang = "fa") {
  if (!ts) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  let rel = "";
  if (lang === "en") {
    if (diffSec < 60) rel = "Just now";
    else if (diffSec < 3600) rel = `${Math.floor(diffSec / 60)}m ago`;
    else if (diffSec < 86400) rel = `${Math.floor(diffSec / 3600)}h ago`;
    else rel = `${Math.floor(diffSec / 86400)}d ago`;
  } else if (lang === "ar") {
    if (diffSec < 60) rel = "الآن";
    else if (diffSec < 3600) rel = `منذ ${Math.floor(diffSec / 60)} دقيقة`;
    else if (diffSec < 86400) rel = `منذ ${Math.floor(diffSec / 3600)} ساعة`;
    else rel = `منذ ${Math.floor(diffSec / 86400)} يوم`;
  } else {
    if (diffSec < 60) rel = "لحظاتی پیش";
    else if (diffSec < 3600) rel = `${Math.floor(diffSec / 60)} دقیقه پیش`;
    else if (diffSec < 86400) rel = `${Math.floor(diffSec / 3600)} ساعت پیش`;
    else rel = `${Math.floor(diffSec / 86400)} روز پیش`;
  }
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${rel} (${hh}:${mm})`;
}

function debounce(fn, wait) {
  let timer = null;
  const wrapped = function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn.apply(this, args);
    }, wait);
  };
  wrapped.cancel = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };
  return wrapped;
}

function isLayoutDescendant(layout, candidateParentId, itemId) {
  if (!candidateParentId || !itemId) return false;
  if (candidateParentId === itemId) return true;
  let cur = candidateParentId;
  const seen = new Set();
  while (cur) {
    if (seen.has(cur)) break;
    seen.add(cur);
    if (cur === itemId) return true;
    const node = layout.find(x => x.id === cur);
    cur = node ? node.parentId : null;
  }
  return false;
}

/* ============================================================================
 * 03. PositionManager — Lightweight 2-Stage Line Memory (positions.json)
 * ========================================================================== */

const POSITIONS_META_KEY = "__sop_meta__";

function isPreviewView(view) {
  return Boolean(view && typeof view.getMode === "function" && view.getMode() === "preview");
}

function getMarkdownViewCurrentLine(view) {
  if (!view) return null;
  try {
    if (isPreviewView(view)) {
      if (view.previewMode && typeof view.previewMode.getScroll === "function") {
        const s = Number(view.previewMode.getScroll());
        if (Number.isFinite(s) && s >= 0) return Math.floor(s);
      }
      return null;
    }
    if (view.editor) {
      const cur = view.editor.getCursor();
      if (cur && Number.isFinite(cur.line)) {
        // If user scrolled far away from cursor in CM6, prefer visible top line when scrollTop > 40
        const cm = view.editor.cm;
        if (cm && cm.scrollDOM && cm.lineBlockAtHeight && cm.state && cm.state.doc) {
          const st = cm.scrollDOM.scrollTop || 0;
          if (st > 40) {
            const docTopOffset = cm.contentDOM
              ? (cm.contentDOM.getBoundingClientRect().top - cm.scrollDOM.getBoundingClientRect().top + st)
              : 0;
            const relY = Math.max(0, st - docTopOffset + 16);
            const blk = cm.lineBlockAtHeight(relY);
            if (blk && Number.isFinite(blk.from)) {
              const docLine = cm.state.doc.lineAt(blk.from);
              if (docLine && Number.isFinite(docLine.number)) {
                return Math.max(0, docLine.number - 1);
              }
            }
          }
        }
        return Math.max(0, cur.line);
      }
    }
  } catch (_) {}
  return null;
}

function scrollMarkdownViewToLine(view, line, opts = {}) {
  if (!view) return false;
  const { setCursor = true, smooth = false, topPadding = 12 } = opts;
  const behavior = smooth ? "smooth" : "auto";
  const safeReqLine = Math.max(0, Math.floor(Number(line) || 0));

  if (isPreviewView(view)) {
    try {
      if (view.previewMode && typeof view.previewMode.applyScroll === "function") {
        view.previewMode.applyScroll(safeReqLine);
        return true;
      }
      if (view.currentMode && typeof view.currentMode.applyScroll === "function") {
        view.currentMode.applyScroll(safeReqLine);
        return true;
      }
      if (view.leaf && typeof view.leaf.setEphemeralState === "function") {
        view.leaf.setEphemeralState({ line: safeReqLine });
        return true;
      }
    } catch (_) {}
    return false;
  }

  if (!view.editor) return false;
  const editor = view.editor;
  const totalLines = editor.lineCount();
  if (totalLines <= 0) return false;
  const safeLine = Math.max(0, Math.min(safeReqLine, totalLines - 1));

  if (setCursor) {
    try {
      const lineText = editor.getLine(safeLine) || "";
      editor.setCursor({ line: safeLine, ch: Math.min(lineText.length, 0) });
    } catch (_) {}
  }

  try {
    const cm = editor.cm;
    if (cm && cm.scrollDOM && cm.state && cm.state.doc && cm.lineBlockAt) {
      const lineInfo = cm.state.doc.line(Math.min(safeLine + 1, cm.state.doc.lines));
      const block = cm.lineBlockAt(lineInfo.from);
      const docOffset = cm.contentDOM
        ? (cm.contentDOM.getBoundingClientRect().top - cm.scrollDOM.getBoundingClientRect().top + cm.scrollDOM.scrollTop)
        : 0;
      const targetTop = Math.max(0, docOffset + block.top - topPadding);
      cm.scrollDOM.scrollTo({ top: targetTop, behavior });
      return true;
    }
  } catch (_) {}

  try {
    editor.scrollIntoView(
      { from: { line: safeLine, ch: 0 }, to: { line: safeLine, ch: 0 } },
      false
    );
    return true;
  } catch (_) {}
  return false;
}

class PositionManager {
  constructor(plugin) {
    this.plugin = plugin;
    this.data = {};
    this.meta = { lastActiveFile: null, updatedAt: 0 };
    this.dirty = false;
    this.lastFlushTs = Date.now();
    this.lastRamSaveByFile = new Map();
    this.lastKnownLineByFile = new Map();
    this.pendingRestoreByFile = new Map();
    this.lastRestoreDoneAt = new Map();
    this.restoreTimersByFile = new Map();
    this.flushIntervalId = null;
    this.debouncedFlushTimer = null;
    this.maxHistory = 20;
  }

  getFilePath() {
    const configDir = this.plugin.app.vault.configDir || ".obsidian";
    return `${configDir}/plugins/${this.plugin.manifest.id}/${POSITIONS_FILENAME}`;
  }

  async load() {
    try {
      const path = this.getFilePath();
      const adapter = this.plugin.app.vault.adapter;
      if (await adapter.exists(path)) {
        const raw = await adapter.read(path);
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          if (parsed[POSITIONS_META_KEY] && typeof parsed[POSITIONS_META_KEY] === "object") {
            this.meta = Object.assign({ lastActiveFile: null, updatedAt: 0 }, parsed[POSITIONS_META_KEY]);
          }
          const cleaned = {};
          for (const [k, v] of Object.entries(parsed)) {
            if (k === POSITIONS_META_KEY) continue;
            if (v && typeof v === "object" && typeof v.lastLine === "number") {
              cleaned[k] = v;
              this.lastKnownLineByFile.set(k, v.lastLine);
            }
          }
          this.data = cleaned;
        }
      }
    } catch (e) {
      console.warn("[Super Outline Plus] Failed to load positions.json:", e);
      this.data = {};
      this.meta = { lastActiveFile: null, updatedAt: 0 };
    }
    this.startFlushTimer();
  }

  startFlushTimer() {
    this.stopFlushTimer();
    this.flushIntervalId = window.setInterval(() => {
      if (this.dirty && Date.now() - this.lastFlushTs >= 5000) {
        this.flush();
      }
    }, 3000);
  }

  stopFlushTimer() {
    if (this.flushIntervalId) {
      window.clearInterval(this.flushIntervalId);
      this.flushIntervalId = null;
    }
    if (this.debouncedFlushTimer) {
      window.clearTimeout(this.debouncedFlushTimer);
      this.debouncedFlushTimer = null;
    }
    for (const timers of this.restoreTimersByFile.values()) {
      for (const tid of timers) window.clearTimeout(tid);
    }
    this.restoreTimersByFile.clear();
  }

  scheduleFlush(delayMs = 500) {
    if (this.debouncedFlushTimer) window.clearTimeout(this.debouncedFlushTimer);
    this.debouncedFlushTimer = window.setTimeout(() => {
      this.debouncedFlushTimer = null;
      this.flush();
    }, delayMs);
  }

  async flush() {
    if (!this.dirty) return;
    try {
      const path = this.getFilePath();
      const adapter = this.plugin.app.vault.adapter;
      const folder = path.substring(0, path.lastIndexOf("/"));
      if (!(await adapter.exists(folder))) {
        await adapter.mkdir(folder);
      }
      const payload = Object.assign({ [POSITIONS_META_KEY]: this.meta }, this.data);
      await adapter.write(path, JSON.stringify(payload));
      this.dirty = false;
      this.lastFlushTs = Date.now();
    } catch (e) {
      console.warn("[Super Outline Plus] Failed to flush positions.json:", e);
    }
  }

  setLastActiveFile(filePath) {
    if (!this.plugin.settings.positionMemoryEnabled) return;
    if (!filePath || typeof filePath !== "string") return;
    if (this.meta.lastActiveFile !== filePath) {
      this.meta.lastActiveFile = filePath;
      this.meta.updatedAt = Date.now();
      this.dirty = true;
      this.scheduleFlush(300);
    }
  }

  getLastActiveFile() {
    return this.meta && typeof this.meta.lastActiveFile === "string"
      ? this.meta.lastActiveFile
      : null;
  }

  isRestoring(filePath) {
    const pending = this.pendingRestoreByFile.get(filePath);
    if (pending && Date.now() < pending.until) return true;
    if (pending) this.pendingRestoreByFile.delete(filePath);
    return false;
  }

  recordLine(filePath, line, force = false, fromUser = false) {
    if (!this.plugin.settings.positionMemoryEnabled) return;
    if (!filePath || typeof line !== "number" || !Number.isFinite(line) || line < 0) return;

    const cleanLine = Math.floor(line);
    const savedLine = this.getLastLine(filePath);

    // Protect saved position (> 0) from accidental line-0 resets during open/restore/tab-switch
    if (cleanLine === 0 && savedLine !== null && savedLine > 0 && !fromUser) {
      if (this.isRestoring(filePath)) return;
      const lastDone = this.lastRestoreDoneAt.get(filePath) || 0;
      if (Date.now() - lastDone < 2500) return;
      // Even outside grace window, on non-forced passive reads don't overwrite with 0
      if (!force) return;
    }

    if (this.isRestoring(filePath) && !fromUser && !force) return;

    this.lastKnownLineByFile.set(filePath, cleanLine);

    const now = Date.now();
    if (!this.data[filePath]) {
      this.data[filePath] = { lastLine: cleanLine, history: [{ line: cleanLine, ts: now, pinned: false }] };
      this.lastRamSaveByFile.set(filePath, now);
      this.dirty = true;
      this.scheduleFlush(force ? 200 : 500);
      return;
    }

    const entry = this.data[filePath];
    const lineChanged = entry.lastLine !== cleanLine;
    entry.lastLine = cleanLine;

    const intervalMs = Math.max(2, Math.min(Number(this.plugin.settings.positionSaveIntervalSec) || 10, 15)) * 1000;
    const prevSave = this.lastRamSaveByFile.get(filePath) || 0;

    if (!force && !fromUser && now - prevSave < intervalMs) {
      if (lineChanged) {
        this.dirty = true;
        this.scheduleFlush(600);
      }
      return;
    }

    this.lastRamSaveByFile.set(filePath, now);
    if (!Array.isArray(entry.history)) entry.history = [];

    const existingIdx = entry.history.findIndex(h => h.line === cleanLine);
    if (existingIdx !== -1) {
      const existing = entry.history[existingIdx];
      existing.ts = now;
      entry.history.splice(existingIdx, 1);
      entry.history.unshift(existing);
    } else {
      entry.history.unshift({ line: cleanLine, ts: now, pinned: false });
    }

    while (entry.history.length > this.maxHistory) {
      let removeIdx = -1;
      for (let i = entry.history.length - 1; i >= 0; i--) {
        if (!entry.history[i].pinned) {
          removeIdx = i;
          break;
        }
      }
      if (removeIdx === -1) break;
      entry.history.splice(removeIdx, 1);
    }

    this.dirty = true;
    this.scheduleFlush(force ? 200 : 500);
  }

  getLastLine(filePath) {
    if (!filePath || !this.data[filePath]) return null;
    const val = this.data[filePath].lastLine;
    return typeof val === "number" && Number.isFinite(val) ? val : null;
  }

  getHistory(filePath) {
    if (!filePath || !this.data[filePath] || !Array.isArray(this.data[filePath].history)) {
      return [];
    }
    return this.data[filePath].history;
  }

  togglePin(filePath, line) {
    const hist = this.getHistory(filePath);
    const item = hist.find(h => h.line === line);
    if (!item) return false;
    item.pinned = !item.pinned;
    this.dirty = true;
    this.flush();
    return item.pinned;
  }

  deleteEntry(filePath, line) {
    if (!this.data[filePath]) return;
    this.data[filePath].history = this.data[filePath].history.filter(h => h.line !== line);
    if (this.data[filePath].history.length > 0) {
      this.data[filePath].lastLine = this.data[filePath].history[0].line;
    } else {
      delete this.data[filePath];
    }
    this.dirty = true;
    this.flush();
  }

  clearFile(filePath) {
    this._cancelPendingTimers(filePath);
    this.pendingRestoreByFile.delete(filePath);
    this.lastKnownLineByFile.delete(filePath);
    if (this.data[filePath]) {
      delete this.data[filePath];
      this.dirty = true;
      this.flush();
    }
  }

  clearAll() {
    for (const fp of Array.from(this.restoreTimersByFile.keys())) {
      this._cancelPendingTimers(fp);
    }
    this.data = {};
    this.meta = { lastActiveFile: null, updatedAt: 0 };
    this.lastRamSaveByFile.clear();
    this.lastKnownLineByFile.clear();
    this.pendingRestoreByFile.clear();
    this.lastRestoreDoneAt.clear();
    this.dirty = true;
    this.flush();
  }

  _cancelPendingTimers(filePath) {
    const list = this.restoreTimersByFile.get(filePath);
    if (list) {
      for (const tid of list) window.clearTimeout(tid);
      this.restoreTimersByFile.delete(filePath);
    }
  }

  _addTimer(filePath, fn, delayMs) {
    const tid = window.setTimeout(() => {
      const list = this.restoreTimersByFile.get(filePath);
      if (list) {
        const idx = list.indexOf(tid);
        if (idx !== -1) list.splice(idx, 1);
      }
      fn();
    }, delayMs);
    if (!this.restoreTimersByFile.has(filePath)) this.restoreTimersByFile.set(filePath, []);
    this.restoreTimersByFile.get(filePath).push(tid);
  }

  restorePositionWithRetry(filePath, attempt = 0, requestedLine = null, targetView = null) {
    if (!this.plugin.settings.positionMemoryEnabled) {
      this.pendingRestoreByFile.delete(filePath);
      return;
    }
    const line = requestedLine === null ? this.getLastLine(filePath) : requestedLine;
    if (line === null || line <= 0) {
      if (attempt === 0) this.pendingRestoreByFile.delete(filePath);
      return;
    }

    if (attempt === 0) this._cancelPendingTimers(filePath);
    this.pendingRestoreByFile.set(filePath, { line, until: Date.now() + 2600 });

    const scheduleRetry = () => {
      if (attempt < 18) {
        const delay = Math.min(700, 90 + attempt * 100);
        this._addTimer(filePath, () => this.restorePositionWithRetry(filePath, attempt + 1, line, targetView), delay);
      } else {
        this.pendingRestoreByFile.delete(filePath);
      }
    };

    const view = (targetView && targetView.file && targetView.file.path === filePath)
      ? targetView
      : this.plugin.getActiveMarkdownViewForFile(filePath);
    if (!view) {
      scheduleRetry();
      return;
    }

    const preview = isPreviewView(view);
    if (!preview && !view.editor) {
      scheduleRetry();
      return;
    }

    if (!preview && view.editor.lineCount() <= 1 && attempt < 18) {
      scheduleRetry();
      return;
    }

    const apply = () => scrollMarkdownViewToLine(view, line, { setCursor: true, smooth: false, topPadding: 12 });
    apply();

    // Multi-step verify to beat Obsidian's post-open scroll reset
    const verifyAt = (delayMs, isFinal) => {
      this._addTimer(filePath, () => {
        if (!view.file || view.file.path !== filePath) {
          if (isFinal) this.pendingRestoreByFile.delete(filePath);
          return;
        }
        const curLine = getMarkdownViewCurrentLine(view);
        if (curLine === null || curLine === 0 || Math.abs(curLine - line) > 3) {
          apply();
        }
        if (isFinal) {
          this.pendingRestoreByFile.delete(filePath);
          this.lastRestoreDoneAt.set(filePath, Date.now());
          this.lastKnownLineByFile.set(filePath, line);
          this.plugin.forEachOutlineView(v => {
            if (v.currentFile && v.currentFile.path === filePath) {
              v.syncActiveFromEditor(true);
            }
          });
        }
      }, delayMs);
    };

    verifyAt(100, false);
    verifyAt(280, false);
    verifyAt(600, true);
  }
}

/* ============================================================================
 * 04. Floating Side Context Menu, Timeline, Quick Settings, Modals & Guided Tour
 * ========================================================================== */

class FloatingActionMenu {
  constructor(plugin) {
    this.plugin = plugin;
    this.el = null;
    this.outsideHandler = null;
    this.keyHandler = null;
  }

  close() {
    if (this.el) {
      this.el.remove();
      this.el = null;
    }
    if (this.outsideHandler) {
      document.removeEventListener("mousedown", this.outsideHandler, true);
      this.outsideHandler = null;
    }
    if (this.keyHandler) {
      document.removeEventListener("keydown", this.keyHandler, true);
      this.keyHandler = null;
    }
  }

  open(options) {
    this.close();
    const lang = this.plugin.settings.language || "fa";
    const dir = lang === "en" ? "ltr" : "rtl";
    const {
      anchorRect,
      panelRect,
      headingCount,
      levelSummary,
      showSelectAll,
      onShiftLevel,
      onSelectContent,
      onCopyContent,
      onCopyLinks,
      onCopyTree,
      onSelectAll
    } = options;

    const menu = document.createElement("div");
    menu.className = "sop-floating-menu sop-overlay-theme";
    menu.setAttribute("dir", dir);
    applyOverlayTheme(menu, this.plugin);

    const arrow = document.createElement("div");
    arrow.className = "sop-floating-arrow";
    menu.appendChild(arrow);

    const header = document.createElement("div");
    header.className = "sop-floating-header";
    const titleEl = document.createElement("span");
    titleEl.className = "sop-floating-title";
    titleEl.textContent = headingCount > 1
      ? `${headingCount} ${t(lang, "multiTitle")}`
      : t(lang, "singleTitle");
    const levelBadge = document.createElement("span");
    levelBadge.className = "sop-floating-level-badge";
    levelBadge.textContent = levelSummary || "";
    const closeBtn = document.createElement("button");
    closeBtn.className = "sop-floating-close";
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", () => this.close());
    header.appendChild(titleEl);
    header.appendChild(levelBadge);
    header.appendChild(closeBtn);
    menu.appendChild(header);

    const levelRow = document.createElement("div");
    levelRow.className = "sop-floating-level-row";

    const promoteBtn = document.createElement("button");
    promoteBtn.className = "sop-floating-level-btn";
    promoteBtn.innerHTML = `<span class="sop-arrow-ic">↑</span><span>${t(lang, "promote")}</span>`;
    promoteBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      if (onShiftLevel) {
        const updated = await onShiftLevel(-1);
        if (updated) levelBadge.textContent = updated;
      }
    });

    const demoteBtn = document.createElement("button");
    demoteBtn.className = "sop-floating-level-btn";
    demoteBtn.innerHTML = `<span class="sop-arrow-ic">↓</span><span>${t(lang, "demote")}</span>`;
    demoteBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      if (onShiftLevel) {
        const updated = await onShiftLevel(+1);
        if (updated) levelBadge.textContent = updated;
      }
    });

    levelRow.appendChild(promoteBtn);
    levelRow.appendChild(demoteBtn);
    menu.appendChild(levelRow);

    const actionsWrap = document.createElement("div");
    actionsWrap.className = "sop-floating-actions";

    const addItem = (icon, label, cb) => {
      if (!cb) return;
      const btn = document.createElement("button");
      btn.className = "sop-floating-item";
      btn.innerHTML = `<span class="sop-fi-icon">${icon}</span><span class="sop-fi-label">${label}</span>`;
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        this.close();
        await cb();
      });
      actionsWrap.appendChild(btn);
    };

    addItem("📑", t(lang, "selectContent"), onSelectContent);
    addItem("📋", t(lang, "copyContent"), onCopyContent);
    addItem("🔗", t(lang, "copyLinks"), onCopyLinks);
    addItem("🌲", t(lang, "copyTree"), onCopyTree);
    if (showSelectAll && onSelectAll) {
      addItem("☑️", t(lang, "selectAll"), onSelectAll);
    }

    menu.appendChild(actionsWrap);
    document.body.appendChild(menu);
    this.el = menu;

    const menuRect = menu.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 12;

    let left = 0;
    let arrowSide = "right";

    if (panelRect) {
      if (panelRect.left >= menuRect.width + gap) {
        left = panelRect.left - menuRect.width - gap;
        arrowSide = "right";
      } else if (vw - panelRect.right >= menuRect.width + gap) {
        left = panelRect.right + gap;
        arrowSide = "left";
      } else {
        left = Math.max(8, Math.min(vw - menuRect.width - 8, anchorRect.left - menuRect.width - 8));
        arrowSide = "right";
      }
    } else {
      if (anchorRect.right + menuRect.width + gap < vw) {
        left = anchorRect.right + gap;
        arrowSide = "left";
      } else {
        left = Math.max(8, anchorRect.left - menuRect.width - gap);
        arrowSide = "right";
      }
    }

    const targetCenterY = anchorRect.top + anchorRect.height / 2;
    let top = targetCenterY - menuRect.height / 2;
    top = Math.max(10, Math.min(vh - menuRect.height - 10, top));

    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
    menu.classList.add(arrowSide === "right" ? "sop-arrow-right" : "sop-arrow-left");
    arrow.style.top = `${Math.round(Math.max(16, Math.min(menuRect.height - 16, targetCenterY - top)))}px`;
    makeFloatingDraggable(menu, header);

    this.outsideHandler = (ev) => {
      if (this.el && !this.el.contains(ev.target)) this.close();
    };
    this.keyHandler = (ev) => {
      if (ev.key === "Escape") this.close();
    };
    window.setTimeout(() => {
      document.addEventListener("mousedown", this.outsideHandler, true);
      document.addEventListener("keydown", this.keyHandler, true);
    }, 10);
  }
}

class TimelinePopup {
  constructor(plugin) {
    this.plugin = plugin;
    this.el = null;
    this.outsideHandler = null;
  }

  close() {
    if (this.el) {
      this.el.remove();
      this.el = null;
    }
    if (this.outsideHandler) {
      document.removeEventListener("mousedown", this.outsideHandler, true);
      this.outsideHandler = null;
    }
  }

  open(anchorEl, filePath, onJumpLine) {
    this.close();
    const lang = this.plugin.settings.language || "fa";
    const pop = document.createElement("div");
    pop.className = "sop-popover sop-timeline-pop";
    pop.setAttribute("dir", lang === "en" ? "ltr" : "rtl");

    const renderBody = () => {
      pop.innerHTML = "";
      const head = document.createElement("div");
      head.className = "sop-pop-header";
      head.innerHTML = `<span>${t(lang, "timelineTitle")}</span>`;
      const closeBtn = document.createElement("button");
      closeBtn.className = "sop-floating-close";
      closeBtn.textContent = "×";
      closeBtn.addEventListener("click", () => this.close());
      head.appendChild(closeBtn);
      pop.appendChild(head);
      makeFloatingDraggable(pop, head);

      const history = this.plugin.positionManager.getHistory(filePath);
      const list = document.createElement("div");
      list.className = "sop-timeline-list";

      if (history.length === 0) {
        const empty = document.createElement("div");
        empty.className = "sop-empty-msg";
        empty.textContent = t(lang, "timelineEmpty");
        list.appendChild(empty);
      } else {
        for (const item of history) {
          const row = document.createElement("div");
          row.className = "sop-timeline-row";

          const jumpBtn = document.createElement("button");
          jumpBtn.className = "sop-timeline-jump";
          jumpBtn.innerHTML = `<span class="sop-tl-line">${t(lang, "linePrefix")} ${item.line + 1}</span><span class="sop-tl-time">${formatRelativeTimeFa(item.ts, lang)}</span>`;
          jumpBtn.addEventListener("click", () => {
            this.close();
            if (onJumpLine) onJumpLine(item.line);
          });

          const pinBtn = document.createElement("button");
          pinBtn.className = "sop-tl-icon-btn" + (item.pinned ? " is-pinned" : "");
          pinBtn.textContent = item.pinned ? "📌" : "📍";
          pinBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            this.plugin.positionManager.togglePin(filePath, item.line);
            renderBody();
          });

          const delBtn = document.createElement("button");
          delBtn.className = "sop-tl-icon-btn";
          delBtn.textContent = "🗑️";
          delBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            this.plugin.positionManager.deleteEntry(filePath, item.line);
            renderBody();
          });

          row.appendChild(jumpBtn);
          row.appendChild(pinBtn);
          row.appendChild(delBtn);
          list.appendChild(row);
        }
      }
      pop.appendChild(list);

      const footer = document.createElement("div");
      footer.className = "sop-timeline-footer";

      const clearFileBtn = document.createElement("button");
      clearFileBtn.className = "sop-btn-subtle";
      clearFileBtn.textContent = t(lang, "clearFile");
      clearFileBtn.addEventListener("click", () => {
        this.plugin.positionManager.clearFile(filePath);
        renderBody();
      });

      const clearAllBtn = document.createElement("button");
      clearAllBtn.className = "sop-btn-danger";
      clearAllBtn.textContent = t(lang, "clearAll");
      clearAllBtn.addEventListener("click", () => {
        this.plugin.positionManager.clearAll();
        renderBody();
      });

      footer.appendChild(clearFileBtn);
      footer.appendChild(clearAllBtn);
      pop.appendChild(footer);
    };

    renderBody();
    document.body.appendChild(pop);
    this.el = pop;

    const rect = anchorEl.getBoundingClientRect();
    const pRect = pop.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.innerWidth - pRect.width - 8, rect.left - pRect.width / 2 + rect.width / 2));
    const top = Math.min(window.innerHeight - pRect.height - 8, rect.bottom + 6);
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;

    this.outsideHandler = (ev) => {
      if (this.el && !this.el.contains(ev.target) && !anchorEl.contains(ev.target)) {
        this.close();
      }
    };
    window.setTimeout(() => document.addEventListener("mousedown", this.outsideHandler, true), 10);
  }
}

class QuickSettingsPopover {
  constructor(plugin) {
    this.plugin = plugin;
    this.el = null;
    this.outsideHandler = null;
    this.manageMode = false;
    this.expandedSections = new Set();
  }

  close() {
    if (this.el) {
      this.el.remove();
      this.el = null;
    }
    if (this.outsideHandler) {
      document.removeEventListener("mousedown", this.outsideHandler, true);
      this.outsideHandler = null;
    }
    this.manageMode = false;
  }

  open(anchorEl, viewInstance) {
    this.close();
    const s = this.plugin.settings;
    const lang = s.language || "fa";
    const pop = document.createElement("div");
    pop.className = "sop-popover sop-quick-settings sop-overlay-theme";
    pop.setAttribute("dir", lang === "en" ? "ltr" : "rtl");
    applyOverlayTheme(pop, this.plugin);

    const head = document.createElement("div");
    head.className = "sop-pop-header";
    head.innerHTML = `<span>${t(lang, "qsTitle")}</span>`;

    const headRight = document.createElement("div");
    headRight.className = "sop-pop-head-actions";

    const manageBtn = document.createElement("button");
    manageBtn.className = "sop-qs-pill";
    manageBtn.textContent = `➕ ${t(lang, "qsManageBtn")}`;
    manageBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.manageMode = !this.manageMode;
      manageBtn.classList.toggle("is-active", this.manageMode);
      renderBody();
    });

    const closeBtn = document.createElement("button");
    closeBtn.className = "sop-floating-close";
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", () => this.close());

    headRight.appendChild(manageBtn);
    headRight.appendChild(closeBtn);
    head.appendChild(headRight);
    pop.appendChild(head);
    makeFloatingDraggable(pop, head);

    const body = document.createElement("div");
    body.className = "sop-qs-body";
    pop.appendChild(body);

    const renderSelect = (label, options, value, onChange) => {
      const grp = document.createElement("div");
      grp.className = "sop-qs-group";
      const lbl = document.createElement("label");
      lbl.textContent = label;
      const sel = document.createElement("select");
      sel.className = "sop-qs-select";
      for (const optDef of options) {
        const opt = document.createElement("option");
        opt.value = optDef.value;
        opt.textContent = optDef.text;
        if (optDef.value === value) opt.selected = true;
        sel.appendChild(opt);
      }
      sel.addEventListener("change", () => onChange(sel.value));
      grp.appendChild(lbl);
      grp.appendChild(sel);
      return grp;
    };

    const renderItemControl = (itemId) => {
      if (itemId.startsWith("widget:") && viewInstance) {
        const wId = itemId.slice(7);
        const wEl = viewInstance._createWidgetEl(wId);
        if (!wEl) return null;
        const row = document.createElement("div");
        row.className = "sop-qs-panel-widget-item";
        const cat = QUICK_SETTINGS_CATALOG.find(c => c.id === itemId);
        const lbl = document.createElement("span");
        lbl.className = "sop-qs-pw-label";
        lbl.textContent = cat ? (lang === "en" ? cat.en : lang === "ar" ? cat.ar : cat.fa) : wId;
        row.appendChild(lbl);
        row.appendChild(wEl);
        return row;
      }

      if (itemId === "theme") {
        return renderSelect(
          t(lang, "qsTheme"),
          Object.values(THEMES).map(th => ({
            value: th.id,
            text: `${lang === "en" ? th.nameEn : lang === "ar" ? th.nameAr : th.name} — ${th.fontName}`
          })),
          s.theme,
          async (val) => {
            s.theme = val;
            applyOverlayTheme(pop, this.plugin);
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
          }
        );
      }

      if (itemId === "fontPreset") {
        const wrap = document.createElement("div");
        wrap.className = "sop-qs-group";
        wrap.appendChild(renderSelect(
          t(lang, "qsFontPreset"),
          FONT_PRESETS.map(fp => ({ value: fp.id, text: fp.label })),
          s.fontPreset || "theme",
          async (val) => {
            s.fontPreset = val;
            applyOverlayTheme(pop, this.plugin);
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
            renderBody();
          }
        ));
        if (s.fontPreset === "custom") {
          const inp = document.createElement("input");
          inp.type = "text";
          inp.className = "sop-qs-select";
          inp.placeholder = "'Vazirmatn VF', Tahoma, sans-serif";
          inp.value = s.customFontFamily || "";
          inp.addEventListener("input", async () => {
            s.customFontFamily = inp.value;
            applyOverlayTheme(pop, this.plugin);
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
          });
          wrap.appendChild(inp);
        }
        return wrap;
      }

      if (itemId === "headingMarkerStyle") {
        return renderSelect(
          t(lang, "qsMarkerStyle"),
          HEADING_MARKER_STYLES.map(st => ({
            value: st.id,
            text: lang === "en" ? st.en : lang === "ar" ? st.ar : st.fa
          })),
          s.headingMarkerStyle,
          async (val) => {
            s.headingMarkerStyle = HEADING_MARKER_STYLES.some(st => st.id === val) ? val : "classic";
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
          }
        );
      }

      if (itemId === "markerNumberScale") {
        const grp = document.createElement("div");
        grp.className = "sop-qs-group";
        const lbl = document.createElement("label");
        lbl.textContent = t(lang, "qsMarkerNumSize");
        grp.appendChild(lbl);

        const ctrl = document.createElement("div");
        ctrl.className = "sop-num-scale-ctrl";
        ctrl.title = lang === "en"
          ? "Scroll wheel or click +/- to resize; click % to reset"
          : "با اسکرول موس روی این بخش یا دکمه‌های +/- اندازه را تغییر دهید؛ برای بازنشانی روی درصد کلیک کنید";

        const minusBtn = document.createElement("button");
        minusBtn.type = "button";
        minusBtn.className = "sop-num-scale-btn";
        minusBtn.textContent = "−";

        const slider = document.createElement("input");
        slider.type = "range";
        slider.min = "0.5";
        slider.max = "2.0";
        slider.step = "0.05";
        slider.value = String(Number(s.markerNumberScale) || 1);

        const plusBtn = document.createElement("button");
        plusBtn.type = "button";
        plusBtn.className = "sop-num-scale-btn";
        plusBtn.textContent = "+";

        const valSpan = document.createElement("span");
        valSpan.className = "sop-num-scale-val";
        const updateValDisplay = (val) => {
          valSpan.textContent = `${Math.round(val * 100)}%`;
          slider.value = String(val);
        };
        updateValDisplay(Number(s.markerNumberScale) || 1);

        const applyScale = async (nextVal) => {
          const clamped = Math.max(0.5, Math.min(2.0, Number(nextVal.toFixed(2))));
          s.markerNumberScale = clamped;
          updateValDisplay(clamped);
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        };

        minusBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          applyScale((Number(s.markerNumberScale) || 1) - 0.05);
        });
        plusBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          applyScale((Number(s.markerNumberScale) || 1) + 0.05);
        });
        slider.addEventListener("input", () => {
          applyScale(parseFloat(slider.value));
        });
        valSpan.addEventListener("click", (e) => {
          e.stopPropagation();
          applyScale(1.0);
        });
        ctrl.addEventListener("wheel", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const delta = e.deltaY < 0 ? 0.05 : -0.05;
          applyScale((Number(s.markerNumberScale) || 1) + delta);
        }, { passive: false });

        ctrl.appendChild(minusBtn);
        ctrl.appendChild(slider);
        ctrl.appendChild(plusBtn);
        ctrl.appendChild(valSpan);
        grp.appendChild(ctrl);
        return grp;
      }

      if (itemId === "markerNumberLang") {
        return renderSelect(
          t(lang, "qsMarkerNumLang"),
          [
            { value: "auto", text: lang === "en" ? "Auto (Follow UI)" : "خودکار (هماهنگ با زبان پنل)" },
            { value: "fa", text: "فارسی (۱، ۲، ۳...)" },
            { value: "en", text: "English (1, 2, 3...)" },
            { value: "ar", text: "العربية (١، ٢، ٣...)" }
          ],
          s.markerNumberLang || "auto",
          async (val) => {
            s.markerNumberLang = val;
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
          }
        );
      }

      if (itemId === "appearancePreset") {
        const opts = [
          { value: "classic", text: lang === "en" ? "Current Plugin Style" : lang === "ar" ? "النمط الحالي للإضافة" : "قالب فعلی پلاگین" },
          ...APPEARANCE_PRESETS.map(p => ({ value: p.id, text: lang === "en" ? p.en : lang === "ar" ? p.ar : p.fa }))
        ];
        return renderSelect(
          t(lang, "qsAppearancePreset"),
          opts,
          s.appearancePreset || "classic",
          async (val) => {
            s.appearancePreset = APPEARANCE_PRESETS.some(p => p.id === val) ? val : "classic";
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
          }
        );
      }

      if (itemId === "fontSize") {
        const fsGroup = document.createElement("div");
        fsGroup.className = "sop-qs-group";
        const fsTop = document.createElement("div");
        fsTop.className = "sop-qs-row-between";
        fsTop.innerHTML = `<span>${t(lang, "qsFontSize")}</span>`;
        const fsModeBtn = document.createElement("button");
        fsModeBtn.className = "sop-qs-pill";
        fsModeBtn.textContent = s.fontSizeMode === "progressive" ? t(lang, "qsProgressive") : t(lang, "qsUniform");
        fsTop.appendChild(fsModeBtn);
        fsGroup.appendChild(fsTop);

        const fsSliders = document.createElement("div");
        fsSliders.className = "sop-qs-sliders";
        const renderFsSliders = () => {
          fsSliders.innerHTML = "";
          if (s.fontSizeMode === "uniform") {
            fsSliders.appendChild(this._makeSlider("px", s.fontSizeUniform, 10, 22, 0.5, "px", async (v) => {
              s.fontSizeUniform = v;
              await this.plugin.saveSettings();
              this.plugin.refreshAllViews(true);
            }));
          } else {
            fsSliders.appendChild(this._makeSlider("H1", s.fontSizeMax, 11, 24, 0.5, "px", async (v) => {
              s.fontSizeMax = v;
              if (s.fontSizeMin > v) s.fontSizeMin = v;
              await this.plugin.saveSettings();
              this.plugin.refreshAllViews(true);
            }));
            fsSliders.appendChild(this._makeSlider("H6", s.fontSizeMin, 9, 20, 0.5, "px", async (v) => {
              s.fontSizeMin = v;
              if (s.fontSizeMax < v) s.fontSizeMax = v;
              await this.plugin.saveSettings();
              this.plugin.refreshAllViews(true);
            }));
          }
        };
        fsModeBtn.addEventListener("click", async () => {
          s.fontSizeMode = s.fontSizeMode === "progressive" ? "uniform" : "progressive";
          fsModeBtn.textContent = s.fontSizeMode === "progressive" ? t(lang, "qsProgressive") : t(lang, "qsUniform");
          renderFsSliders();
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        });
        renderFsSliders();
        fsGroup.appendChild(fsSliders);
        return fsGroup;
      }

      if (itemId === "fontWeight") {
        const fwGroup = document.createElement("div");
        fwGroup.className = "sop-qs-group";
        const fwTop = document.createElement("div");
        fwTop.className = "sop-qs-row-between";
        fwTop.innerHTML = `<span>${t(lang, "qsFontWeight")}</span>`;
        const fwModeBtn = document.createElement("button");
        fwModeBtn.className = "sop-qs-pill";
        fwModeBtn.textContent = s.fontWeightMode === "progressive" ? t(lang, "qsProgressive") : t(lang, "qsUniform");
        fwTop.appendChild(fwModeBtn);
        fwGroup.appendChild(fwTop);

        const fwSliders = document.createElement("div");
        fwSliders.className = "sop-qs-sliders";
        const renderFwSliders = () => {
          fwSliders.innerHTML = "";
          if (s.fontWeightMode === "uniform") {
            fwSliders.appendChild(this._makeSlider("W", s.fontWeightUniform, 100, 900, 10, "", async (v) => {
              s.fontWeightUniform = v;
              await this.plugin.saveSettings();
              this.plugin.refreshAllViews(true);
            }));
          } else {
            fwSliders.appendChild(this._makeSlider("H1", s.fontWeightMax, 100, 900, 10, "", async (v) => {
              s.fontWeightMax = v;
              if (s.fontWeightMin > v) s.fontWeightMin = v;
              await this.plugin.saveSettings();
              this.plugin.refreshAllViews(true);
            }));
            fwSliders.appendChild(this._makeSlider("H6", s.fontWeightMin, 100, 900, 10, "", async (v) => {
              s.fontWeightMin = v;
              if (s.fontWeightMax < v) s.fontWeightMax = v;
              await this.plugin.saveSettings();
              this.plugin.refreshAllViews(true);
            }));
          }
        };
        fwModeBtn.addEventListener("click", async () => {
          s.fontWeightMode = s.fontWeightMode === "progressive" ? "uniform" : "progressive";
          fwModeBtn.textContent = s.fontWeightMode === "progressive" ? t(lang, "qsProgressive") : t(lang, "qsUniform");
          renderFwSliders();
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        });
        renderFwSliders();
        fwGroup.appendChild(fwSliders);
        return fwGroup;
      }

      if (itemId === "indentMode") {
        return renderSelect(
          lang === "en" ? "Indentation Mode:" : "حالت تورفتگی:",
          [
            { value: "compressed", text: lang === "en" ? "Smart Compressed" : "فشرده هوشمند" },
            { value: "depth", text: lang === "en" ? "Tree Depth" : "عمق واقعی درخت" },
            { value: "level", text: lang === "en" ? "Normal (H1–H6)" : "عادی (H1 تا H6)" }
          ],
          s.indentMode,
          async (val) => {
            s.indentMode = val;
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
          }
        );
      }

      if (itemId === "markerType") {
        return renderSelect(
          lang === "en" ? "Marker Type:" : "نوع نشانگر:",
          [
            { value: "number", text: lang === "en" ? "Number (1–6)" : "عدد سطح (1–6)" },
            { value: "bullet", text: "• Bullet" },
            { value: "arrow", text: "› Arrow" },
            { value: "none", text: lang === "en" ? "None" : "بدون نشانگر" }
          ],
          s.markerType,
          async (val) => {
            s.markerType = val;
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
          }
        );
      }

      if (itemId === "activeHeadingStyle") {
        return renderSelect(
          lang === "en" ? "Active Heading Style:" : "سبک هیدینگ فعال:",
          [
            { value: "accent-bar", text: lang === "en" ? "Accent Bar + Soft Bg" : "نوار کناری + پس‌زمینه" },
            { value: "soft-bg", text: lang === "en" ? "Soft Background" : "پس‌زمینه ملایم" },
            { value: "outline", text: lang === "en" ? "Outline" : "کادر دور سطر" },
            { value: "bold-only", text: lang === "en" ? "Bold & Color" : "فقط رنگ و ضخامت" }
          ],
          s.activeHeadingStyle,
          async (val) => {
            s.activeHeadingStyle = val;
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
          }
        );
      }

      const renderInlineLevelColorPickers = (colorsObj, onResetDone) => {
        const grid = document.createElement("div");
        grid.className = "sop-qs-inline-colors";
        for (let lvl = 1; lvl <= 6; lvl++) {
          const item = document.createElement("label");
          item.className = "sop-lvl-color-item";
          const lbl = document.createElement("span");
          lbl.textContent = `H${lvl}`;
          const inp = document.createElement("input");
          inp.type = "color";
          inp.value = colorsObj[lvl] || DEFAULT_LEVEL_COLORS[lvl];
          const applyColor = debounce(async (val) => {
            colorsObj[lvl] = val;
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(false);
          }, 50);
          inp.addEventListener("input", () => applyColor(inp.value));
          inp.addEventListener("change", async () => {
            applyColor.cancel();
            colorsObj[lvl] = inp.value;
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(false);
          });
          item.appendChild(lbl);
          item.appendChild(inp);
          grid.appendChild(item);
        }
        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.className = "sop-qs-pill";
        resetBtn.textContent = lang === "en" ? "Reset" : lang === "ar" ? "إعادة" : "ریست";
        resetBtn.addEventListener("click", async (e) => {
          e.stopPropagation();
          for (let lvl = 1; lvl <= 6; lvl++) colorsObj[lvl] = DEFAULT_LEVEL_COLORS[lvl];
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(false);
          if (onResetDone) onResetDone();
        });
        grid.appendChild(resetBtn);
        return grid;
      };

      if (itemId === "useCustomLevelColors") {
        const wrap = document.createElement("div");
        wrap.className = "sop-qs-group";
        wrap.appendChild(this._makeToggle(
          lang === "en" ? "Custom Level Colors (H1–H6)" : lang === "ar" ? "ألوان مخصصة للمستويات H1–H6" : "رنگ اختصاصی سطوح H1–H6",
          s.useCustomLevelColors,
          async (val) => {
            s.useCustomLevelColors = val;
            if (!s.levelColors) s.levelColors = {};
            if (val) {
              for (let lvl = 1; lvl <= 6; lvl++) {
                if (!s.levelColors[lvl]) s.levelColors[lvl] = DEFAULT_LEVEL_COLORS[lvl];
              }
            }
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
            renderBody();
          }
        ));
        if (s.useCustomLevelColors) {
          if (!s.levelColors) s.levelColors = {};
          wrap.appendChild(renderInlineLevelColorPickers(s.levelColors, () => renderBody()));
        }
        return wrap;
      }

      if (itemId === "activeBranchGuideColor") {
        const row = document.createElement("div");
        row.className = "sop-qs-branch-color-row";
        const lbl = document.createElement("span");
        lbl.textContent = lang === "en" ? "Branch Guide Color:" : lang === "ar" ? "لون خط الفرع:" : "رنگ خط شاخه فعال:";
        const controls = document.createElement("div");
        controls.className = "sop-qs-branch-color-controls";
        const inp = document.createElement("input");
        inp.type = "color";
        inp.value = s.activeBranchGuideColor || "#d97706";
        inp.addEventListener("input", async () => {
          s.activeBranchGuideColor = inp.value;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        });
        const rst = document.createElement("button");
        rst.type = "button";
        rst.className = "sop-qs-pill";
        rst.textContent = lang === "en" ? "Default" : lang === "ar" ? "افتراضي" : "پیش‌فرض";
        rst.addEventListener("click", async (e) => {
          e.stopPropagation();
          s.activeBranchGuideColor = "";
          inp.value = "#d97706";
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        });
        controls.appendChild(inp);
        controls.appendChild(rst);
        row.appendChild(lbl);
        row.appendChild(controls);
        return row;
      }

      if (itemId === "activeBranchGuideWidth") {
        const grp = document.createElement("div");
        grp.className = "sop-qs-group";
        const lbl = document.createElement("label");
        lbl.textContent = lang === "en" ? "Branch Guide Thickness:" : lang === "ar" ? "سمك خط الفرع:" : "ضخامت خط شاخه فعال:";
        grp.appendChild(lbl);
        grp.appendChild(this._makeSlider(
          "px",
          Number(s.activeBranchGuideWidth) || 2,
          0.5,
          8,
          0.5,
          "px",
          async (v) => {
            s.activeBranchGuideWidth = v;
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
          }
        ));
        return grp;
      }

      if (itemId === "useCustomMarkerColors") {
        const wrap = document.createElement("div");
        wrap.className = "sop-qs-group";
        wrap.appendChild(this._makeToggle(
          lang === "en" ? "Custom Marker Colors (separate from text)" : lang === "ar" ? "ألوان مخصصة للمؤشرات (منفصلة عن النص)" : "رنگ اختصاصی نشانگر سطح (جدا از متن)",
          s.useCustomMarkerColors,
          async (val) => {
            s.useCustomMarkerColors = val;
            if (!s.markerLevelColors) s.markerLevelColors = {};
            if (val) {
              for (let lvl = 1; lvl <= 6; lvl++) {
                if (!s.markerLevelColors[lvl]) s.markerLevelColors[lvl] = DEFAULT_LEVEL_COLORS[lvl];
              }
            }
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
            renderBody();
          }
        ));
        if (s.useCustomMarkerColors) {
          if (!s.markerLevelColors) s.markerLevelColors = {};
          wrap.appendChild(renderInlineLevelColorPickers(s.markerLevelColors, () => renderBody()));
        }
        return wrap;
      }

      const toggleMap = {
        textWrap: { label: t(lang, "qsWrap"), key: "textWrap", full: true },
        showBreadcrumb: { label: t(lang, "qsBreadcrumb"), key: "showBreadcrumb", full: true },
        showDividers: { label: lang === "en" ? "Indented Row Dividers" : "خط جداکننده بین سطور", key: "showDividers", full: true },
        showIndentGuides: { label: lang === "en" ? "Indent Guides" : "خطوط راهنمای فرزندان", key: "showIndentGuides", full: true },
        highlightActiveBranchGuide: { label: lang === "en" ? "Stepped Active Branch Path" : "خط مسیر پله‌ای شاخه فعال", key: "highlightActiveBranchGuide", full: true },
        progressBarEnabled: { label: lang === "en" ? "Reading Progress Bar" : "نوار پیمایش مطالعه", key: "progressBarEnabled", full: true },
        autoScroll: { label: lang === "en" ? "Auto-Scroll to Active" : "اسکرول خودکار به هیدینگ فعال", key: "autoScroll", full: false },
        positionMemoryEnabled: { label: lang === "en" ? "Reading Position Memory" : "حافظه سطر فعال (هیستوری)", key: "positionMemoryEnabled", full: false },
        normalizePersian: { label: lang === "en" ? "Normalize Persian/Arabic" : "نرمال‌سازی حروف فارسی/عربی", key: "normalizePersian", full: true }
      };

      if (toggleMap[itemId]) {
        const cfg = toggleMap[itemId];
        return this._makeToggle(cfg.label, s[cfg.key], async (val) => {
          s[cfg.key] = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(cfg.full);
        });
      }

      return null;
    };

    const renderBody = () => {
      body.empty();

      if (this.manageMode) {
        const picker = document.createElement("div");
        picker.className = "sop-qs-picker";
        const pTitle = document.createElement("div");
        pTitle.className = "sop-qs-custom-title";
        pTitle.textContent = t(lang, "qsManageTitle");
        picker.appendChild(pTitle);

        const activeSet = new Set(Array.isArray(s.quickSettingsItems) ? s.quickSettingsItems : DEFAULT_SETTINGS.quickSettingsItems);
        const layout = Array.isArray(s.toolbarLayout) ? s.toolbarLayout : DEFAULT_TOOLBAR_LAYOUT;

        const pickerGroups = [
          {
            title: lang === "en" ? "🎨 Theme, Style & Font" : lang === "ar" ? "🎨 السمة والنمط والخط" : "🎨 پوسته، قالب و فونت",
            ids: ["theme", "appearancePreset", "fontPreset", "fontSize", "fontWeight", "useCustomLevelColors"]
          },
          {
            title: lang === "en" ? "🔢 Heading Markers" : lang === "ar" ? "🔢 مؤشر العناوين" : "🔢 نشانگر هیدینگ‌ها",
            ids: ["headingMarkerStyle", "markerNumberLang", "markerNumberScale", "markerType", "useCustomMarkerColors"]
          },
          {
            title: lang === "en" ? "🌿 Active Branch Guide & Structure" : lang === "ar" ? "🌿 خط الفرع النشط والهيكل" : "🌿 خط شاخه فعال و ساختار",
            ids: ["highlightActiveBranchGuide", "activeBranchGuideColor", "activeBranchGuideWidth", "indentMode", "showDividers", "showIndentGuides", "activeHeadingStyle"]
          },
          {
            title: lang === "en" ? "⚙️ Display & Behavior" : lang === "ar" ? "⚙️ العرض والسلوك" : "⚙️ نمایش و عملکرد",
            ids: ["textWrap", "showBreadcrumb", "progressBarEnabled", "autoScroll", "positionMemoryEnabled", "normalizePersian"]
          }
        ];

        const makeCatLabel = (cat) => (lang === "en" ? cat.en : lang === "ar" ? cat.ar : cat.fa);
        const toggleQuickItem = async (catId, checked) => {
          const list = Array.isArray(s.quickSettingsItems) ? [...s.quickSettingsItems] : [...DEFAULT_SETTINGS.quickSettingsItems];
          if (checked) {
            if (!list.includes(catId)) list.push(catId);
          } else {
            const idx = list.indexOf(catId);
            if (idx !== -1) list.splice(idx, 1);
          }
          s.quickSettingsItems = list;
          await this.plugin.saveSettings();
        };

        for (const grp of pickerGroups) {
          const grpEl = document.createElement("div");
          grpEl.className = "sop-qs-picker-group";
          const gHead = document.createElement("div");
          gHead.className = "sop-qs-picker-group-title";
          gHead.textContent = grp.title;
          grpEl.appendChild(gHead);

          for (const id of grp.ids) {
            const cat = QUICK_SETTINGS_CATALOG.find(c => c.id === id);
            if (!cat) continue;
            const lbl = document.createElement("label");
            lbl.className = "sop-qs-toggle-row";
            const span = document.createElement("span");
            span.textContent = makeCatLabel(cat);
            const inp = document.createElement("input");
            inp.type = "checkbox";
            inp.checked = activeSet.has(cat.id);
            inp.addEventListener("change", () => toggleQuickItem(cat.id, inp.checked));
            lbl.appendChild(span);
            lbl.appendChild(inp);
            grpEl.appendChild(lbl);
          }
          picker.appendChild(grpEl);
        }

        // Dedicated group for right-panel toolbar widgets with direct Top / Bottom / Hidden buttons
        const panelGroup = document.createElement("div");
        panelGroup.className = "sop-qs-picker-group";
        const pgHead = document.createElement("div");
        pgHead.className = "sop-qs-picker-group-title";
        pgHead.textContent = lang === "en"
          ? "🧰 Panel Toolbar Buttons (Top / Bottom / Hide)"
          : lang === "ar"
            ? "🧰 أزرار اللوحة (أعلى / أسفل / إخفاء)"
            : "🧰 ابزارهای پنل راست (اضافه به بالا / پایین / مخفی)";
        panelGroup.appendChild(pgHead);

        const panelCats = QUICK_SETTINGS_CATALOG.filter(c => c.group === "panel");
        for (const cat of panelCats) {
          const widgetId = cat.id.slice(7);
          const layoutItem = layout.find(x => x.id === widgetId);
          const curZone = layoutItem ? layoutItem.zone : "hidden";

          const row = document.createElement("div");
          row.className = "sop-qs-panel-zone-row";

          const topLine = document.createElement("div");
          topLine.className = "sop-qs-panel-zone-top";
          const lbl = document.createElement("span");
          lbl.textContent = makeCatLabel(cat).replace(/^(دکمه پنل راست: |ابزار پنل راست: |Panel: |اللوحة: )/, "");
          const gearChk = document.createElement("input");
          gearChk.type = "checkbox";
          gearChk.checked = activeSet.has(cat.id);
          gearChk.title = lang === "en" ? "Show in Quick Settings" : lang === "ar" ? "عرض في الإعدادات الفورية" : "نمایش داخل تنظیمات فوری";
          gearChk.addEventListener("change", () => toggleQuickItem(cat.id, gearChk.checked));
          topLine.appendChild(lbl);
          topLine.appendChild(gearChk);
          row.appendChild(topLine);

          const btns = document.createElement("div");
          btns.className = "sop-qs-zone-btns";
          const zoneDefs = [
            { z: "top", fa: "بالا", en: "Top", ar: "أعلى" },
            { z: "bottom", fa: "پایین", en: "Bottom", ar: "أسفل" },
            { z: "hidden", fa: "مخفی", en: "Hide", ar: "إخفاء" }
          ];
          for (const zd of zoneDefs) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "sop-qs-zone-btn" + (curZone === zd.z ? " is-active" : "");
            btn.textContent = lang === "en" ? zd.en : lang === "ar" ? zd.ar : zd.fa;
            btn.disabled = (widgetId === "customizeToggle" && zd.z === "hidden");
            btn.addEventListener("click", async (e) => {
              e.stopPropagation();
              if (!Array.isArray(s.toolbarLayout)) s.toolbarLayout = DEFAULT_TOOLBAR_LAYOUT.map(x => ({ ...x }));
              let target = s.toolbarLayout.find(x => x.id === widgetId);
              if (!target) {
                target = { id: widgetId, zone: zd.z, parentId: null };
                s.toolbarLayout.push(target);
              } else {
                target.zone = zd.z;
                target.parentId = null;
              }
              await this.plugin.saveSettings();
              this.plugin.refreshAllViews(true);
              renderBody();
            });
            btns.appendChild(btn);
          }
          row.appendChild(btns);
          panelGroup.appendChild(row);
        }
        picker.appendChild(panelGroup);

        body.appendChild(picker);
        return;
      }

      const items = Array.isArray(s.quickSettingsItems) && s.quickSettingsItems.length > 0
        ? s.quickSettingsItems
        : DEFAULT_SETTINGS.quickSettingsItems;

      const createCollapsibleCard = (sectionId, headerText, extraCls, buildBody) => {
        const isOpen = this.expandedSections.has(sectionId);
        const card = document.createElement("div");
        card.className = `sop-qs-section-card ${extraCls || ""}` + (isOpen ? " is-open" : "");

        const header = document.createElement("div");
        header.className = "sop-qs-section-header";

        const toggleBadge = document.createElement("span");
        toggleBadge.className = "sop-qs-section-toggle";
        toggleBadge.textContent = isOpen ? "−" : "+";

        const titleSpan = document.createElement("span");
        titleSpan.className = "sop-qs-section-title";
        titleSpan.textContent = headerText;

        header.appendChild(toggleBadge);
        header.appendChild(titleSpan);

        const secBody = document.createElement("div");
        secBody.className = "sop-qs-section-body";
        secBody.style.display = isOpen ? "flex" : "none";
        buildBody(secBody);

        header.addEventListener("click", (e) => {
          e.stopPropagation();
          const nextOpen = !this.expandedSections.has(sectionId);
          if (nextOpen) this.expandedSections.add(sectionId);
          else this.expandedSections.delete(sectionId);
          card.classList.toggle("is-open", nextOpen);
          toggleBadge.textContent = nextOpen ? "−" : "+";
          secBody.style.display = nextOpen ? "flex" : "none";
        });

        card.appendChild(header);
        card.appendChild(secBody);
        return card;
      };

      const themeItemOrder = ["theme", "appearancePreset", "fontPreset"];
      const themeSet = new Set(themeItemOrder);
      const enabledThemeItems = themeItemOrder.filter(id => items.includes(id));
      if (enabledThemeItems.length > 0) {
        body.appendChild(createCollapsibleCard("theme", `🎨 ${t(lang, "qsThemeSection")}`, "sop-qs-theme-section", (secBody) => {
          for (const tId of enabledThemeItems) {
            const tCtrl = renderItemControl(tId);
            if (tCtrl) secBody.appendChild(tCtrl);
          }
        }));
      }

      const layout = Array.isArray(s.toolbarLayout) ? s.toolbarLayout : DEFAULT_TOOLBAR_LAYOUT;
      const gearItems = layout.filter(x => x.zone === "gear" && !x.parentId);
      if (gearItems.length > 0 && viewInstance) {
        body.appendChild(createCollapsibleCard("gear", `⚙️ ${t(lang, "qsCustomWidgetsTitle")}`, "sop-qs-gear-section", (secBody) => {
          const gearBox = document.createElement("div");
          gearBox.className = "sop-qs-custom-widgets";
          gearBox.style.marginBottom = "0";
          for (const item of gearItems) {
            const widgetEl = viewInstance._renderNormalItemTree(item, layout);
            if (widgetEl) gearBox.appendChild(widgetEl);
          }
          secBody.appendChild(gearBox);
        }));
      }

      const markerItemOrder = ["headingMarkerStyle", "markerNumberLang", "markerNumberScale", "markerType", "useCustomMarkerColors"];
      const markerSet = new Set(markerItemOrder);
      const enabledMarkerItems = markerItemOrder.filter(id => items.includes(id));
      let markerSectionRendered = false;

      const typoItemOrder = ["fontSize", "fontWeight"];
      const typoSet = new Set(typoItemOrder);
      const enabledTypoItems = typoItemOrder.filter(id => items.includes(id));
      let typoSectionRendered = false;

      const branchItemOrder = ["highlightActiveBranchGuide", "activeBranchGuideColor", "activeBranchGuideWidth"];
      const branchSet = new Set(branchItemOrder);
      const enabledBranchItems = branchItemOrder.filter(id => items.includes(id));
      let branchSectionRendered = false;

      const toggleItemOrder = [
        "textWrap",
        "showBreadcrumb",
        "showDividers",
        "showIndentGuides",
        "progressBarEnabled",
        "autoScroll",
        "positionMemoryEnabled",
        "normalizePersian",
        "useCustomLevelColors"
      ];
      const toggleSet = new Set(toggleItemOrder);
      const enabledToggleItems = items.filter(id => toggleSet.has(id));
      let toggleSectionRendered = false;

      for (const itemId of items) {
        if (themeSet.has(itemId)) continue;
        if (typoSet.has(itemId)) {
          if (!typoSectionRendered && enabledTypoItems.length > 0) {
            typoSectionRendered = true;
            body.appendChild(createCollapsibleCard(
              "typo",
              lang === "en" ? "🔤 Font Size & Weight (VF)" : lang === "ar" ? "🔤 حجم وسمك الخط (VF)" : "🔤 اندازه و ضخامت فونت (VF)",
              "sop-qs-typo-section",
              (secBody) => {
                for (const tpId of enabledTypoItems) {
                  const tpCtrl = renderItemControl(tpId);
                  if (tpCtrl) secBody.appendChild(tpCtrl);
                }
              }
            ));
          }
          continue;
        }
        if (markerSet.has(itemId)) {
          if (!markerSectionRendered && enabledMarkerItems.length > 0) {
            markerSectionRendered = true;
            body.appendChild(createCollapsibleCard("marker", `🔢 ${t(lang, "qsMarkerSection")}`, "sop-qs-marker-section", (secBody) => {
              for (const mId of enabledMarkerItems) {
                const mCtrl = renderItemControl(mId);
                if (mCtrl) secBody.appendChild(mCtrl);
              }
            }));
          }
          continue;
        }
        if (branchSet.has(itemId)) {
          if (!branchSectionRendered && enabledBranchItems.length > 0) {
            branchSectionRendered = true;
            body.appendChild(createCollapsibleCard(
              "branchGuide",
              lang === "en" ? "🌿 Active Branch Guide Line" : lang === "ar" ? "🌿 خط الفرع النشط" : "🌿 خط راهنمای شاخه فعال",
              "sop-qs-branch-section",
              (secBody) => {
                for (const bId of enabledBranchItems) {
                  const bCtrl = renderItemControl(bId);
                  if (bCtrl) secBody.appendChild(bCtrl);
                }
              }
            ));
          }
          continue;
        }
        if (toggleSet.has(itemId)) {
          if (!toggleSectionRendered && enabledToggleItems.length > 0) {
            toggleSectionRendered = true;
            body.appendChild(createCollapsibleCard("toggles", `☑️ ${t(lang, "qsTogglesSection")}`, "sop-qs-toggles-section", (secBody) => {
              for (const tgId of enabledToggleItems) {
                const tgCtrl = renderItemControl(tgId);
                if (tgCtrl) secBody.appendChild(tgCtrl);
              }
            }));
          }
          continue;
        }
        const ctrl = renderItemControl(itemId);
        if (ctrl) body.appendChild(ctrl);
      }

      const actions = document.createElement("div");
      actions.className = "sop-qs-actions";

      const customBtn = document.createElement("button");
      customBtn.className = "sop-btn-primary";
      customBtn.textContent = t(lang, "qsLiveCustomize");
      customBtn.addEventListener("click", () => {
        this.close();
        if (viewInstance) viewInstance.toggleCustomizeMode(true);
      });

      const fullBtn = document.createElement("button");
      fullBtn.className = "sop-btn-subtle";
      fullBtn.textContent = t(lang, "qsFullSettings");
      fullBtn.addEventListener("click", () => {
        this.close();
        if (this.plugin.app.setting) {
          this.plugin.app.setting.open();
          this.plugin.app.setting.openTabById(this.plugin.manifest.id);
        }
      });

      actions.appendChild(customBtn);
      actions.appendChild(fullBtn);
      body.appendChild(actions);
    };

    renderBody();
    document.body.appendChild(pop);
    this.el = pop;

    const rect = anchorEl.getBoundingClientRect();
    const pRect = pop.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.innerWidth - pRect.width - 8, rect.left - pRect.width + rect.width));
    const top = Math.max(8, Math.min(window.innerHeight - pRect.height - 8, rect.bottom + 6));
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;

    this.outsideHandler = (ev) => {
      if (this.el && !this.el.contains(ev.target) && !anchorEl.contains(ev.target)) {
        this.close();
      }
    };
    window.setTimeout(() => document.addEventListener("mousedown", this.outsideHandler, true), 10);
  }

  _makeSlider(label, value, min, max, step, unit, onChange) {
    const row = document.createElement("div");
    row.className = "sop-qs-slider-row";
    const lbl = document.createElement("span");
    lbl.textContent = label;
    const valSpan = document.createElement("span");
    valSpan.className = "sop-qs-val";
    valSpan.textContent = `${value}${unit}`;
    const inp = document.createElement("input");
    inp.type = "range";
    inp.min = String(min);
    inp.max = String(max);
    inp.step = String(step);
    inp.value = String(value);
    inp.addEventListener("input", () => {
      const num = parseFloat(inp.value);
      valSpan.textContent = `${num}${unit}`;
      onChange(num);
    });
    row.appendChild(lbl);
    row.appendChild(inp);
    row.appendChild(valSpan);
    return row;
  }

  _makeToggle(label, checked, onChange) {
    const row = document.createElement("label");
    row.className = "sop-qs-toggle-row";
    const span = document.createElement("span");
    span.textContent = label;
    const inp = document.createElement("input");
    inp.type = "checkbox";
    inp.checked = Boolean(checked);
    inp.addEventListener("change", () => onChange(inp.checked));
    row.appendChild(span);
    row.appendChild(inp);
    return row;
  }
}

class LayoutExportImportModal extends Modal {
  constructor(app, plugin, mode = "export") {
    super(app);
    this.plugin = plugin;
    this.mode = mode;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("sop-modal");
    const lang = this.plugin.settings.language || "fa";
    contentEl.setAttribute("dir", lang === "en" ? "ltr" : "rtl");

    const title = this.mode === "export"
      ? (lang === "en" ? "Export Panel Layout" : lang === "ar" ? "تصدير تخطيط اللوحة" : "خروجی چیدمان پنل")
      : (lang === "en" ? "Import Panel Layout" : lang === "ar" ? "استيراد تخطيط اللوحة" : "وارد کردن چیدمان پنل");
    contentEl.createEl("h2", { text: title });

    const payload = JSON.stringify({
      plugin: PLUGIN_ID,
      version: PLUGIN_VERSION,
      toolbarLayout: this.plugin.settings.toolbarLayout
    }, null, 2);

    const ta = contentEl.createEl("textarea", { cls: "sop-export-textarea" });
    ta.rows = 10;
    ta.value = this.mode === "export" ? payload : "";
    if (this.mode === "import") {
      ta.placeholder = lang === "en"
        ? "Paste exported layout JSON here..."
        : "متن JSON خروجی گرفته شده را اینجا جای‌گذاری کنید...";
    }

    const footer = contentEl.createDiv({ cls: "sop-modal-footer" });

    if (this.mode === "export") {
      const copyBtn = footer.createEl("button", {
        cls: "sop-btn-primary",
        text: lang === "en" ? "Copy JSON" : lang === "ar" ? "نسخ JSON" : "کپی در کلیپ‌بورد"
      });
      copyBtn.addEventListener("click", async () => {
        await navigator.clipboard.writeText(ta.value);
        new Notice(lang === "en" ? "Layout JSON copied." : "چیدمان با موفقیت کپی شد.");
      });

      const dlBtn = footer.createEl("button", {
        cls: "sop-btn-subtle",
        text: lang === "en" ? "Download .json" : lang === "ar" ? "تحميل .json" : "دانلود فایل .json"
      });
      dlBtn.addEventListener("click", () => {
        const blob = new Blob([ta.value], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "super-outline-plus-layout.json";
        a.click();
        URL.revokeObjectURL(url);
      });
    } else {
      const applyBtn = footer.createEl("button", {
        cls: "sop-btn-primary",
        text: lang === "en" ? "Apply Layout" : lang === "ar" ? "تطبيق التخطيط" : "اعمال چیدمان"
      });
      applyBtn.addEventListener("click", async () => {
        try {
          const parsed = JSON.parse(ta.value);
          const layout = Array.isArray(parsed) ? parsed : parsed.toolbarLayout;
          if (!Array.isArray(layout) || layout.length === 0) throw new Error("Invalid layout");
          const validZones = new Set(["top", "search", "drawer", "gear", "bottom", "hidden"]);
          const cleaned = layout
            .filter(x => x && typeof x.id === "string" && validZones.has(x.zone))
            .map(x => ({
              id: x.id,
              zone: x.zone,
              parentId: x.parentId || null,
              type: x.type || undefined,
              label: x.label || undefined,
              collapsed: typeof x.collapsed === "boolean" ? x.collapsed : undefined
            }));
          if (cleaned.length === 0) throw new Error("Empty layout");
          this.plugin.settings.toolbarLayout = cleaned;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
          this.close();
          new Notice(lang === "en" ? "Layout imported!" : "چیدمان جدید با موفقیت اعمال شد.");
        } catch (err) {
          new Notice(lang === "en" ? "Invalid JSON layout." : "فرمت JSON نامعتبر است.");
        }
      });
    }

    const closeBtn = footer.createEl("button", {
      cls: "sop-btn-subtle",
      text: lang === "en" ? "Close" : lang === "ar" ? "إغلاق" : "بستن"
    });
    closeBtn.addEventListener("click", () => this.close());
  }

  onClose() {
    this.contentEl.empty();
  }
}

class GuideModal extends Modal {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("sop-modal sop-guide-modal");
    const lang = (this.plugin && this.plugin.settings.language) || "fa";
    const isEn = lang === "en";
    const isAr = lang === "ar";
    const L = (fa, en, ar) => (isEn ? en : isAr ? ar : fa);
    contentEl.setAttribute("dir", isEn ? "ltr" : "rtl");

    contentEl.createEl("h2", {
      text: L(
        `🗂️ راهنمای کامل Super Outline Plus (v${PLUGIN_VERSION})`,
        `🗂️ Super Outline Plus Complete Guide (v${PLUGIN_VERSION})`,
        `🗂️ الدليل الشامل لـ Super Outline Plus (v${PLUGIN_VERSION})`
      )
    });

    const sections = [
      {
        title: L("۰. زبان، جهت خودکار و شخصی‌سازی پنل", "0. Language, Auto-Direction & Live Layout", "٠. اللغة والاتجاه وتخصيص اللوحة"),
        items: [
          L("رابط سه‌زبانه (فارسی، انگلیسی با LTR خودکار و عربی) به همراه تشخیص خودکار جهت یادداشت‌های انگلیسی.", "Trilingual UI (Persian, English auto-LTR, Arabic) with automatic LTR detection for English notes.", "واجهة ثلاثية اللغات مع كشف تلقائي لاتجاه الملاحظات الإنجليزية."),
          L("حالت چیدمان لغزان (🎛️): ابزارها را بین نوار بالا، کنار جستجو، ذیل فلش کنار جستجو (›)، ذیل کلید چرخ‌دنده (⚙️)، پایین پنل و ناحیه مخفی جابه‌جا کنید.", "Live Layout Mode (🎛️): drag widgets across Top, Search, Under Search Arrow (›), Under Gear (⚙️), Bottom, and Hidden zones.", "وضع التخصيص المباشر: اسحب الأدوات بين الشريط العلوي، البحث، أسفل السهم، أسفل الترس، والأسفل."),
          L("گروه‌های تو در تو (+ / −): با دکمه «گروه تو در تو +» در حالت چیدمان، مجموعه‌های جمع‌شونده بسازید و ابزارهای دیگر را داخل آن‌ها قرار دهید.", "Nested Collapsible Groups (+ / −): create groups in Live Layout mode and nest widgets inside them.", "مجموعات متداخلة قابلة للطي (+ / −): أنشئ مجموعات وضع الأدوات بداخلها.")
        ]
      },
      {
        title: L("۱. پوسته‌ها، رنگ‌ها و تایپوگرافی (VF)", "1. Themes, Colors & VF Typography", "١. السمات والألوان والخطوط المتغيرة"),
        items: [
          L("۱۰ پوسته خوانا با فونت‌های پیشنهادی، به‌علاوه امکان انتخاب رنگ پس‌زمینه دلخواه با حافظه رنگ و رنگ اختصاصی برای سطوح H1 تا H6.", "10 readable themes with curated fonts, custom background with color history, and per-level H1–H6 colors.", "١٠ سمات مقروءة، خلفية مخصصة مع سجل ألوان، وألوان مستقلة للمستويات."),
          L("پشتیبانی از فونت‌های متغیر (VF) با ضخامت پله‌ای (H1 تا H6) یا ثابت، و اندازه فونت پله‌ای/ثابت (یا Ctrl+Scroll روی لیست).", "Variable Font (VF) support with progressive (H1→H6) or uniform weight and size (also Ctrl+Wheel zoom).", "دعم الخطوط المتغيرة (VF) بسمك وحجم تدريجي أو ثابت."),
          L("نمایش چندخطی هوشمند (⩸): تیترهای طولانی در عرض پنل با تراز دوطرفه (Justify) به خط بعد می‌روند.", "Smart Multi-line Wrap (⩸): wraps long headings cleanly with justified alignment.", "الالتفاف الذكي متعدد الأسطر (⩸) مع محاذاة Justify.")
        ]
      },
      {
        title: L("۲. ساختار درختی، مسیر فعال و حافظه خط", "2. Tree Structure, Active Path & Position Memory", "٢. الهيكل الشجري، المسار النشط وذاكرة الموضع"),
        items: [
          L("نشانگر مربع سطح (1–6): در تیترهای والد، علامت کوچک + یا − کنار عدد داخل مربع با فاصله استاندارد نمایش داده می‌شود.", "Level Square Marker (1–6): parent headings show a clean inline + / − badge inside the box without overlapping.", "مؤشر رقم المستوى: يظهر + أو − داخل المربع بمسافة واضحة دون تداخل."),
          L("خط مسیر پلکانی شاخه فعال (سبک Directory Opus): مسیر کامل از ریشه تا تیتر فعال را با رنگ قابل تنظیم نشان می‌دهد.", "Stepped Active Branch Path (Directory Opus style): highlights the active path from root to current heading.", "خط مسار الفرع النشط المتدرج مع لون قابل للتخصيص."),
          L("حالت تمرکز (◎): فقط شاخه فعال باز می‌ماند؛ با خاموش کردن، همه شاخه‌ها باز می‌شوند.", "Focus Mode (◎): keeps only the active branch expanded; turning off expands all branches.", "وضع التركيز (◎): يبقي الفرع النشط فقط مفتوحاً."),
          L("حافظه خط مطالعه (↩️): کلیک برای بازگشت به آخرین خط؛ راست‌کلیک یا نگه داشتن برای تاریخچه خطوط و پین کردن.", "Position Memory (↩️): click to return to last line; right-click or long-press for line history & pins.", "ذاكرة الموضع (↩️): نقرة للعودة، ونقرة يمين للسجل.")
        ]
      },
      {
        title: L("۳. جستجو، درگ‌انددراپ و منوی شناور", "3. Search, Drag & Drop & Context Menu", "٣. البحث، السحب والإفلات والقائمة العائمة"),
        items: [
          L("جستجوی ترکیبی با هایلایت زرد: فاصله یا + برای AND و علامت | برای OR، همراه با نرمال‌سازی حروف فارسی/عربی و تاریخچه جستجو.", "Boolean search with yellow highlights: space/+ for AND, | for OR, Persian/Arabic normalization & history.", "بحث مركب مع تمييز أصفر وتوحيد الحروف."),
          L("درگ‌انددراپ (⠿): جابه‌جایی تیترها به‌همراه کل زیرمجموعه آن‌ها؛ پشتیبانی از انتخاب چندتایی با Ctrl+Click و Shift+Click.", "Drag & Drop (⠿): reorder headings with their subtrees; multi-select with Ctrl+Click and Shift+Click.", "سحب وإفلات لإعادة ترتيب العناوين مع فروعها."),
          L("منوی شناور راست‌کلیک (در پنل و ادیتور): ارتقا/کاهش سطح، انتخاب محتوا، کپی محتوا، کپی لینک آبسیدین و کپی درختواره.", "Floating Context Menu: promote/demote level, select/copy section, copy Obsidian link, and copy tree.", "قائمة عائمة لرفع/خفض المستوى ونسخ المحتوى والروابط.")
        ]
      },
      {
        title: L("۴. عملکرد و موبایل", "4. Performance & Mobile", "٤. الأداء والجوال"),
        items: [
          L("اسکرول مجازی (Virtual Scroll) برای فایل‌های حجیم، افکت‌های اختیاری (خاموش در پیش‌فرض) و پروفایل سبک اختصاصی موبایل.", "Virtual scrolling for huge notes, optional visual effects, and dedicated mobile lightweight profile.", "تمرير افتراضي للملفات الكبيرة وملف أداء خفيف للجوال.")
        ]
      }
    ];

    const grid = contentEl.createDiv({ cls: "sop-guide-grid" });
    for (const sec of sections) {
      const card = grid.createDiv({ cls: "sop-guide-card" });
      card.createEl("h4", { text: sec.title });
      const ul = card.createEl("ul");
      for (const it of sec.items) {
        ul.createEl("li", { text: it });
      }
    }

    const footer = contentEl.createDiv({ cls: "sop-modal-footer" });
    const tourBtn = footer.createEl("button", {
      cls: "sop-btn-subtle",
      text: L("🎓 شروع تور آموزش پلاگین", "🎓 Start Interactive Tour", "🎓 بدء الجولة التعليمية")
    });
    tourBtn.addEventListener("click", () => {
      this.close();
      if (this.plugin.app.setting) this.plugin.app.setting.close();
      this.plugin.startGuidedTour();
    });

    const btn = footer.createEl("button", {
      cls: "sop-btn-primary",
      text: L("متوجه شدم", "Got it", "فهمت")
    });
    btn.addEventListener("click", () => this.close());
  }

  onClose() {
    this.contentEl.empty();
  }
}

class PluginTour {
  constructor(app, plugin) {
    this.app = app;
    this.plugin = plugin;
    this.stepIndex = 0;
    this.cardEl = null;
    this.highlightedEl = null;
    this.keyHandler = null;
  }

  async start() {
    this.stop();
    await this.plugin.activateView();
    this.stepIndex = 0;
    this.keyHandler = (e) => {
      if (e.key === "Escape") this.stop();
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const lang = this.plugin.settings.language || "fa";
        const isRtl = lang !== "en";
        if ((isRtl && e.key === "ArrowLeft") || (!isRtl && e.key === "ArrowRight")) {
          this.next();
        } else {
          this.prev();
        }
      }
    };
    document.addEventListener("keydown", this.keyHandler, true);
    this._renderStep();
  }

  stop() {
    if (this.highlightedEl) {
      this.highlightedEl.classList.remove("sop-tour-highlight");
      this.highlightedEl = null;
    }
    if (this.cardEl) {
      this.cardEl.remove();
      this.cardEl = null;
    }
    if (this.keyHandler) {
      document.removeEventListener("keydown", this.keyHandler, true);
      this.keyHandler = null;
    }
  }

  _getSteps() {
    const lang = this.plugin.settings.language || "fa";
    const isEn = lang === "en";
    const isAr = lang === "ar";
    const L = (fa, en, ar) => (isEn ? en : isAr ? ar : fa);

    return [
      {
        selector: ".sop-root",
        title: L("خوش آمدید به تور Super Outline Plus", "Welcome to Super Outline Plus Tour", "مرحباً بك في جولة Super Outline Plus"),
        desc: L(
          "این پنل هوشمند، ساختار تیترهای یادداشت شما را به‌صورت درختی، سریع و کاملاً قابل شخصی‌سازی نمایش می‌دهد.",
          "This smart sidebar displays your note's headings as a fast, interactive, and customizable tree.",
          "تعرض هذه اللوحة الذكية عناوين ملاحظتك بشكل شجري سريع وقابل للتخصيص."
        )
      },
      {
        selector: ".sop-zone-top",
        title: L("نوار ابزار بالای پنل", "Top Toolbar", "شريط الأدوات العلوي"),
        desc: L(
          "دکمه‌های کلیدی مانند حالت تمرکز (◎)، رفرش و پرش (🔄)، بازگشت به خط مطالعه (↩️)، درگ‌انددراپ (⠿)، چندخطی (⩸) و انتخاب پوسته (🎨) اینجا قرار دارند.",
          "Quick actions like Focus Mode (◎), Locate (🔄), Reading History (↩️), Drag Handles (⠿), Smart Wrap (⩸), and Theme Picker (🎨) live here.",
          "توجد هنا الأزرار الرئيسية مثل التركيز، التحديث، سجل القراءة، السحب والالتفاف وتبديل السمة."
        )
      },
      {
        selector: ".sop-search-wrap",
        title: L("جستجوی هوشمند با هایلایت زرد", "Smart Search with Yellow Highlights", "البحث الذكي مع التمييز الأصفر"),
        desc: L(
          "با تایپ کلمات (فاصله/+ برای AND و | برای OR) تیترها را فیلتر کنید. تمام تطابق‌ها حتی با حروف فارسی/عربی به رنگ زرد هایلایت می‌شوند.",
          "Filter headings using space/+ for AND and | for OR. Matches are highlighted in yellow with Persian/Arabic normalization.",
          "صفّ العناوين مع تمييز النتائج باللون الأصفر وتوحيد الحروف."
        )
      },
      {
        selector: ".sop-zone-drawer",
        title: L("نوار ذیل فلش کنار جستجو (›)", "Drawer Under Search Arrow (›)", "الشريط أسفل سهم البحث (›)"),
        desc: L(
          "این نوار با فلش کنار جستجو باز و بسته می‌شود. علاوه بر فیلتر سطوح H1 تا H6، می‌توانید هر دکمه دیگری را هم در حالت چیدمان به این بخش منتقل کنید.",
          "Toggle this drawer with the arrow next to search. Besides H1–H6 filters, you can drag any widget here in Layout Mode.",
          "يُفتح ويُغلق بالسهم بجانب البحث، ويمكنك نقل أي أداة إليه في وضع التخصيص."
        )
      },
      {
        selector: ".sop-zone-top",
        subSelector: "[title*='چرخ‌دنده'], [title*='Gear'], [title*='الترس']",
        title: L("منوی چرخ‌دنده (⚙️) و ابزارهای زیرمجموعه", "Gear Menu (⚙️) & Nested Tools", "قائمة الترس (⚙️) والأدوات الفرعية"),
        desc: L(
          "با کلیک روی ⚙️ به تنظیمات سریع دسترسی دارید. همچنین در حالت چیدمان می‌توانید هر دکمه‌ای را «ذیل کلید چرخ‌دنده» بگذارید تا پنل خلوت‌تر شود!",
          "Click ⚙️ for Quick Settings. In Live Layout mode, you can also move widgets under the Gear menu to keep your panel clean!",
          "انقر ⚙️ للإعدادات السريعة أو انقل الأدوات أسفله في وضع التخصيص."
        )
      },
      {
        selector: ".sop-zone-top",
        subSelector: "[title*='لغزان'], [title*='Layout'], [title*='تخطيط']",
        title: L("چیدمان لغزان و گروه‌های تو در تو (🎛️)", "Live Layout & Nested Groups (🎛️)", "التخطيط المباشر والمجموعات المتداخلة"),
        desc: L(
          "با فعال کردن 🎛️ می‌توانید دکمه‌ها را بکشید، گروه تو در تو (+ / −) بسازید و دکمه‌ها را داخل آن جمع کنید یا از چیدمان خروجی بگیرید.",
          "Enable 🎛️ to drag widgets between zones, create collapsible nested groups (+ / −), and export/import your layout.",
          "فعّل 🎛️ لسحب الأدوات وإنشاء مجموعات قابلة للطي (+ / −)."
        )
      },
      {
        selector: ".sop-list-viewport",
        title: L("درختواره، مربع سطح (+ / −) و مسیر شاخه فعال", "Tree, Level Markers (+ / −) & Active Branch Path", "الشجرة ومؤشرات المستوى ومسار الفرع النشط"),
        desc: L(
          "روی هر تیتر کلیک کنید تا به آن بپرید. در تیترهای والد، علامت + / − با فاصله کنار عدد داخل مربع قرار دارد و خط مسیر فعال شاخه شما را مشخص می‌کند.",
          "Click any heading to jump. Parent markers show + / − cleanly inside the box with spacing, and the stepped branch guide highlights your active path.",
          "انقر للانتقال إلى العنوان. تعرض العناوين الرئيسية + / − بوضوح داخل المربع مع خط المسار النشط."
        )
      },
      {
        selector: ".sop-breadcrumb",
        title: L("نوار مسیر فعال (Breadcrumb) و پایان تور", "Active Breadcrumb & Tour Complete", "شريط المسار النشط ونهاية الجولة"),
        desc: L(
          "مسیر سلسله‌مراتبی تیتر فعلی را همیشه اینجا می‌بینید. برای تنظیمات جزئی‌تر، بخش تنظیمات پلاگین را باز کنید!",
          "Always see your current heading hierarchy here. Open Plugin Settings for full customization!",
          "شاهد مسار العنوان النشط هنا دائماً. افتح إعدادات الإضافة لمزيد من التخصيص!"
        )
      }
    ];
  }

  _renderStep() {
    if (this.highlightedEl) {
      this.highlightedEl.classList.remove("sop-tour-highlight");
      this.highlightedEl = null;
    }
    if (this.cardEl) {
      this.cardEl.remove();
      this.cardEl = null;
    }

    const steps = this._getSteps();
    const step = steps[this.stepIndex];
    if (!step) {
      this.stop();
      return;
    }

    const lang = this.plugin.settings.language || "fa";
    const isEn = lang === "en";
    const isAr = lang === "ar";
    const L = (fa, en, ar) => (isEn ? en : isAr ? ar : fa);

    let targetEl = step.subSelector ? document.querySelector(step.subSelector) : null;
    if (!targetEl && step.selector) targetEl = document.querySelector(step.selector);
    if (!targetEl) targetEl = document.querySelector(".sop-root");

    if (targetEl) {
      targetEl.classList.add("sop-tour-highlight");
      this.highlightedEl = targetEl;
    }

    const card = document.createElement("div");
    card.className = "sop-tour-card";
    card.setAttribute("dir", isEn ? "ltr" : "rtl");

    const head = document.createElement("div");
    head.className = "sop-tour-head";
    head.createSpan({
      cls: "sop-tour-step",
      text: `${this.stepIndex + 1} / ${steps.length}`
    });
    const closeBtn = head.createEl("button", { cls: "sop-floating-close", text: "×" });
    closeBtn.addEventListener("click", () => this.stop());
    card.appendChild(head);

    card.createEl("h4", { cls: "sop-tour-title", text: step.title });
    card.createEl("p", { cls: "sop-tour-desc", text: step.desc });

    const footer = card.createDiv({ cls: "sop-tour-footer" });
    const skipBtn = footer.createEl("button", {
      cls: "sop-btn-subtle",
      text: L("بستن تور", "Skip", "إغلاق")
    });
    skipBtn.addEventListener("click", () => this.stop());

    const nav = footer.createDiv({ cls: "sop-tour-nav" });
    if (this.stepIndex > 0) {
      const prevBtn = nav.createEl("button", {
        cls: "sop-btn-subtle",
        text: L("قبلی", "Prev", "السابق")
      });
      prevBtn.addEventListener("click", () => this.prev());
    }
    const isLast = this.stepIndex === steps.length - 1;
    const nextBtn = nav.createEl("button", {
      cls: "sop-btn-primary",
      text: isLast ? L("پایان ✓", "Finish ✓", "إنهاء ✓") : L("بعدی", "Next", "التالي")
    });
    nextBtn.addEventListener("click", () => {
      if (isLast) this.stop();
      else this.next();
    });

    document.body.appendChild(card);
    this.cardEl = card;

    const cRect = card.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = Math.round((vw - cRect.width) / 2);
    let top = Math.round((vh - cRect.height) / 2);

    if (targetEl) {
      const tRect = targetEl.getBoundingClientRect();
      if (tRect.left - cRect.width - 16 >= 8) {
        left = tRect.left - cRect.width - 16;
        top = Math.max(12, Math.min(vh - cRect.height - 12, tRect.top));
      } else if (tRect.right + cRect.width + 16 <= vw - 8) {
        left = tRect.right + 16;
        top = Math.max(12, Math.min(vh - cRect.height - 12, tRect.top));
      } else {
        left = Math.max(8, Math.min(vw - cRect.width - 8, tRect.left));
        top = tRect.bottom + cRect.height + 16 <= vh
          ? tRect.bottom + 12
          : Math.max(12, tRect.top - cRect.height - 12);
      }
    }

    card.style.left = `${Math.round(left)}px`;
    card.style.top = `${Math.round(top)}px`;
  }

  next() {
    const steps = this._getSteps();
    if (this.stepIndex < steps.length - 1) {
      this.stepIndex++;
      this._renderStep();
    } else {
      this.stop();
    }
  }

  prev() {
    if (this.stepIndex > 0) {
      this.stepIndex--;
      this._renderStep();
    }
  }
}

/* ============================================================================
 * 05. SuperOutlineView — Virtual Scroll, Pointer Drag & Drop, Live Layout,
 *     Nested Collapsible Groups, Gear Zone, Stepped Active Branch & Markers
 * ========================================================================== */

class SuperOutlineView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;

    this.currentFile = null;
    this.nodes = [];
    this.visibleItems = [];
    this.activeIndex = -1;
    this.selectedIndices = new Set();
    this.lastClickedIndex = -1;

    this.searchQuery = "";
    this.debouncedSearch = null;
    this.rafRenderId = null;
    this.suppressCursorSyncUntil = 0;

    this.virtualThresholdNormal = 60;
    this.virtualThresholdWrap = 150;
    this.virtualOverscan = 10;
    this.lastVirtualRange = { start: -1, end: -1 };

    this.isCustomizeMode = false;
    this.isPanelExpanded = false;
    this.savedPanelWidth = null;
    this.savedPanelFlexBasis = null;
    this.progressCurLine = 0;
    this.progressTotalLines = 1;
    this.progressPct = 0;

    this.rootEl = null;
    this.customizeBannerEl = null;
    this.topBarEl = null;
    this.searchRowEl = null;
    this.searchInputEl = null;
    this.searchHistoryEl = null;
    this.drawerEl = null;
    this.gearZoneEl = null;
    this.breadcrumbEl = null;
    this.listViewportEl = null;
    this.listContentEl = null;
    this.bottomBarEl = null;
    this.hiddenTrayEl = null;
    this.progressTrackEl = null;
    this.progressFillEl = null;
    this.dropLineEl = null;
    this.tooltipEl = null;

    this.timelinePopup = new TimelinePopup(plugin);
    this.quickSettingsPopup = new QuickSettingsPopover(plugin);
  }

  getViewType() {
    return VIEW_TYPE_SUPER_OUTLINE;
  }

  getDisplayText() {
    return "Super Outline Plus";
  }

  getIcon() {
    return "list-tree";
  }

  async onOpen() {
    this.containerEl.empty();
    this.rootEl = this.containerEl.createDiv({ cls: "sop-root" });

    this.topMenusEl = this.rootEl.createDiv({ cls: "sop-top-menus" });
    this.customizeBannerEl = this.topMenusEl.createDiv({ cls: "sop-customize-banner" });
    this.topBarEl = this.topMenusEl.createDiv({ cls: "sop-zone sop-zone-top", attr: { "data-zone": "top" } });
    this.searchRowEl = this.topMenusEl.createDiv({ cls: "sop-zone sop-zone-search", attr: { "data-zone": "search" } });
    this.drawerEl = this.topMenusEl.createDiv({ cls: "sop-zone sop-zone-drawer", attr: { "data-zone": "drawer" } });
    this.gearZoneEl = this.topMenusEl.createDiv({ cls: "sop-zone sop-zone-gear", attr: { "data-zone": "gear" } });
    this.breadcrumbEl = this.topMenusEl.createDiv({ cls: "sop-breadcrumb" });

    this.topMenusEl.addEventListener("wheel", (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      e.stopPropagation();
      const s = this.plugin.settings;
      const delta = e.deltaY < 0 ? 0.05 : -0.05;
      const cur = Number(s.topMenuScale) || 1;
      s.topMenuScale = Math.max(0.7, Math.min(1.6, Number((cur + delta).toFixed(2))));
      this.rootEl.style.setProperty("--sop-top-scale", String(s.topMenuScale));
      this.plugin.saveSettings();
    }, { passive: false });

    const bodyWrap = this.rootEl.createDiv({ cls: "sop-body-wrap" });
    this.listViewportEl = bodyWrap.createDiv({ cls: "sop-list-viewport" });
    this.listContentEl = this.listViewportEl.createDiv({ cls: "sop-list-content" });
    this.dropLineEl = this.listViewportEl.createDiv({ cls: "sop-drop-line" });

    this.progressTrackEl = bodyWrap.createDiv({ cls: "sop-progress-track" });
    this.progressFillEl = this.progressTrackEl.createDiv({ cls: "sop-progress-fill" });
    const showProgressStats = (ev) => {
      const lang = this.plugin.settings.language || "fa";
      const pctInt = Math.round(this.progressPct || 0);
      const curDisp = (this.progressCurLine || 0) + 1;
      const totDisp = Math.max(curDisp, this.progressTotalLines || 1);
      const locPct = localizeLevelNumber(pctInt, lang);
      const locCur = localizeLevelNumber(curDisp, lang);
      const locTot = localizeLevelNumber(totDisp, lang);
      const msg = lang === "en"
        ? `${locPct}% read\nLine ${locCur} of ${locTot}`
        : lang === "ar"
          ? `${locPct}٪ تمت قراءته\nالسطر ${locCur} من ${locTot}`
          : `${locPct}٪ مطالعه شده\nسطر ${locCur} از ${locTot} سطر`;
      this._showTooltipAtPoint(this.progressTrackEl, msg, ev ? ev.clientY : null);
    };
    this.progressTrackEl.addEventListener("mouseenter", showProgressStats);
    this.progressTrackEl.addEventListener("mousemove", showProgressStats);
    this.progressTrackEl.addEventListener("mouseleave", () => this._hideTooltip());

    this.bottomBarEl = this.rootEl.createDiv({ cls: "sop-zone sop-zone-bottom", attr: { "data-zone": "bottom" } });
    this.bottomBarEl.addEventListener("wheel", (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      e.stopPropagation();
      const s = this.plugin.settings;
      const delta = e.deltaY < 0 ? 0.05 : -0.05;
      const cur = Number(s.bottomMenuScale) || 1;
      s.bottomMenuScale = Math.max(0.7, Math.min(1.6, Number((cur + delta).toFixed(2))));
      this.rootEl.style.setProperty("--sop-bottom-scale", String(s.bottomMenuScale));
      this.plugin.saveSettings();
    }, { passive: false });
    this.hiddenTrayEl = this.rootEl.createDiv({ cls: "sop-zone sop-zone-hidden", attr: { "data-zone": "hidden" } });

    const creditEl = this.rootEl.createDiv({ cls: "sop-panel-credit" });
    creditEl.textContent = `Super Outline Plus v${PLUGIN_VERSION} (MH.Zekavat)`;

    this._bindDelegatedListEvents();
    this._bindBreadcrumbWheel();
    this._rebuildSearchDebounce();
    this.applyAppearance();
    this.renderToolbars();
    this.loadFromActiveFile(true);
  }

  async onClose() {
    if (this.rafRenderId) {
      cancelAnimationFrame(this.rafRenderId);
      this.rafRenderId = null;
    }
    if (this.debouncedSearch && this.debouncedSearch.cancel) {
      this.debouncedSearch.cancel();
    }
    this.timelinePopup.close();
    this.quickSettingsPopup.close();
    this.plugin.floatingMenu.close();
    this._hideTooltip();
  }

  _rebuildSearchDebounce() {
    const delay = Math.max(100, Number(this.plugin.settings.searchDebounceMs) || 400);
    if (this.debouncedSearch && this.debouncedSearch.cancel) {
      this.debouncedSearch.cancel();
    }
    this.debouncedSearch = debounce((val) => {
      this.searchQuery = val;
      this._recordSearchHistory(val);
      this.recomputeAndRender(false);
    }, delay);
  }

  _recordSearchHistory(query) {
    const q = (query || "").trim();
    if (!q || q.length < 2) return;
    const s = this.plugin.settings;
    const limit = Math.max(1, Math.min(50, Number(s.searchHistoryLimit) || 5));
    const hist = Array.isArray(s.searchHistory) ? s.searchHistory.filter(x => x !== q) : [];
    hist.unshift(q);
    s.searchHistory = hist.slice(0, limit);
    this.plugin.saveSettings();
  }

  _resolveFontFamily(theme) {
    const s = this.plugin.settings;
    if (!s.fontPreset || s.fontPreset === "theme") {
      return theme.fontFamily;
    }
    if (s.fontPreset === "custom") {
      return s.customFontFamily || theme.fontFamily;
    }
    const preset = FONT_PRESETS.find(f => f.id === s.fontPreset);
    return (preset && preset.css) ? preset.css : theme.fontFamily;
  }

  applyAppearance() {
    if (!this.rootEl) return;
    const s = this.plugin.settings;
    const theme = THEMES[s.theme] || THEMES["obsidian-default"];
    const lang = s.language || "fa";

    const uiDir = lang === "en" ? "ltr" : (s.direction === "auto" ? "rtl" : s.direction);
    this.rootEl.setAttribute("dir", uiDir);
    this.rootEl.toggleClass("sop-rtl", uiDir === "rtl");
    this.rootEl.toggleClass("sop-ltr", uiDir === "ltr");

    const noteDir = s.autoNoteDirection ? detectNoteDirection(this.nodes, uiDir) : uiDir;
    this.listViewportEl.setAttribute("dir", noteDir);
    this.listViewportEl.toggleClass("sop-note-ltr", noteDir === "ltr");
    this.listViewportEl.toggleClass("sop-note-rtl", noteDir === "rtl");
    this.breadcrumbEl.setAttribute("dir", noteDir);

    this.rootEl.toggleClass("sop-wrap", Boolean(s.textWrap));
    this.rootEl.toggleClass("sop-minimal", Boolean(theme.isMinimal));
    this.rootEl.toggleClass("sop-focus-dim", Boolean(theme.isFocusDim));
    this.rootEl.toggleClass("sop-transitions", Boolean(s.uiTransitions));
    this.rootEl.toggleClass("sop-progress-anim", Boolean(s.progressAnimation));
    this.rootEl.toggleClass("sop-drag-active", Boolean(s.dragHandlesEnabled));
    this.rootEl.toggleClass("sop-customize-mode", Boolean(this.isCustomizeMode));
    this.rootEl.dataset.activeStyle = s.activeHeadingStyle || "accent-bar";
    this.rootEl.dataset.theme = theme.id;
    this.rootEl.dataset.markerStyle = s.headingMarkerStyle || "classic";
    this.rootEl.dataset.appearancePreset = s.appearancePreset || "classic";

    for (const [k, v] of Object.entries(theme.vars)) {
      this.rootEl.style.setProperty(k, v);
    }

    if (s.panelBgMode === "custom" && s.customPanelBg) {
      this.rootEl.style.setProperty("--sop-bg", s.customPanelBg);
    } else if (theme.isTransparent) {
      this.rootEl.style.setProperty("--sop-bg", "transparent");
    }

    if (s.activeBranchGuideColor) {
      this.rootEl.style.setProperty("--sop-branch-guide", s.activeBranchGuideColor);
    }
    this.rootEl.style.setProperty("--sop-active-branch-width", `${Math.max(0.5, Number(s.activeBranchGuideWidth) || 2)}px`);

    this.rootEl.style.setProperty("--sop-font-family", this._resolveFontFamily(theme));
    this.rootEl.style.setProperty("--sop-line-height", String(theme.lineHeight || 1.6));

    const topScale = Math.max(0.7, Math.min(1.6, Number(s.topMenuScale) || 1));
    this.rootEl.style.setProperty("--sop-top-scale", String(topScale));
    const bottomScale = Math.max(0.7, Math.min(1.6, Number(s.bottomMenuScale) || 1));
    this.rootEl.style.setProperty("--sop-bottom-scale", String(bottomScale));
    const markerNumScale = Math.max(0.5, Math.min(2.0, Number(s.markerNumberScale) || 1));
    this.rootEl.style.setProperty("--sop-marker-num-scale", String(markerNumScale));
    this.rootEl.style.setProperty("--sop-indent-step", `${s.indentStep}px`);
    this.rootEl.style.setProperty("--sop-row-height", `${s.rowHeight}px`);
    this.rootEl.style.setProperty("--sop-row-gap", `${s.rowGap}px`);
    this.rootEl.style.setProperty("--sop-h-pad", `${s.horizontalPadding}px`);
    this.rootEl.style.setProperty("--sop-marker-edge-gap", `${s.markerEdgeGap}px`);
    this.rootEl.style.setProperty("--sop-marker-text-gap", `${s.markerTextGap}px`);
    this.rootEl.style.setProperty("--sop-radius", `${s.borderRadius}px`);

    const divRatio = Math.max(0.1, Math.min(1, (Number(s.dividerLength) || 100) / 100));
    this.rootEl.style.setProperty("--sop-divider-ratio", String(divRatio));
    this.rootEl.style.setProperty("--sop-divider-thick", `${s.dividerThickness}px`);
    this.rootEl.style.setProperty("--sop-divider-opacity", String(s.dividerOpacity));
    this.rootEl.style.setProperty("--sop-guide-width", `${s.guideWidth}px`);
    this.rootEl.style.setProperty("--sop-guide-opacity", String(s.guideOpacity));

    this.rootEl.style.setProperty("--sop-progress-width", `${s.progressBarWidth}px`);
    const pbShape = ["flat", "rounded", "pill"].includes(s.progressBarShape) ? s.progressBarShape : "rounded";
    this.rootEl.dataset.progressShape = pbShape;
    const pbRadius = pbShape === "pill" ? "999px" : pbShape === "rounded" ? "5px" : "0px";
    this.rootEl.style.setProperty("--sop-progress-radius", pbRadius);
    if (s.progressBarColor) {
      this.rootEl.style.setProperty("--sop-progress-color", s.progressBarColor);
    } else {
      this.rootEl.style.removeProperty("--sop-progress-color");
    }
    this.progressTrackEl.style.display = s.progressBarEnabled ? "block" : "none";

    const leafEl = this.containerEl.closest(".workspace-leaf");
    if (leafEl) {
      leafEl.toggleClass("sop-flexible-leaf", Boolean(s.allowFlexibleResize));
    }

    this.breadcrumbEl.style.display = s.showBreadcrumb ? "flex" : "none";
    this._rebuildSearchDebounce();
  }

  toggleCustomizeMode(forceState) {
    this.isCustomizeMode = typeof forceState === "boolean" ? forceState : !this.isCustomizeMode;
    this.applyAppearance();
    this.renderToolbars();
  }

  _renderCustomizeBanner() {
    const s = this.plugin.settings;
    const lang = s.language || "fa";
    this.customizeBannerEl.empty();
    if (!this.isCustomizeMode) {
      this.customizeBannerEl.style.display = "none";
      return;
    }
    this.customizeBannerEl.style.display = "flex";

    const title = this.customizeBannerEl.createDiv({ cls: "sop-cb-title" });
    title.textContent = t(lang, "customizeBannerTitle");

    const btns = this.customizeBannerEl.createDiv({ cls: "sop-cb-actions" });

    const addGroupBtn = btns.createEl("button", { cls: "sop-cb-btn sop-cb-primary", text: `📁 ${t(lang, "btnAddGroup")}` });
    addGroupBtn.addEventListener("click", async () => {
      const groupNum = s.toolbarLayout.filter(x => x.type === "group").length + 1;
      s.toolbarLayout.push({
        id: `group_${Date.now().toString(36)}`,
        type: "group",
        label: `${t(lang, "groupDefaultName")} ${groupNum}`,
        zone: "top",
        parentId: null,
        collapsed: true
      });
      await this.plugin.saveSettings();
      this.renderToolbars();
    });

    const setDefBtn = btns.createEl("button", { cls: "sop-cb-btn", text: `💾 ${t(lang, "btnSetDefault")}` });
    setDefBtn.addEventListener("click", async () => {
      s.userDefaultToolbarLayout = s.toolbarLayout.map(x => ({ ...x }));
      await this.plugin.saveSettings();
      new Notice(lang === "en" ? "Saved as your default layout!" : "چیدمان فعلی به‌عنوان پیش‌فرض استاندارد شما ذخیره شد.");
    });

    const expBtn = btns.createEl("button", { cls: "sop-cb-btn", text: `📤 ${t(lang, "btnExportLayout")}` });
    expBtn.addEventListener("click", () => new LayoutExportImportModal(this.app, this.plugin, "export").open());

    const impBtn = btns.createEl("button", { cls: "sop-cb-btn", text: `📥 ${t(lang, "btnImportLayout")}` });
    impBtn.addEventListener("click", () => new LayoutExportImportModal(this.app, this.plugin, "import").open());

    const rstBtn = btns.createEl("button", { cls: "sop-cb-btn", text: `↺ ${t(lang, "btnResetLayout")}` });
    rstBtn.addEventListener("click", async () => {
      const base = Array.isArray(s.userDefaultToolbarLayout) && s.userDefaultToolbarLayout.length > 0
        ? s.userDefaultToolbarLayout
        : DEFAULT_TOOLBAR_LAYOUT;
      s.toolbarLayout = base.map(x => ({ ...x }));
      await this.plugin.saveSettings();
      this.renderToolbars();
      new Notice(lang === "en" ? "Layout restored." : "چیدمان بازگردانی شد.");
    });

    const doneBtn = btns.createEl("button", { cls: "sop-cb-btn sop-cb-done", text: `✓ ${t(lang, "btnDoneCustomize")}` });
    doneBtn.addEventListener("click", () => this.toggleCustomizeMode(false));
  }

  _renderNormalItemTree(item, layout) {
    const s = this.plugin.settings;
    if (item.type === "group") {
      const wrap = document.createElement("div");
      wrap.className = "sop-group-wrap" + (!item.collapsed ? " is-expanded" : "");

      const btn = document.createElement("button");
      btn.className = "sop-group-btn" + (!item.collapsed ? " is-expanded" : "");
      btn.title = item.label || "Group";

      const plusSpan = document.createElement("span");
      plusSpan.className = "sop-group-plus";
      plusSpan.textContent = item.collapsed ? "+" : "−";

      const lblSpan = document.createElement("span");
      lblSpan.textContent = item.label || t(s.language || "fa", "groupDefaultName");

      btn.appendChild(plusSpan);
      btn.appendChild(lblSpan);
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        item.collapsed = !item.collapsed;
        await this.plugin.saveSettings();
        if (this.quickSettingsPopup.el && this.quickSettingsPopup.el.contains(wrap)) {
          const children = layout.filter(x => x.parentId === item.id);
          btn.classList.toggle("is-expanded", !item.collapsed);
          wrap.classList.toggle("is-expanded", !item.collapsed);
          plusSpan.textContent = item.collapsed ? "+" : "−";
          const existingChildrenEl = wrap.querySelector(".sop-group-children");
          if (existingChildrenEl) existingChildrenEl.remove();
          if (!item.collapsed && children.length > 0) {
            const cEl = document.createElement("div");
            cEl.className = "sop-group-children";
            for (const ch of children) {
              const chEl = this._renderNormalItemTree(ch, layout);
              if (chEl) cEl.appendChild(chEl);
            }
            wrap.appendChild(cEl);
          }
        } else {
          this.renderToolbars();
        }
      });

      wrap.appendChild(btn);

      if (!item.collapsed) {
        const children = layout.filter(x => x.parentId === item.id);
        if (children.length > 0) {
          const childrenWrap = document.createElement("div");
          childrenWrap.className = "sop-group-children";
          for (const ch of children) {
            const chEl = this._renderNormalItemTree(ch, layout);
            if (chEl) childrenWrap.appendChild(chEl);
          }
          wrap.appendChild(childrenWrap);
        }
      }
      return wrap;
    }

    return this._createWidgetEl(item.id);
  }

  _renderCustomizeItemTree(item, layout) {
    const s = this.plugin.settings;
    const lang = s.language || "fa";

    if (item.type === "group") {
      const shell = document.createElement("div");
      shell.className = "sop-group-shell";
      shell.dataset.widgetId = item.id;

      const head = document.createElement("div");
      head.className = "sop-group-shell-head";
      const titleSpan = document.createElement("span");
      titleSpan.textContent = `📁 ${item.label || t(lang, "groupDefaultName")}`;
      head.appendChild(titleSpan);

      const actions = document.createElement("div");
      actions.className = "sop-group-shell-actions";

      const renameBtn = document.createElement("button");
      renameBtn.className = "sop-group-mini-btn";
      renameBtn.textContent = "✏️";
      renameBtn.title = lang === "en" ? "Rename group" : "تغییر نام گروه";
      renameBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
      renameBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const nextName = window.prompt(lang === "en" ? "Group name:" : "نام جدید گروه:", item.label || "");
        if (nextName && nextName.trim()) {
          item.label = nextName.trim();
          await this.plugin.saveSettings();
          this.renderToolbars();
        }
      });

      const delBtn = document.createElement("button");
      delBtn.className = "sop-group-mini-btn";
      delBtn.textContent = "🗑️";
      delBtn.title = lang === "en" ? "Delete group (keeps tools)" : "حذف گروه (ابزارها به پنل برمی‌گردند)";
      delBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
      delBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        for (const x of layout) {
          if (x.parentId === item.id) {
            x.parentId = item.parentId || null;
            x.zone = item.zone || "top";
          }
        }
        s.toolbarLayout = layout.filter(x => x.id !== item.id);
        await this.plugin.saveSettings();
        this.renderToolbars();
      });

      actions.appendChild(renameBtn);
      actions.appendChild(delBtn);
      head.appendChild(actions);
      shell.appendChild(head);

      const dropzone = document.createElement("div");
      dropzone.className = "sop-group-dropzone";
      dropzone.dataset.groupId = item.id;

      const children = layout.filter(x => x.parentId === item.id);
      if (children.length === 0) {
        const hint = document.createElement("span");
        hint.className = "sop-group-empty-hint";
        hint.textContent = t(lang, "groupDropHint");
        dropzone.appendChild(hint);
      } else {
        for (const ch of children) {
          const chEl = this._renderCustomizeItemTree(ch, layout);
          if (chEl) dropzone.appendChild(chEl);
        }
      }

      shell.appendChild(dropzone);
      this._attachLiveWidgetDrag(head, item.id, shell);
      return shell;
    }

    const el = this._createWidgetEl(item.id);
    if (!el) return null;
    const shell = document.createElement("div");
    shell.className = "sop-widget-shell";
    shell.dataset.widgetId = item.id;
    shell.appendChild(el);

    if (item.zone === "hidden") {
      const restoreBtn = document.createElement("button");
      restoreBtn.type = "button";
      restoreBtn.className = "sop-widget-restore-btn";
      restoreBtn.textContent = "+";
      restoreBtn.title = lang === "en" ? "Restore to top bar" : lang === "ar" ? "استعادة إلى الشريط العلوي" : "برگرداندن به نوار بالا";
      restoreBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
      restoreBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        item.zone = "top";
        item.parentId = null;
        await this.plugin.saveSettings();
        this.renderToolbars();
      });
      shell.appendChild(restoreBtn);
    } else if (item.id !== "customizeToggle") {
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "sop-widget-remove-btn";
      removeBtn.textContent = "×";
      removeBtn.title = lang === "en" ? "Hide tool (restore from Hidden Tray)" : lang === "ar" ? "إخفاء الأداة (يمكن استعادتها)" : "حذف/مخفی کردن (از ناحیه مخفی قابل بازگشت است)";
      removeBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
      removeBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        item.zone = "hidden";
        item.parentId = null;
        await this.plugin.saveSettings();
        this.renderToolbars();
      });
      shell.appendChild(removeBtn);
    }

    this._attachLiveWidgetDrag(shell, item.id, shell);
    return shell;
  }

  renderToolbars() {
    if (!this.rootEl) return;
    const s = this.plugin.settings;
    const lang = s.language || "fa";

    this._renderCustomizeBanner();
    this.topBarEl.empty();
    this.searchRowEl.empty();
    this.drawerEl.empty();
    this.gearZoneEl.empty();
    this.bottomBarEl.empty();
    this.hiddenTrayEl.empty();

    if (this.isCustomizeMode) {
      this.topBarEl.dataset.zoneLabel = t(lang, "zoneTop");
      this.searchRowEl.dataset.zoneLabel = t(lang, "zoneSearch");
      this.drawerEl.dataset.zoneLabel = t(lang, "zoneDrawer");
      this.gearZoneEl.dataset.zoneLabel = t(lang, "zoneGear");
      this.bottomBarEl.dataset.zoneLabel = t(lang, "zoneBottom");
      this.hiddenTrayEl.dataset.zoneLabel = t(lang, "zoneHidden");
    }

    const searchWrap = this.searchRowEl.createDiv({ cls: "sop-search-wrap" });
    this.searchInputEl = searchWrap.createEl("input", {
      type: "text",
      cls: "sop-search-input",
      placeholder: t(lang, "searchPlaceholder")
    });
    this.searchInputEl.value = this.searchQuery;

    const clearBtn = searchWrap.createEl("button", {
      cls: "sop-search-clear",
      text: "×",
      title: t(lang, "searchClear")
    });
    clearBtn.style.display = this.searchQuery ? "inline-flex" : "none";
    clearBtn.addEventListener("click", () => {
      this.searchQuery = "";
      this.searchInputEl.value = "";
      clearBtn.style.display = "none";
      if (this.debouncedSearch && this.debouncedSearch.cancel) this.debouncedSearch.cancel();
      this.recomputeAndRender(false);
    });

    this.searchHistoryEl = searchWrap.createDiv({ cls: "sop-search-history" });
    const renderSearchHistory = () => {
      this.searchHistoryEl.empty();
      const hist = s.searchHistory || [];
      if (hist.length === 0) {
        this.searchHistoryEl.style.display = "none";
        return;
      }
      for (const q of hist) {
        const item = this.searchHistoryEl.createDiv({ cls: "sop-sh-item" });
        const txt = item.createSpan({ text: q, cls: "sop-sh-text" });
        txt.addEventListener("mousedown", (e) => {
          e.preventDefault();
          this.searchInputEl.value = q;
          this.searchQuery = q;
          clearBtn.style.display = "inline-flex";
          this.searchHistoryEl.style.display = "none";
          this.recomputeAndRender(false);
        });
        const del = item.createSpan({ text: "×", cls: "sop-sh-del" });
        del.addEventListener("mousedown", async (e) => {
          e.preventDefault();
          e.stopPropagation();
          s.searchHistory = (s.searchHistory || []).filter(x => x !== q);
          await this.plugin.saveSettings();
          renderSearchHistory();
        });
      }
      this.searchHistoryEl.style.display = "block";
    };

    this.searchInputEl.addEventListener("focus", () => {
      if ((s.searchHistory || []).length > 0) renderSearchHistory();
    });
    this.searchInputEl.addEventListener("blur", () => {
      window.setTimeout(() => {
        if (this.searchHistoryEl) this.searchHistoryEl.style.display = "none";
      }, 150);
    });
    this.searchInputEl.addEventListener("input", () => {
      const val = this.searchInputEl.value;
      clearBtn.style.display = val ? "inline-flex" : "none";
      this.debouncedSearch(val);
    });
    this.searchInputEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        if (this.debouncedSearch && this.debouncedSearch.cancel) this.debouncedSearch.cancel();
        this.searchQuery = this.searchInputEl.value;
        this._recordSearchHistory(this.searchQuery);
        this.searchHistoryEl.style.display = "none";
        this.recomputeAndRender(false);
      } else if (e.key === "Escape") {
        this.searchHistoryEl.style.display = "none";
      }
    });

    const zoneMap = {
      top: this.topBarEl,
      search: this.searchRowEl,
      drawer: this.drawerEl,
      gear: this.gearZoneEl,
      bottom: this.bottomBarEl,
      hidden: this.hiddenTrayEl
    };

    const layout = Array.isArray(s.toolbarLayout) && s.toolbarLayout.length > 0
      ? s.toolbarLayout
      : DEFAULT_TOOLBAR_LAYOUT;

    const validIds = new Set(layout.map(x => x.id));
    for (const item of layout) {
      if (item.parentId && validIds.has(item.parentId)) continue;
      if (item.zone === "hidden" && !this.isCustomizeMode) continue;
      if (item.zone === "gear" && !this.isCustomizeMode) continue;
      const target = zoneMap[item.zone];
      if (!target) continue;

      if (this.isCustomizeMode) {
        const el = this._renderCustomizeItemTree(item, layout);
        if (el) target.appendChild(el);
      } else {
        const el = this._renderNormalItemTree(item, layout);
        if (el) target.appendChild(el);
      }
    }

    if (this.isCustomizeMode) {
      this.topBarEl.style.display = "flex";
      this.searchRowEl.style.display = "flex";
      this.drawerEl.style.display = "flex";
      this.gearZoneEl.style.display = "flex";
      this.bottomBarEl.style.display = "flex";
      this.hiddenTrayEl.style.display = "flex";
    } else {
      this.topBarEl.style.display = this.topBarEl.childElementCount > 0 ? "flex" : "none";
      this.bottomBarEl.style.display = this.bottomBarEl.childElementCount > 0 ? "flex" : "none";
      this.drawerEl.style.display = (s.drawerOpen && this.drawerEl.childElementCount > 0) ? "flex" : "none";
      this.gearZoneEl.style.display = "none";
      this.hiddenTrayEl.style.display = "none";
    }
  }

  _attachLiveWidgetDrag(dragHandleEl, widgetId, visualShellEl) {
    dragHandleEl.addEventListener("pointerdown", (e) => {
      if (!this.isCustomizeMode) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (e.target.closest(".sop-group-mini-btn")) return;
      e.preventDefault();
      e.stopPropagation();

      const startX = e.clientX;
      const startY = e.clientY;
      const pointerId = e.pointerId;
      let dragging = false;
      let ghost = null;
      let dropMarker = null;
      let hoverZone = null;
      let hoverGroupDrop = null;
      let plannedBeforeId = null;

      const zones = [this.topBarEl, this.searchRowEl, this.drawerEl, this.gearZoneEl, this.bottomBarEl, this.hiddenTrayEl];

      const computeInsertion = (containerEl, clientX, clientY) => {
        const siblings = Array.from(containerEl.children)
          .filter(el => el.dataset && el.dataset.widgetId && el.dataset.widgetId !== widgetId);
        const isRtl = this.rootEl.classList.contains("sop-rtl");
        if (siblings.length === 0) {
          const cr = containerEl.getBoundingClientRect();
          return {
            beforeId: null,
            markerX: isRtl ? cr.right - 10 : cr.left + 10,
            markerY: cr.top + 16,
            markerH: Math.max(22, cr.height - 20)
          };
        }

        const sibRects = siblings.map(el => ({ el, id: el.dataset.widgetId, r: el.getBoundingClientRect() }));

        // 1. Direct hit on a sibling widget
        const directHit = sibRects.find(s => clientX >= s.r.left && clientX <= s.r.right && clientY >= s.r.top && clientY <= s.r.bottom);
        if (directHit) {
          const midX = directHit.r.left + directHit.r.width / 2;
          const isBefore = isRtl ? clientX >= midX : clientX <= midX;
          if (isBefore) {
            return {
              beforeId: directHit.id,
              markerX: isRtl ? directHit.r.right + 2 : directHit.r.left - 2,
              markerY: directHit.r.top,
              markerH: directHit.r.height
            };
          } else {
            const idx = sibRects.indexOf(directHit);
            const nextSib = idx + 1 < sibRects.length ? sibRects[idx + 1] : null;
            return {
              beforeId: nextSib ? nextSib.id : null,
              markerX: isRtl ? directHit.r.left - 2 : directHit.r.right + 2,
              markerY: directHit.r.top,
              markerH: directHit.r.height
            };
          }
        }

        // 2. Group siblings into visual flex rows and pick the nearest row to clientY
        const rows = [];
        for (const item of sibRects) {
          const cy = item.r.top + item.r.height / 2;
          let row = rows.find(rw => Math.abs(rw.centerY - cy) < 18);
          if (!row) {
            row = { centerY: cy, items: [] };
            rows.push(row);
          }
          row.items.push(item);
        }
        rows.sort((a, b) => a.centerY - b.centerY);

        let targetRow = rows[0];
        let bestDy = Math.abs(clientY - targetRow.centerY);
        for (const rw of rows) {
          const dy = Math.abs(clientY - rw.centerY);
          if (dy < bestDy) {
            bestDy = dy;
            targetRow = rw;
          }
        }

        const rowItems = targetRow.items;
        for (const item of rowItems) {
          const midX = item.r.left + item.r.width / 2;
          if (isRtl ? clientX > midX : clientX < midX) {
            return {
              beforeId: item.id,
              markerX: isRtl ? item.r.right + 2 : item.r.left - 2,
              markerY: item.r.top,
              markerH: item.r.height
            };
          }
        }

        // After the last item on targetRow
        const lastInRow = rowItems[rowItems.length - 1];
        const lastIdx = sibRects.indexOf(lastInRow);
        const nextRowFirst = lastIdx + 1 < sibRects.length ? sibRects[lastIdx + 1] : null;
        return {
          beforeId: nextRowFirst ? nextRowFirst.id : null,
          markerX: isRtl ? lastInRow.r.left - 2 : lastInRow.r.right + 2,
          markerY: lastInRow.r.top,
          markerH: lastInRow.r.height
        };
      };

      const findNearestZone = (clientX, clientY) => {
        let best = null;
        let bestDist = 28;
        for (const z of zones) {
          const r = z.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          const dx = Math.max(r.left - clientX, 0, clientX - r.right);
          const dy = Math.max(r.top - clientY, 0, clientY - r.bottom);
          const d = Math.hypot(dx, dy);
          if (d < bestDist) {
            bestDist = d;
            best = z;
          }
        }
        return best;
      };

      const onMove = (mv) => {
        if (mv.pointerId !== pointerId) return;
        if (!dragging && Math.hypot(mv.clientX - startX, mv.clientY - startY) < 4) return;
        if (!dragging) {
          dragging = true;
          this.rootEl.classList.add("sop-is-dragging-widget");
          visualShellEl.classList.add("is-widget-dragging");
          ghost = document.createElement("div");
          ghost.className = "sop-widget-ghost";
          ghost.textContent = dragHandleEl.textContent.trim().slice(0, 18) || widgetId;
          document.body.appendChild(ghost);
          dropMarker = document.createElement("div");
          dropMarker.className = "sop-widget-drop-marker";
          document.body.appendChild(dropMarker);
        }
        ghost.style.left = `${mv.clientX + 12}px`;
        ghost.style.top = `${mv.clientY + 12}px`;

        zones.forEach(z => z.classList.remove("sop-zone-drop-hover"));
        this.rootEl.querySelectorAll(".sop-group-dropzone.sop-zone-drop-hover").forEach(g => g.classList.remove("sop-zone-drop-hover"));

        const under = document.elementFromPoint(mv.clientX, mv.clientY);
        const layout = this.plugin.settings.toolbarLayout;

        const gDrop = under ? under.closest(".sop-group-dropzone") : null;
        if (gDrop && gDrop.dataset.groupId && !isLayoutDescendant(layout, gDrop.dataset.groupId, widgetId)) {
          hoverGroupDrop = gDrop;
          hoverZone = null;
          gDrop.classList.add("sop-zone-drop-hover");
          const ins = computeInsertion(gDrop, mv.clientX, mv.clientY);
          plannedBeforeId = ins.beforeId;
          dropMarker.style.display = "block";
          dropMarker.style.left = `${Math.round(ins.markerX - 1.5)}px`;
          dropMarker.style.top = `${Math.round(ins.markerY)}px`;
          dropMarker.style.height = `${Math.round(ins.markerH)}px`;
        } else {
          hoverGroupDrop = null;
          hoverZone = (under ? under.closest(".sop-zone") : null) || findNearestZone(mv.clientX, mv.clientY);
          if (hoverZone) {
            hoverZone.classList.add("sop-zone-drop-hover");
            const ins = computeInsertion(hoverZone, mv.clientX, mv.clientY);
            plannedBeforeId = ins.beforeId;
            dropMarker.style.display = "block";
            dropMarker.style.left = `${Math.round(ins.markerX - 1.5)}px`;
            dropMarker.style.top = `${Math.round(ins.markerY)}px`;
            dropMarker.style.height = `${Math.round(ins.markerH)}px`;
          } else {
            plannedBeforeId = null;
            dropMarker.style.display = "none";
          }
        }
      };

      const cleanup = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        window.removeEventListener("blur", onUp);
        this.rootEl.classList.remove("sop-is-dragging-widget");
        visualShellEl.classList.remove("is-widget-dragging");
        zones.forEach(z => z.classList.remove("sop-zone-drop-hover"));
        this.rootEl.querySelectorAll(".sop-group-dropzone.sop-zone-drop-hover").forEach(g => g.classList.remove("sop-zone-drop-hover"));
        if (ghost) ghost.remove();
        if (dropMarker) dropMarker.remove();
      };

      const onUp = async (up) => {
        if (up.pointerId && up.pointerId !== pointerId) return;
        cleanup();

        if (!dragging) return;
        const layout = this.plugin.settings.toolbarLayout;
        const lang = this.plugin.settings.language || "fa";

        if (hoverGroupDrop) {
          const targetGroupId = hoverGroupDrop.dataset.groupId;
          const targetGroup = layout.find(x => x.id === targetGroupId);
          if (!targetGroup || isLayoutDescendant(layout, targetGroupId, widgetId)) return;
          if (widgetId === "quickSettings" && targetGroup.zone === "gear") {
            new Notice(lang === "en" ? "Gear button cannot be placed inside Gear menu." : "دکمه چرخ‌دنده نمی‌تواند داخل خودش قرار بگیرد.");
            return;
          }

          const movingIdx = layout.findIndex(x => x.id === widgetId);
          if (movingIdx === -1) return;
          const [moving] = layout.splice(movingIdx, 1);
          moving.parentId = targetGroupId;
          moving.zone = targetGroup.zone;

          if (plannedBeforeId) {
            const insertIdx = layout.findIndex(x => x.id === plannedBeforeId);
            layout.splice(insertIdx === -1 ? layout.length : insertIdx, 0, moving);
          } else {
            layout.push(moving);
          }
          await this.plugin.saveSettings();
          this.renderToolbars();
          return;
        }

        if (!hoverZone) return;
        const targetZone = hoverZone.dataset.zone;
        if (!targetZone) return;
        if (widgetId === "quickSettings" && targetZone === "gear") {
          new Notice(lang === "en" ? "Gear button cannot be placed inside Gear menu." : "دکمه چرخ‌دنده نمی‌تواند داخل خودش قرار بگیرد.");
          return;
        }

        const movingIdx = layout.findIndex(x => x.id === widgetId);
        if (movingIdx === -1) return;
        const [moving] = layout.splice(movingIdx, 1);
        moving.zone = targetZone;
        moving.parentId = null;

        const syncChildrenZone = (pid, z) => {
          for (const ch of layout) {
            if (ch.parentId === pid) {
              ch.zone = z;
              if (ch.type === "group") syncChildrenZone(ch.id, z);
            }
          }
        };
        if (moving.type === "group") syncChildrenZone(moving.id, targetZone);

        if (plannedBeforeId) {
          const insertIdx = layout.findIndex(x => x.id === plannedBeforeId);
          layout.splice(insertIdx === -1 ? layout.length : insertIdx, 0, moving);
        } else {
          layout.push(moving);
        }

        await this.plugin.saveSettings();
        this.renderToolbars();
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      window.addEventListener("blur", onUp);
    });
  }

  _createWidgetEl(id) {
    const s = this.plugin.settings;
    const lang = s.language || "fa";

    if (id === "focus") {
      const btn = document.createElement("button");
      btn.className = "sop-tb-btn" + (s.focusMode ? " is-active" : "");
      btn.textContent = "◎";
      btn.title = t(lang, "focusTip");
      btn.addEventListener("click", () => { if (!this.isCustomizeMode) this.toggleFocusMode(); });
      return btn;
    }

    if (id === "refresh") {
      const btn = document.createElement("button");
      btn.className = "sop-tb-btn";
      btn.textContent = "🔄";
      btn.title = t(lang, "refreshTip");
      btn.addEventListener("click", () => { if (!this.isCustomizeMode) this.refreshAndLocateActive(); });
      return btn;
    }

    if (id === "returnPos") {
      const btn = document.createElement("button");
      btn.className = "sop-tb-btn";
      btn.textContent = "↩️";
      btn.title = t(lang, "returnTip");

      let pressTimer = null;
      let longPressed = false;
      btn.addEventListener("mousedown", (e) => {
        if (this.isCustomizeMode || e.button !== 0) return;
        longPressed = false;
        pressTimer = window.setTimeout(() => {
          longPressed = true;
          this._openTimeline(btn);
        }, 500);
      });
      const clearPress = () => { if (pressTimer) { window.clearTimeout(pressTimer); pressTimer = null; } };
      btn.addEventListener("mouseup", clearPress);
      btn.addEventListener("mouseleave", clearPress);
      btn.addEventListener("click", (e) => {
        if (this.isCustomizeMode) return;
        if (longPressed) { e.preventDefault(); return; }
        this.jumpToLastSavedPosition();
      });
      btn.addEventListener("contextmenu", (e) => {
        if (this.isCustomizeMode) return;
        e.preventDefault();
        clearPress();
        this._openTimeline(btn);
      });
      return btn;
    }

    if (id === "dragToggle") {
      const btn = document.createElement("button");
      btn.className = "sop-tb-btn" + (s.dragHandlesEnabled ? " is-active" : "");
      btn.textContent = "⠿";
      btn.title = t(lang, "dragTip");
      btn.addEventListener("click", async () => {
        if (this.isCustomizeMode) return;
        s.dragHandlesEnabled = !s.dragHandlesEnabled;
        await this.plugin.saveSettings();
        this.applyAppearance();
        this.renderToolbars();
        this.recomputeAndRender(false);
      });
      return btn;
    }

    if (id === "wrapToggle") {
      const btn = document.createElement("button");
      btn.className = "sop-tb-btn" + (s.textWrap ? " is-active" : "");
      btn.textContent = "⩸";
      btn.title = t(lang, "wrapTip");
      btn.addEventListener("click", async () => {
        if (this.isCustomizeMode) return;
        s.textWrap = !s.textWrap;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      });
      return btn;
    }

    if (id === "expandToggle") {
      const btn = document.createElement("button");
      btn.className = "sop-tb-btn" + (this.isPanelExpanded ? " is-active" : "");
      btn.textContent = this.isPanelExpanded ? "⤡" : "⤢";
      btn.title = t(lang, "expandPanelTip");
      btn.addEventListener("click", () => {
        if (this.isCustomizeMode) return;
        this.toggleExpandPanel();
      });
      return btn;
    }

    if (id === "themePicker") {
      const wrap = document.createElement("div");
      wrap.className = "sop-theme-picker-wrap";
      wrap.title = t(lang, "themeTip");
      const sel = document.createElement("select");
      sel.className = "sop-theme-select";
      for (const th of Object.values(THEMES)) {
        const opt = document.createElement("option");
        opt.value = th.id;
        const shortN = lang === "en" ? th.shortNameEn : lang === "ar" ? th.shortNameAr : th.shortName;
        opt.textContent = `🎨 ${shortN}`;
        if (th.id === s.theme) opt.selected = true;
        sel.appendChild(opt);
      }
      sel.addEventListener("change", async () => {
        if (this.isCustomizeMode) return;
        s.theme = sel.value;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      });
      wrap.appendChild(sel);
      return wrap;
    }

    if (id === "drawerToggle") {
      const btn = document.createElement("button");
      btn.className = "sop-tb-btn sop-drawer-toggle" + (s.drawerOpen ? " is-open" : "");
      btn.textContent = s.drawerOpen ? "⌄" : "›";
      btn.title = t(lang, "drawerTip");
      btn.addEventListener("click", async () => {
        if (this.isCustomizeMode) return;
        s.drawerOpen = !s.drawerOpen;
        await this.plugin.saveSettings();
        this.renderToolbars();
      });
      return btn;
    }

    if (id === "customizeToggle") {
      const btn = document.createElement("button");
      btn.className = "sop-tb-btn" + (this.isCustomizeMode ? " is-active" : "");
      btn.textContent = "🎛️";
      btn.title = t(lang, "customizeToggleTip");
      btn.addEventListener("click", () => this.toggleCustomizeMode());
      return btn;
    }

    if (id === "quickSettings") {
      const btn = document.createElement("button");
      btn.className = "sop-tb-btn";
      btn.textContent = "⚙️";
      btn.title = t(lang, "quickSettingsTip");
      btn.addEventListener("click", (e) => {
        if (this.isCustomizeMode) return;
        e.stopPropagation();
        this.quickSettingsPopup.open(btn, this);
      });
      return btn;
    }

    if (id === "levelFilters") {
      const wrap = document.createElement("div");
      wrap.className = "sop-level-filters";
      for (let lvl = 1; lvl <= 6; lvl++) {
        const btn = document.createElement("button");
        btn.className = "sop-lvl-btn" + (s.enabledLevels[lvl] ? " is-active" : "");
        btn.textContent = `H${lvl}`;
        btn.title = `نمایش/مخفی کردن سطح H${lvl}`;
        btn.addEventListener("click", async () => {
          if (this.isCustomizeMode) return;
          s.enabledLevels[lvl] = !s.enabledLevels[lvl];
          await this.plugin.saveSettings();
          this.renderToolbars();
          this.recomputeAndRender(false);
        });
        wrap.appendChild(btn);
      }
      const invBtn = document.createElement("button");
      invBtn.className = "sop-lvl-btn sop-lvl-invert";
      invBtn.textContent = "⇄";
      invBtn.title = t(lang, "invertTip");
      invBtn.addEventListener("click", async () => {
        if (this.isCustomizeMode) return;
        for (let lvl = 1; lvl <= 6; lvl++) s.enabledLevels[lvl] = !s.enabledLevels[lvl];
        await this.plugin.saveSettings();
        this.renderToolbars();
        this.recomputeAndRender(false);
      });
      wrap.appendChild(invBtn);
      return wrap;
    }

    return null;
  }

  _openTimeline(anchorEl) {
    if (!this.currentFile) return;
    this.timelinePopup.open(anchorEl, this.currentFile.path, (line) => {
      this._jumpEditorToLine(line, false);
    });
  }

  jumpToLastSavedPosition() {
    if (!this.currentFile) return;
    const line = this.plugin.positionManager.getLastLine(this.currentFile.path);
    if (line === null) {
      new Notice("موقعیتی برای این فایل ذخیره نشده است.");
      return;
    }
    this._jumpEditorToLine(line, false);
  }

  _getRightSplitEl() {
    if (this.app.workspace && this.app.workspace.rightSplit && this.app.workspace.rightSplit.containerEl) {
      return this.app.workspace.rightSplit.containerEl;
    }
    return this.containerEl.closest(".workspace-split.mod-right-split");
  }

  _measureMaxHeadingWidth() {
    const s = this.plugin.settings;
    const step = Number(s.indentStep) || 14;
    const edgeGap = Number(s.markerEdgeGap) || 4;
    const textGap = Number(s.markerTextGap) || 6;
    const hPad = (Number(s.horizontalPadding) || 8) * 2;
    const markerW = s.markerType !== "none" ? 28 : 0;
    const dragW = s.dragHandlesEnabled ? 22 : 0;
    const pbW = s.progressBarEnabled ? (Number(s.progressBarWidth) || 3) + 12 : 0;
    const scrollbarW = 24;

    const measurer = document.createElement("span");
    measurer.style.position = "fixed";
    measurer.style.visibility = "hidden";
    measurer.style.whiteSpace = "nowrap";
    measurer.style.pointerEvents = "none";
    measurer.style.top = "-9999px";
    measurer.style.left = "-9999px";
    if (this.rootEl) {
      const cs = getComputedStyle(this.rootEl);
      measurer.style.fontFamily = cs.fontFamily;
    }
    document.body.appendChild(measurer);

    let maxW = 260;
    try {
      const listToMeasure = this.visibleItems.length > 0 ? this.visibleItems : this.nodes.map(n => ({ node: n, indentLevel: n.depth || 0 }));
      for (const item of listToMeasure) {
        const node = item.node;
        const fontSize = s.fontSizeMode === "progressive"
          ? computeProgressiveValue(node.level, s.fontSizeMin, s.fontSizeMax)
          : s.fontSizeUniform;
        const rawWeight = s.fontWeightMode === "progressive"
          ? Math.round(computeProgressiveValue(node.level, s.fontWeightMin, s.fontWeightMax))
          : Number(s.fontWeightUniform);
        measurer.style.fontSize = `${fontSize.toFixed(1)}px`;
        measurer.style.fontWeight = String(Math.min(900, Math.max(100, rawWeight || 400)));
        measurer.textContent = node.text || "";
        const textW = measurer.getBoundingClientRect().width;
        const indentW = (item.indentLevel || 0) * step;
        const totalRowW = textW + indentW + edgeGap + textGap + hPad + markerW + dragW + pbW + scrollbarW + 18;
        if (totalRowW > maxW) maxW = totalRowW;
      }
    } finally {
      measurer.remove();
    }
    return Math.ceil(maxW);
  }

  toggleExpandPanel() {
    const splitEl = this._getRightSplitEl();
    if (!splitEl) return;

    if (this.isPanelExpanded) {
      if (this.savedPanelWidth !== null) {
        splitEl.style.width = this.savedPanelWidth;
      } else {
        splitEl.style.removeProperty("width");
      }
      if (this.savedPanelFlexBasis !== null) {
        splitEl.style.flexBasis = this.savedPanelFlexBasis;
      } else {
        splitEl.style.removeProperty("flex-basis");
      }
      this.isPanelExpanded = false;
      this.savedPanelWidth = null;
      this.savedPanelFlexBasis = null;
    } else {
      const curWidth = splitEl.getBoundingClientRect().width;
      this.savedPanelWidth = splitEl.style.width || `${Math.round(curWidth)}px`;
      this.savedPanelFlexBasis = splitEl.style.flexBasis || "";

      const maxAllowed = Math.round(window.innerWidth * 0.8);
      const needed = this._measureMaxHeadingWidth();
      const targetWidth = Math.max(Math.round(curWidth), Math.min(maxAllowed, needed));
      splitEl.style.width = `${targetWidth}px`;
      splitEl.style.flexBasis = `${targetWidth}px`;
      this.isPanelExpanded = true;
    }

    window.dispatchEvent(new Event("resize"));
    this.renderToolbars();
  }

  async toggleFocusMode() {
    const s = this.plugin.settings;
    s.focusMode = !s.focusMode;
    const path = this.currentFile ? this.currentFile.path : "";
    if (!s.focusMode && path) {
      if (s.collapsedByFile && s.collapsedByFile[path]) {
        delete s.collapsedByFile[path];
      }
      if (s.studyingByFile && s.studyingByFile[path]) {
        delete s.studyingByFile[path];
      }
    }
    await this.plugin.saveSettings();
    this.renderToolbars();
    const prevActive = this.activeIndex;
    this.syncActiveFromEditor(false);
    if (this.activeIndex < 0 && prevActive >= 0 && prevActive < this.nodes.length) {
      this.activeIndex = prevActive;
    }
    this.recomputeAndRender(true);
  }

  refreshAndLocateActive() {
    this.loadFromActiveFile(true);
    if (this.activeIndex >= 0 && this.nodes[this.activeIndex]) {
      this._scrollOutlineToActive(true);
    }
  }

  loadFromActiveFile(scrollToActive = false) {
    const lang = this.plugin.settings.language || "fa";
    const mdView = this.plugin.getPreferredMarkdownView();
    const file = mdView ? mdView.file : this.app.workspace.getActiveFile();

    if (!file || file.extension !== "md") {
      this.currentFile = null;
      this.nodes = [];
      this.visibleItems = [];
      this.activeIndex = -1;
      this.selectedIndices.clear();
      this.applyAppearance();
      this.renderBreadcrumb();
      this.renderEmptyState(t(lang, "emptyNoNote"));
      this.updateProgressBar(0, 1);
      return;
    }

    const fileChanged = !this.currentFile || this.currentFile.path !== file.path;
    this.currentFile = file;
    if (fileChanged) {
      this.selectedIndices.clear();
      this.lastClickedIndex = -1;
    }

    const cache = this.app.metadataCache.getFileCache(file);
    const rawHeadings = cache && Array.isArray(cache.headings) ? cache.headings : [];

    if (rawHeadings.length === 0) {
      this.nodes = [];
      this.visibleItems = [];
      this.activeIndex = -1;
      this.selectedIndices.clear();
      this.applyAppearance();
      this.renderBreadcrumb();
      this.renderEmptyState(t(lang, "emptyNoHeadings"));
      this.updateProgressBarFromEditor(mdView);
      return;
    }

    this.nodes = buildHeadingTree(rawHeadings);
    this.applyAppearance();
    this.syncActiveFromEditor(false);
    this.recomputeAndRender(scrollToActive);
    this.updateProgressBarFromEditor(mdView);
  }

  syncActiveFromEditor(forceRender = true, fromUser = false) {
    if (Date.now() < this.suppressCursorSyncUntil) return;
    if (!this.currentFile) return;

    const mdView = this.plugin.getActiveMarkdownViewForFile(this.currentFile.path);
    if (!mdView) return;

    const isPreview = isPreviewView(mdView);
    const liveLine = getMarkdownViewCurrentLine(mdView);
    const savedLine = this.plugin.positionManager.getLastLine(this.currentFile.path);
    const isRestoring = this.plugin.positionManager.isRestoring(this.currentFile.path);
    const curLine = (isRestoring && savedLine !== null && savedLine > 0 && !fromUser)
      ? savedLine
      : (liveLine !== null ? liveLine : (savedLine || 0));

    const totalLines = mdView.editor
      ? mdView.editor.lineCount()
      : Math.max(curLine + 1, (this.nodes.length ? this.nodes[this.nodes.length - 1].line + 2 : 1));

    this.updateProgressBar(curLine, totalLines);
    if (liveLine !== null && (fromUser || !isRestoring)) {
      this.plugin.positionManager.recordLine(this.currentFile.path, liveLine, false, fromUser);
    }
    if (this.nodes.length === 0) return;

    let found = -1;
    for (let i = 0; i < this.nodes.length; i++) {
      if (this.nodes[i].line <= curLine) found = i;
      else break;
    }

    if (found !== this.activeIndex) {
      this.activeIndex = found;
      if (forceRender) {
        this.recomputeAndRender(this.plugin.settings.autoScroll);
      }
    }
  }

  updateProgressBarFromEditor(mdView) {
    if (!mdView || !mdView.editor) {
      this.updateProgressBar(0, 1);
      return;
    }
    const liveLine = getMarkdownViewCurrentLine(mdView);
    const saved = this.currentFile ? this.plugin.positionManager.getLastLine(this.currentFile.path) : null;
    const line = (liveLine !== null && liveLine > 0) ? liveLine : (saved !== null ? saved : 0);
    this.updateProgressBar(line, mdView.editor.lineCount());
  }

  updateProgressBar(curLine, totalLines) {
    const safeTotal = Math.max(1, Math.floor(Number(totalLines) || 1));
    const safeLine = Math.max(0, Math.min(safeTotal - 1, Math.floor(Number(curLine) || 0)));
    const denom = Math.max(1, safeTotal - 1);
    const pct = Math.max(0, Math.min(100, (safeLine / denom) * 100));
    this.progressCurLine = safeLine;
    this.progressTotalLines = safeTotal;
    this.progressPct = pct;
    if (!this.progressFillEl || !this.plugin.settings.progressBarEnabled) return;
    this.progressFillEl.style.height = `${pct.toFixed(1)}%`;
  }

  _getFileSet(mapObj, filePath) {
    if (!filePath) return new Set();
    const arr = mapObj && Array.isArray(mapObj[filePath]) ? mapObj[filePath] : [];
    return new Set(arr);
  }

  _saveFileSet(mapObj, filePath, setObj) {
    if (!filePath) return;
    const arr = Array.from(setObj);
    if (arr.length === 0) delete mapObj[filePath];
    else mapObj[filePath] = arr;
    this.plugin.saveSettings();
  }

  recomputeAndRender(scrollToActive = false) {
    if (!this.listContentEl) return;
    const s = this.plugin.settings;
    const lang = s.language || "fa";
    const filePath = this.currentFile ? this.currentFile.path : "";
    const collapsedSet = this._getFileSet(s.collapsedByFile, filePath);
    const studyingSet = this._getFileSet(s.studyingByFile, filePath);

    this.visibleItems = computeVisibleNodes(this.nodes, {
      enabledLevels: s.enabledLevels,
      searchQuery: this.searchQuery,
      normalizePersian: s.normalizePersian,
      focusMode: s.focusMode,
      activeIndex: this.activeIndex,
      collapsedSet,
      studyingSet,
      indentMode: s.indentMode
    });

    this.renderBreadcrumb();

    if (this.visibleItems.length === 0) {
      const msg = this.nodes.length === 0 ? t(lang, "emptyNoHeadings") : t(lang, "emptyNoMatch");
      this.renderEmptyState(msg);
      return;
    }

    this.lastVirtualRange = { start: -1, end: -1 };
    this._renderListItems(true);

    if (scrollToActive) {
      this._scrollOutlineToActive(false);
    }
  }

  renderEmptyState(message) {
    if (!this.listContentEl) return;
    this.listContentEl.empty();
    const el = this.listContentEl.createDiv({ cls: "sop-empty-state" });
    el.textContent = message;
  }

  renderBreadcrumb() {
    if (!this.breadcrumbEl) return;
    this.breadcrumbEl.empty();
    const lang = this.plugin.settings.language || "fa";
    if (!this.plugin.settings.showBreadcrumb) return;
    if (this.activeIndex < 0 || !this.nodes[this.activeIndex]) {
      this.breadcrumbEl.createSpan({ cls: "sop-bc-empty", text: t(lang, "breadcrumbEmpty") });
      return;
    }

    const chain = [];
    let cur = this.activeIndex;
    while (cur !== -1 && this.nodes[cur]) {
      chain.unshift(this.nodes[cur]);
      cur = this.nodes[cur].parentIndex;
    }

    chain.forEach((node, idx) => {
      if (idx > 0) this.breadcrumbEl.createSpan({ cls: "sop-bc-sep", text: "›" });
      const fullLabel = `${node.text} (${t(lang, "linePrefix")} ${node.line + 1})`;
      const s = this.plugin.settings;
      const customLevelColor = (s.useCustomLevelColors && s.levelColors && s.levelColors[node.level]) || "";
      const btn = this.breadcrumbEl.createEl("button", {
        cls: "sop-bc-item" + (idx === chain.length - 1 ? " is-current" : "") + (customLevelColor ? " has-level-color" : ""),
        text: node.text
      });
      if (chain.length > 0) {
        const sharePct = Math.max(12, Math.floor(100 / chain.length));
        btn.style.flexBasis = `${sharePct}%`;
      }
      if (customLevelColor) {
        btn.style.setProperty("--sop-level-color", customLevelColor);
      }
      btn.setAttribute("dir", "auto");
      btn.title = fullLabel;
      btn.addEventListener("mouseenter", () => this._showTooltip(btn, fullLabel));
      btn.addEventListener("mouseleave", () => this._hideTooltip());
      btn.addEventListener("click", () => this.jumpToNode(node.index));
    });

    requestAnimationFrame(() => {
      if (!this.breadcrumbEl) return;
      const isRtl = this.breadcrumbEl.getAttribute("dir") === "rtl";
      this.breadcrumbEl.scrollLeft = isRtl ? -this.breadcrumbEl.scrollWidth : this.breadcrumbEl.scrollWidth;
    });
  }

  _bindBreadcrumbWheel() {
    this.breadcrumbEl.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        this.breadcrumbEl.scrollLeft += e.deltaY;
      }
    }, { passive: false });
  }

  _useVirtualScrolling() {
    const s = this.plugin.settings;
    const threshold = s.textWrap ? this.virtualThresholdWrap : this.virtualThresholdNormal;
    return this.visibleItems.length > threshold;
  }

  _getEstimatedRowHeight() {
    const s = this.plugin.settings;
    const base = (Number(s.rowHeight) || 28) + (Number(s.rowGap) || 2);
    return s.textWrap ? Math.max(base, 44) : base;
  }

  _renderListItems(force = false) {
    if (!this.listContentEl || this.visibleItems.length === 0) return;

    const useVirtual = this._useVirtualScrolling();
    const total = this.visibleItems.length;
    let start = 0;
    let end = total;
    let topPad = 0;
    let bottomPad = 0;

    if (useVirtual) {
      const estH = this._getEstimatedRowHeight();
      const scrollTop = this.listViewportEl.scrollTop || 0;
      const viewH = this.listViewportEl.clientHeight || 500;
      start = Math.max(0, Math.floor(scrollTop / estH) - this.virtualOverscan);
      end = Math.min(total, Math.ceil((scrollTop + viewH) / estH) + this.virtualOverscan);
      if (!force && start === this.lastVirtualRange.start && end === this.lastVirtualRange.end) return;
      this.lastVirtualRange = { start, end };
      topPad = start * estH;
      bottomPad = Math.max(0, (total - end) * estH);
    }

    const frag = document.createDocumentFragment();
    if (topPad > 0) {
      const topSpacer = document.createElement("div");
      topSpacer.className = "sop-virtual-spacer";
      topSpacer.style.height = `${topPad}px`;
      frag.appendChild(topSpacer);
    }

    const s = this.plugin.settings;
    for (let vIdx = start; vIdx < end; vIdx++) {
      frag.appendChild(this._buildRowElement(this.visibleItems[vIdx], vIdx, s));
    }

    if (bottomPad > 0) {
      const botSpacer = document.createElement("div");
      botSpacer.className = "sop-virtual-spacer";
      botSpacer.style.height = `${bottomPad}px`;
      frag.appendChild(botSpacer);
    }

    this.listContentEl.empty();
    this.listContentEl.appendChild(frag);
  }

  _buildRowElement(item, vIdx, s) {
    const node = item.node;
    const row = document.createElement("div");
    row.className = "sop-row";
    row.dataset.index = String(item.index);
    row.dataset.vindex = String(vIdx);
    row.dataset.level = String(node.level);

    if (item.isActive) row.classList.add("is-active");
    if (item.isInActivePath) row.classList.add("is-active-path");
    if (this.selectedIndices.has(item.index)) row.classList.add("is-selected");
    if (item.isSearchMatch) row.classList.add("is-search-match");
    if (s.showDividers) row.classList.add("has-divider");

    const step = Number(s.indentStep) || 14;
    const indentPx = item.indentLevel * step;
    row.style.setProperty("--sop-row-indent", `${indentPx}px`);

    const fontSize = s.fontSizeMode === "progressive"
      ? computeProgressiveValue(node.level, s.fontSizeMin, s.fontSizeMax)
      : s.fontSizeUniform;
    const rawWeight = s.fontWeightMode === "progressive"
      ? Math.round(computeProgressiveValue(node.level, s.fontWeightMin, s.fontWeightMax))
      : Number(s.fontWeightUniform);
    const fontWeight = Math.min(900, Math.max(100, rawWeight || 400));

    row.style.fontSize = `${fontSize.toFixed(1)}px`;
    row.style.setProperty("--sop-row-weight", String(fontWeight));
    row.style.fontWeight = String(fontWeight);
    row.style.fontVariationSettings = `"wght" ${fontWeight}`;

    if (s.useCustomLevelColors && s.levelColors && s.levelColors[node.level]) {
      row.style.setProperty("--sop-level-color", s.levelColors[node.level]);
      row.classList.add("has-level-color");
    }

    const hasGuides = (s.showIndentGuides || s.appearancePreset === "fine-guides") && item.indentLevel > 0;
    const hasActiveConnector = s.highlightActiveBranchGuide && (
      item.activeTrunkFullCols.size > 0 ||
      item.activeTrunkBottomCol !== -1 ||
      item.activeTrunkTopCol !== -1 ||
      item.activeElbow !== null
    );

    if (hasGuides || hasActiveConnector) {
      const guidesEl = document.createElement("div");
      guidesEl.className = "sop-guides";

      if (hasGuides) {
        for (let g = 0; g < item.indentLevel; g++) {
          const line = document.createElement("span");
          line.className = "sop-guide-line";
          const guideOffset = g * step + 7;
          line.style.setProperty("--sop-g-offset", `${guideOffset}px`);
          guidesEl.appendChild(line);
        }
      }

      if (hasActiveConnector) {
        for (const col of item.activeTrunkFullCols) {
          const seg = document.createElement("span");
          seg.className = "sop-active-trunk sop-active-trunk-full";
          seg.style.setProperty("--sop-g-offset", `${col * step + 7}px`);
          guidesEl.appendChild(seg);
        }
        const lineW = Math.max(0.5, Number(s.activeBranchGuideWidth) || 2);
        const hasRoundedElbow = Boolean(item.activeElbow && item.activeTrunkTopCol === item.activeElbow.fromCol);
        const hasSCurveTurnDown = Boolean(
          item.activeElbow &&
          item.activeTrunkBottomCol !== -1 &&
          item.activeElbow.toCol > item.activeElbow.fromCol
        );

        if (item.activeTrunkTopCol !== -1 && !hasRoundedElbow) {
          const seg = document.createElement("span");
          seg.className = "sop-active-trunk sop-active-trunk-top";
          seg.style.setProperty("--sop-g-offset", `${item.activeTrunkTopCol * step + 7}px`);
          guidesEl.appendChild(seg);
        }
        if (item.activeTrunkBottomCol !== -1 && !hasSCurveTurnDown) {
          const seg = document.createElement("span");
          seg.className = "sop-active-trunk sop-active-trunk-bottom";
          seg.style.setProperty("--sop-g-offset", `${item.activeTrunkBottomCol * step + 7}px`);
          guidesEl.appendChild(seg);
        }
        if (item.activeElbow) {
          const startOff = item.activeElbow.fromCol * step + 7;
          const toOff = item.activeElbow.toCol * step + 7;
          const edgeGap = Number(s.markerEdgeGap) || 4;

          if (hasSCurveTurnDown) {
            const spanW = Math.max(8, toOff - startOff);
            const midOff = startOff + spanW / 2;

            const elb = document.createElement("span");
            elb.className = hasRoundedElbow ? "sop-active-elbow-rounded" : "sop-active-elbow";
            elb.style.setProperty("--sop-g-offset", `${startOff}px`);
            elb.style.setProperty("--sop-elbow-w", `${midOff - startOff + lineW * 0.5}px`);
            guidesEl.appendChild(elb);

            const turnDown = document.createElement("span");
            turnDown.className = "sop-active-trunk-turn-down";
            turnDown.style.setProperty("--sop-turn-offset", `${midOff}px`);
            turnDown.style.setProperty("--sop-turn-w", `${toOff - midOff + lineW}px`);
            guidesEl.appendChild(turnDown);
          } else {
            const elb = document.createElement("span");
            elb.className = hasRoundedElbow ? "sop-active-elbow-rounded" : "sop-active-elbow";
            const endOff = Math.max(startOff + 8, item.activeElbow.toCol * step + edgeGap + 2);
            elb.style.setProperty("--sop-g-offset", `${startOff}px`);
            elb.style.setProperty("--sop-elbow-w", `${endOff - startOff}px`);
            guidesEl.appendChild(elb);
          }
        }
      }

      row.appendChild(guidesEl);
    }

    const inner = document.createElement("div");
    inner.className = "sop-row-inner";

    if (s.dragHandlesEnabled) {
      const handle = document.createElement("span");
      handle.className = "sop-drag-handle";
      handle.textContent = "⋮⋮";
      inner.appendChild(handle);
    }

    if (s.markerType !== "none") {
      const marker = document.createElement("span");
      const markerStyle = HEADING_MARKER_STYLES.some(style => style.id === s.headingMarkerStyle)
        ? s.headingMarkerStyle
        : "classic";
      marker.className = `sop-marker sop-marker-${s.markerType} sop-marker-style-${markerStyle}`;
      marker.style.setProperty("--sop-marker-size", `${Math.max(14, 26 - ((node.level - 1) * 2))}px`);
      const markerColor = s.useCustomMarkerColors
        ? ((s.markerLevelColors && s.markerLevelColors[node.level]) || "var(--sop-accent)")
        : (s.useCustomLevelColors && s.levelColors && s.levelColors[node.level]
            ? s.levelColors[node.level]
            : "var(--sop-accent)");
      marker.style.setProperty("--sop-marker-color", markerColor);
      if (s.markerType === "number") {
        const markerNumLang = getMarkerNumberLang(s);
        const numSpan = document.createElement("span");
        numSpan.className = "sop-marker-num";
        numSpan.textContent = formatMarkerLevel(node.level, markerStyle, markerNumLang);
        marker.appendChild(numSpan);

        if (item.hasChildren) {
          marker.classList.add("has-children", item.isCollapsed ? "is-collapsed" : "is-expanded");
          marker.dataset.action = "toggle-branch";
          marker.setAttribute("role", "button");
          marker.tabIndex = 0;
          marker.setAttribute("aria-expanded", String(!item.isCollapsed));
          marker.setAttribute("aria-label", s.language === "en"
            ? `H${localizeLevelNumber(node.level, markerNumLang)}, ${item.isCollapsed ? "collapsed" : "expanded"}`
            : `H${localizeLevelNumber(node.level, markerNumLang)}, ${item.isCollapsed ? "بسته" : "باز"}`);
          marker.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              marker.click();
            }
          });
          if (markerStyle !== "drop-tree") {
            const badge = document.createElement("span");
            badge.className = "sop-marker-badge";
            badge.textContent = item.isCollapsed ? "+" : "−";
            marker.appendChild(badge);
          }
        }
      } else if (s.markerType === "bullet") {
        marker.textContent = "•";
      } else if (s.markerType === "arrow") {
        marker.textContent = "›";
      }
      inner.appendChild(marker);
    }

    if (item.hasChildren && s.markerType !== "number") {
      const toggle = document.createElement("button");
      toggle.className = "sop-branch-toggle" + (item.isCollapsed ? " is-collapsed" : " is-expanded");
      toggle.textContent = item.isCollapsed ? "+" : "−";
      toggle.dataset.action = "toggle-branch";
      inner.appendChild(toggle);
    }

    const textEl = document.createElement("span");
    textEl.className = "sop-row-text";
    textEl.setAttribute("dir", "auto");
    textEl.style.setProperty("font-weight", String(fontWeight), "important");
    textEl.style.setProperty("font-variation-settings", `"wght" ${fontWeight}`, "important");

    const displayText = node.text || "(تیتر خالی)";
    if (this.searchQuery && this.searchQuery.trim() && item.isSearchMatch) {
      renderHighlightedText(textEl, displayText, this.searchQuery, s.normalizePersian);
    } else {
      textEl.textContent = displayText;
    }
    inner.appendChild(textEl);

    row.appendChild(inner);

    if (s.showDividers) {
      const divEl = document.createElement("div");
      divEl.className = "sop-row-divider";
      row.appendChild(divEl);
    }

    return row;
  }

  _scrollOutlineToActive(force = false) {
    if (!this.listViewportEl || this.activeIndex < 0) return;
    if (!force && !this.plugin.settings.autoScroll) return;

    const vIdx = this.visibleItems.findIndex(v => v.index === this.activeIndex);
    if (vIdx === -1) return;

    const estH = this._getEstimatedRowHeight();
    const viewH = this.listViewportEl.clientHeight || 400;
    const targetTop = Math.max(0, vIdx * estH - viewH / 2 + estH / 2);

    this.listViewportEl.scrollTo({
      top: targetTop,
      behavior: this.plugin.settings.smoothScroll ? "smooth" : "auto"
    });

    if (this._useVirtualScrolling()) {
      requestAnimationFrame(() => this._renderListItems(true));
    }
  }

  _bindDelegatedListEvents() {
    this.listViewportEl.addEventListener("scroll", () => {
      if (!this._useVirtualScrolling()) return;
      if (this.rafRenderId) return;
      this.rafRenderId = requestAnimationFrame(() => {
        this.rafRenderId = null;
        this._renderListItems(false);
      });
    }, { passive: true });

    this.listContentEl.addEventListener("pointerdown", (e) => {
      const handle = e.target.closest(".sop-drag-handle");
      if (!handle) return;
      const row = handle.closest(".sop-row");
      if (!row) return;
      const sourceIdx = parseInt(row.dataset.index, 10);
      if (isNaN(sourceIdx)) return;

      e.preventDefault();
      e.stopPropagation();

      const sourceIndices = (this.selectedIndices.has(sourceIdx) && this.selectedIndices.size > 1)
        ? Array.from(this.selectedIndices)
        : [sourceIdx];

      const startY = e.clientY;
      let dragging = false;
      let ghost = null;
      let dropTargetIdx = -1;
      let dropAfter = false;

      const onMove = (mv) => {
        if (!dragging && Math.abs(mv.clientY - startY) < 5) return;
        if (!dragging) {
          dragging = true;
          row.classList.add("is-dragging");
          ghost = document.createElement("div");
          ghost.className = "sop-drag-ghost";
          ghost.textContent = sourceIndices.length > 1
            ? `${sourceIndices.length} تیتر`
            : (this.nodes[sourceIdx] ? this.nodes[sourceIdx].text : "");
          document.body.appendChild(ghost);
        }

        ghost.style.left = `${mv.clientX + 12}px`;
        ghost.style.top = `${mv.clientY - 12}px`;

        const vpRect = this.listViewportEl.getBoundingClientRect();
        if (mv.clientY < vpRect.top + 28) this.listViewportEl.scrollTop -= 10;
        else if (mv.clientY > vpRect.bottom - 28) this.listViewportEl.scrollTop += 10;

        const elUnder = document.elementFromPoint(mv.clientX, mv.clientY);
        const targetRow = elUnder ? elUnder.closest(".sop-row") : null;
        if (targetRow && this.listContentEl.contains(targetRow)) {
          const tIdx = parseInt(targetRow.dataset.index, 10);
          if (!isNaN(tIdx)) {
            const rRect = targetRow.getBoundingClientRect();
            const isAfter = (mv.clientY - rRect.top) > rRect.height / 2;
            dropTargetIdx = tIdx;
            dropAfter = isAfter;
            const lineY = (isAfter ? rRect.bottom : rRect.top) - vpRect.top + this.listViewportEl.scrollTop;
            this.dropLineEl.style.top = `${Math.round(lineY)}px`;
            this.dropLineEl.style.display = "block";
          }
        }
      };

      const onUp = async () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        row.classList.remove("is-dragging");
        this.dropLineEl.style.display = "none";
        if (ghost) ghost.remove();

        if (dragging && dropTargetIdx !== -1 && this.currentFile) {
          await this.plugin.moveHeadingSections(this.currentFile, this.nodes, sourceIndices, dropTargetIdx, dropAfter);
        }
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });

    this.listContentEl.addEventListener("click", (e) => {
      if (e.target.closest(".sop-drag-handle")) return;
      const row = e.target.closest(".sop-row");
      if (!row) return;
      const idx = parseInt(row.dataset.index, 10);
      if (isNaN(idx) || !this.nodes[idx]) return;

      const toggleBtn = e.target.closest("[data-action='toggle-branch']");
      if (toggleBtn) {
        e.stopPropagation();
        this._toggleBranch(idx);
        return;
      }

      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        if (this.selectedIndices.has(idx)) this.selectedIndices.delete(idx);
        else this.selectedIndices.add(idx);
        this.lastClickedIndex = idx;
        this._renderListItems(true);
        return;
      }

      if (e.shiftKey && this.lastClickedIndex !== -1) {
        e.preventDefault();
        const a = this.visibleItems.findIndex(v => v.index === this.lastClickedIndex);
        const b = this.visibleItems.findIndex(v => v.index === idx);
        if (a !== -1 && b !== -1) {
          const [lo, hi] = a < b ? [a, b] : [b, a];
          for (let k = lo; k <= hi; k++) this.selectedIndices.add(this.visibleItems[k].index);
          this._renderListItems(true);
          return;
        }
      }

      this.selectedIndices.clear();
      this.lastClickedIndex = idx;
      this.jumpToNode(idx);
    });

    this.listContentEl.addEventListener("contextmenu", (e) => {
      const row = e.target.closest(".sop-row");
      if (!row) return;
      e.preventDefault();
      e.stopPropagation();

      const idx = parseInt(row.dataset.index, 10);
      if (isNaN(idx) || !this.nodes[idx]) return;

      if (!this.selectedIndices.has(idx)) {
        this.selectedIndices.clear();
        this.selectedIndices.add(idx);
        this.lastClickedIndex = idx;
        this._renderListItems(true);
      }

      const targetIndices = Array.from(this.selectedIndices).sort((a, b) => a - b);
      this.openFloatingMenuForIndices(targetIndices, row.getBoundingClientRect(), this.rootEl.getBoundingClientRect());
    });

    this.listContentEl.addEventListener("mouseover", (e) => {
      const row = e.target.closest(".sop-row");
      if (!row) return;
      const idx = parseInt(row.dataset.index, 10);
      const node = this.nodes[idx];
      if (!node) return;
      const s = this.plugin.settings;
      const lang = s.language || "fa";

      if (!Platform.isMobile && s.ctrlHoverPreview && (e.ctrlKey || e.metaKey) && this.currentFile) {
        this._hideTooltip();
        const linktext = `${this.currentFile.path}#${node.rawHeading}`;
        this.app.workspace.trigger("hover-link", {
          event: e,
          source: VIEW_TYPE_SUPER_OUTLINE,
          hoverParent: this,
          targetEl: row,
          linktext,
          sourcePath: this.currentFile.path
        });
        return;
      }

      if (s.hoverTooltip) {
        const lineLabel = `${t(lang, "linePrefix")} ${node.line + 1}`;
        const text = s.textWrap ? lineLabel : `${node.text}\n${lineLabel}`;
        this._showTooltip(row, text);
      }
    });

    this.listContentEl.addEventListener("mouseout", (e) => {
      if (!e.relatedTarget || !this.listContentEl.contains(e.relatedTarget) || !e.relatedTarget.closest(".sop-row")) {
        this._hideTooltip();
      }
    });

    this.listViewportEl.addEventListener("wheel", (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const s = this.plugin.settings;
      if (e.target && e.target.closest && e.target.closest(".sop-marker-number")) {
        const mDelta = e.deltaY < 0 ? 0.05 : -0.05;
        const curScale = Number(s.markerNumberScale) || 1;
        s.markerNumberScale = Math.max(0.5, Math.min(2.0, Number((curScale + mDelta).toFixed(2))));
        this.rootEl.style.setProperty("--sop-marker-num-scale", String(s.markerNumberScale));
        this.plugin.saveSettings();
        return;
      }
      const delta = e.deltaY < 0 ? 0.5 : -0.5;
      if (s.fontSizeMode === "uniform") {
        s.fontSizeUniform = Math.max(9, Math.min(24, Number((s.fontSizeUniform + delta).toFixed(1))));
      } else {
        s.fontSizeMax = Math.max(10, Math.min(26, Number((s.fontSizeMax + delta).toFixed(1))));
        s.fontSizeMin = Math.max(8, Math.min(s.fontSizeMax, Number((s.fontSizeMin + delta).toFixed(1))));
      }
      this.plugin.saveSettings();
      this._renderListItems(true);
    }, { passive: false });
  }

  _toggleBranch(idx) {
    const node = this.nodes[idx];
    if (!node || !this.currentFile) return;
    const s = this.plugin.settings;
    const path = this.currentFile.path;
    const collapsedSet = this._getFileSet(s.collapsedByFile, path);
    const studyingSet = this._getFileSet(s.studyingByFile, path);

    const visibleItem = this.visibleItems.find(v => v.index === idx);
    const currentlyCollapsed = visibleItem ? visibleItem.isCollapsed : collapsedSet.has(node.key);

    if (s.focusMode) {
      if (currentlyCollapsed) {
        collapsedSet.delete(node.key);
        studyingSet.add(node.key);
      } else {
        studyingSet.delete(node.key);
        collapsedSet.add(node.key);
      }
      this._saveFileSet(s.collapsedByFile, path, collapsedSet);
      this._saveFileSet(s.studyingByFile, path, studyingSet);
    } else {
      if (currentlyCollapsed) collapsedSet.delete(node.key);
      else collapsedSet.add(node.key);
      this._saveFileSet(s.collapsedByFile, path, collapsedSet);
    }

    this.recomputeAndRender(false);
  }

  jumpToNode(idx) {
    const node = this.nodes[idx];
    if (!node || !this.currentFile) return;

    this.suppressCursorSyncUntil = Date.now() + 450;
    this.activeIndex = idx;
    this.recomputeAndRender(false);
    this._jumpEditorToLine(node.line, true);
  }

  _jumpEditorToLine(line, allowFlash = true) {
    if (!this.currentFile) return;
    const mdView = this.plugin.getActiveMarkdownViewForFile(this.currentFile.path);
    if (!mdView) return;

    const isPreview = typeof mdView.getMode === "function" && mdView.getMode() === "preview";
    const totalLines = mdView.editor
      ? mdView.editor.lineCount()
      : Math.max(line + 1, (this.nodes.length ? this.nodes[this.nodes.length - 1].line + 2 : 1));
    const safeLine = Math.max(0, Math.min(line, Math.max(0, totalLines - 1)));
    const scrollBehavior = this.plugin.settings.smoothScroll ? "smooth" : "auto";

    if (isPreview) {
      if (mdView.previewMode && typeof mdView.previewMode.applyScroll === "function") {
        mdView.previewMode.applyScroll(safeLine);
      } else if (mdView.currentMode && typeof mdView.currentMode.applyScroll === "function") {
        mdView.currentMode.applyScroll(safeLine);
      } else if (mdView.leaf && typeof mdView.leaf.setEphemeralState === "function") {
        mdView.leaf.setEphemeralState({ line: safeLine });
      }
      this.updateProgressBar(safeLine, totalLines);
      this.plugin.positionManager.recordLine(this.currentFile.path, safeLine, true);

      const alignPreviewHeadingTop = () => {
        if (!mdView.containerEl) return false;
        const previewEl = mdView.containerEl.querySelector(".markdown-preview-view");
        if (!previewEl) return false;
        const headings = previewEl.querySelectorAll("h1, h2, h3, h4, h5, h6");
        if (!headings.length) return false;
        const node = this.nodes.find(n => n.line === safeLine);
        let targetH = null;
        if (node) {
          const normTarget = normalizePersian(node.text);
          targetH = Array.from(headings).find(h => {
            const hText = cleanHeadingText(h.textContent || "");
            return normalizePersian(hText) === normTarget;
          }) || headings[this.nodes.indexOf(node)] || null;
        }
        if (!targetH) return false;
        const pRect = previewEl.getBoundingClientRect();
        const hRect = targetH.getBoundingClientRect();
        const targetTop = Math.max(0, previewEl.scrollTop + (hRect.top - pRect.top) - 12);
        previewEl.scrollTo({ top: targetTop, behavior: scrollBehavior });
        return true;
      };

      requestAnimationFrame(() => {
        alignPreviewHeadingTop();
        window.setTimeout(() => alignPreviewHeadingTop(), 80);
      });

      if (Platform.isMobile && this.app.workspace.rightSplit) {
        this.app.workspace.rightSplit.collapse();
      }
      return;
    }

    if (!mdView.editor) return;
    const editor = mdView.editor;
    const lineText = editor.getLine(safeLine) || "";

    editor.setCursor({ line: safeLine, ch: lineText.length });

    const scrollToTopInEditor = () => {
      try {
        const cm = editor.cm;
        if (cm && cm.scrollDOM && cm.state && cm.state.doc && cm.lineBlockAt) {
          const lineInfo = cm.state.doc.line(Math.min(safeLine + 1, cm.state.doc.lines));
          const block = cm.lineBlockAt(lineInfo.from);
          const docOffset = cm.contentDOM
            ? (cm.contentDOM.getBoundingClientRect().top - cm.scrollDOM.getBoundingClientRect().top + cm.scrollDOM.scrollTop)
            : 0;
          const targetTop = Math.max(0, docOffset + block.top - 12);
          cm.scrollDOM.scrollTo({ top: targetTop, behavior: scrollBehavior });
          return true;
        }
      } catch (_) {}
      return false;
    };

    if (!scrollToTopInEditor()) {
      editor.scrollIntoView(
        { from: { line: safeLine, ch: 0 }, to: { line: safeLine, ch: lineText.length } },
        false
      );
    } else {
      requestAnimationFrame(() => {
        scrollToTopInEditor();
        window.setTimeout(() => scrollToTopInEditor(), 60);
      });
    }

    this.updateProgressBar(safeLine, editor.lineCount());
    this.plugin.positionManager.recordLine(this.currentFile.path, safeLine, true);

    if (allowFlash && !Platform.isMobile && this.plugin.settings.headingFlash) {
      editor.setSelection({ line: safeLine, ch: 0 }, { line: safeLine, ch: lineText.length });
      window.setTimeout(() => {
        try { editor.setCursor({ line: safeLine, ch: lineText.length }); } catch (_) {}
      }, 1200);
    }

    if (Platform.isMobile && this.app.workspace.rightSplit) {
      this.app.workspace.rightSplit.collapse();
    }
  }

  openFloatingMenuForIndices(indices, anchorRect, panelRect) {
    if (!this.currentFile || indices.length === 0) return;

    const getLevelSummary = (idxs) => {
      const lvls = Array.from(new Set(idxs.map(i => this.nodes[i] ? this.nodes[i].level : null).filter(Boolean))).sort();
      return lvls.map(l => `H${l}`).join("، ");
    };

    const targetLines = indices.map(i => this.nodes[i] ? this.nodes[i].line : -1).filter(l => l >= 0);

    this.plugin.floatingMenu.open({
      anchorRect,
      panelRect,
      headingCount: targetLines.length,
      levelSummary: getLevelSummary(indices),
      showSelectAll: true,
      onShiftLevel: async (delta) => await this.plugin.shiftHeadingLevelsByLines(this.currentFile, targetLines, delta),
      onSelectContent: async () => await this.plugin.selectHeadingSections(this.currentFile, this.nodes, indices),
      onCopyContent: async () => await this.plugin.copyHeadingSections(this.currentFile, this.nodes, indices),
      onCopyLinks: async () => await this.plugin.copyHeadingLinks(this.currentFile, this.nodes, indices),
      onCopyTree: async () => {
        const md = buildTreeMarkdown(indices, this.nodes);
        await navigator.clipboard.writeText(md);
        new Notice("درختواره تیتر(های) انتخابی کپی شد.");
      },
      onSelectAll: () => {
        this.selectedIndices.clear();
        for (const v of this.visibleItems) this.selectedIndices.add(v.index);
        this._renderListItems(true);
      }
    });
  }

  _showTooltipAtPoint(anchorEl, text, clientY = null) {
    this._hideTooltip();
    const tip = document.createElement("div");
    tip.className = "sop-tooltip";
    tip.setAttribute("dir", "auto");
    tip.textContent = text;
    document.body.appendChild(tip);
    this.tooltipEl = tip;

    const r = anchorEl.getBoundingClientRect();
    const tRect = tip.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.innerWidth - tRect.width - 8, r.left - tRect.width - 10 > 8 ? r.left - tRect.width - 10 : r.right + 10));
    const anchorY = (clientY !== null && Number.isFinite(clientY)) ? clientY : (r.top + r.height / 2);
    const top = Math.max(8, Math.min(window.innerHeight - tRect.height - 8, anchorY - tRect.height / 2));
    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
  }

  _showTooltip(anchorEl, text) {
    this._hideTooltip();
    const tip = document.createElement("div");
    tip.className = "sop-tooltip";
    tip.setAttribute("dir", "auto");
    tip.textContent = text;
    document.body.appendChild(tip);
    this.tooltipEl = tip;

    const r = anchorEl.getBoundingClientRect();
    const tRect = tip.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.innerWidth - tRect.width - 8, r.left - tRect.width - 8 > 8 ? r.left - tRect.width - 8 : r.right + 8));
    const top = Math.max(8, Math.min(window.innerHeight - tRect.height - 8, r.top + r.height / 2 - tRect.height / 2));
    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
  }

  _hideTooltip() {
    if (this.tooltipEl) {
      this.tooltipEl.remove();
      this.tooltipEl = null;
    }
  }
}

/* ============================================================================
 * 06. SuperOutlineSettingTab — Collapsible Sections (+ / -), Tooltips,
 *     Header (Emoji + Name + Version), Footer Credits & Email
 * ========================================================================== */

class SuperOutlineSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    this.expandedSections = new Set();
  }

  _getScrollContainer() {
    if (!this.containerEl) return null;
    return this.containerEl.closest(".vertical-tab-content") || this.containerEl.parentElement || this.containerEl;
  }

  _createSection(containerEl, id, titleText, tooltipText = "") {
    const isOpen = this.expandedSections.has(id);
    const section = containerEl.createDiv({
      cls: "sop-settings-section" + (isOpen ? " is-open" : "")
    });

    const header = section.createDiv({ cls: "sop-settings-section-header" });
    if (tooltipText) header.title = tooltipText;

    const toggleBtn = header.createSpan({
      cls: "sop-settings-section-toggle",
      text: isOpen ? "−" : "+"
    });

    header.createEl("h3", {
      cls: "sop-settings-section-title",
      text: titleText
    });

    const body = section.createDiv({ cls: "sop-settings-section-body" });
    body.style.display = isOpen ? "block" : "none";

    header.addEventListener("click", () => {
      const nextOpen = !this.expandedSections.has(id);
      if (nextOpen) this.expandedSections.add(id);
      else this.expandedSections.delete(id);
      section.classList.toggle("is-open", nextOpen);
      toggleBtn.textContent = nextOpen ? "−" : "+";
      body.style.display = nextOpen ? "block" : "none";
    });

    return body;
  }

  display() {
    const { containerEl } = this;
    const scroller = this._getScrollContainer();
    const prevScrollTop = scroller ? scroller.scrollTop : 0;

    containerEl.empty();
    containerEl.addClass("sop-settings-root");

    const s = this.plugin.settings;
    const lang = s.language || "fa";
    const isEn = lang === "en";
    const isAr = lang === "ar";
    containerEl.setAttribute("dir", isEn ? "ltr" : "rtl");

    const L = (fa, en, ar) => (isEn ? en : isAr ? ar : fa);

    // Top Hero: Emoji + Plugin Name + Version ONLY (credits moved to footer)
    const hero = containerEl.createDiv({ cls: "sop-settings-hero" });
    const titleBox = hero.createDiv({ cls: "sop-settings-hero-info" });
    const titleRow = titleBox.createDiv({ cls: "sop-settings-hero-title-row" });
    titleRow.createEl("h2", { text: "🗂️ Super Outline Plus (MH.zekavat)" });
    titleRow.createSpan({
      cls: "sop-version-badge",
      text: L(`نسخه ${PLUGIN_VERSION}`, `v${PLUGIN_VERSION}`, `الإصدار ${PLUGIN_VERSION}`)
    });

    const heroActions = hero.createDiv({ cls: "sop-settings-hero-actions" });

    const guideBtn = heroActions.createEl("button", {
      cls: "sop-btn-primary",
      text: L("📖 راهنمای کامل", "📖 Complete Guide", "📖 الدليل الشامل")
    });
    guideBtn.title = L("نمایش راهنمای کامل تمام قابلیت‌ها و تنظیمات", "Open complete plugin guide", "عرض الدليل الشامل");
    guideBtn.addEventListener("click", () => new GuideModal(this.app, this.plugin).open());

    const tourBtn = heroActions.createEl("button", {
      cls: "sop-btn-subtle",
      text: L("🎓 تور آموزش", "🎓 Guided Tour", "🎓 جولة تعليمية")
    });
    tourBtn.title = L("شروع تور تعاملی گام‌به‌گام برای کل پلاگین", "Start interactive step-by-step tour", "بدء جولة تفاعلية خطوة بخطوة");
    tourBtn.addEventListener("click", () => {
      if (this.plugin.app.setting) this.plugin.app.setting.close();
      this.plugin.startGuidedTour();
    });

    const liveCustomBtn = heroActions.createEl("button", {
      cls: "sop-btn-subtle",
      text: L("🎛️ چیدمان لغزان پنل", "🎛️ Live Panel Layout", "🎛️ تخصيص اللوحة")
    });
    liveCustomBtn.title = L("باز کردن حالت چیدمان لغزان و گروه‌های تو در تو در پنل", "Open live drag-and-drop panel layout editor", "فتح وضع التخصيص المباشر للوحة");
    liveCustomBtn.addEventListener("click", async () => {
      if (this.plugin.app.setting) this.plugin.app.setting.close();
      let v = this.plugin.getFirstOutlineView();
      if (!v) {
        await this.plugin.activateView();
        v = this.plugin.getFirstOutlineView();
      }
      if (v) v.toggleCustomizeMode(true);
    });

    // =========================================================================
    // SECTION 0: Language & Auto-Direction
    // =========================================================================
    const sec0 = this._createSection(
      containerEl,
      "sec0",
      L("۰. زبان پلاگین و جهت‌دهی خودکار", "0. Language & Auto-Direction", "٠. اللغة والاتجاه التلقائي"),
      L("تنظیم زبان رابط کاربری و تشخیص خودکار جهت یادداشت‌ها", "Configure UI language and auto-LTR detection", "إعداد لغة الواجهة والاتجاه التلقائي")
    );

    new Setting(sec0)
      .setName(L("زبان رابط کاربری پلاگین", "Plugin Interface Language", "لغة واجهة الإضافة"))
      .setDesc(L(
        "با انتخاب English کل پنل و تنظیمات به صورت خودکار چپ‌به‌راست (LTR) می‌شوند.",
        "Selecting English automatically switches the panel and settings to Left-to-Right (LTR).",
        "عند اختيار الإنجليزية تتحول اللوحة والإعدادات تلقائياً إلى اليسار لليمين."
      ))
      .addDropdown((dd) => {
        dd.addOption("fa", "فارسی (Persian)");
        dd.addOption("en", "English (Auto LTR)");
        dd.addOption("ar", "العربية (Arabic)");
        dd.setValue(lang);
        dd.onChange(async (val) => {
          s.language = val;
          s.direction = val === "en" ? "ltr" : "rtl";
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
          this.display();
        });
      });

    new Setting(sec0)
      .setName(L("جهت خودکار برای یادداشت‌های انگلیسی", "Auto-LTR for English Notes", "اتجاه تلقائي للملاحظات الإنجليزية"))
      .setDesc(L(
        "حتی وقتی زبان پلاگین فارسی یا عربی است، اگر متن و تیترهای یادداشت انگلیسی باشد لیست فهرست خودکار چپ‌به‌راست می‌شود.",
        "Automatically switches the outline list to LTR whenever the active note's headings are predominantly English.",
        "حتى عند استخدام العربية أو الفارسية، تتحول قائمة العناوين تلقائياً إلى LTR للملاحظات الإنجليزية."
      ))
      .addToggle((t) => {
        t.setValue(s.autoNoteDirection);
        t.onChange(async (val) => {
          s.autoNoteDirection = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        });
      });

    // =========================================================================
    // SECTION 1: 10 Suggested Themes & Colors
    // =========================================================================
    const sec1 = this._createSection(
      containerEl,
      "sec1",
      L("۱. تنظیمات پوسته (۱۰ پوسته پیشنهادی) و رنگ‌ها", "1. Themes (10 Readable Presets) & Colors", "١. السمات (١٠ سمات مقروءة) والألوان"),
      L("انتخاب پوسته خوانا، رنگ پس‌زمینه سفارشی و رنگ اختصاصی H1 تا H6", "Choose from 10 readable themes, custom background, and per-level colors", "اختر من بين ١٠ سمات مقروءة والألوان المخصصة")
    );

    new Setting(sec1)
      .setName(L("انتخاب پوسته فعال", "Active Theme", "السمة النشطة"))
      .setDesc(L(
        "تغییر پوسته هم از اینجا و هم از پنل راست (🎨 و ⚙️) قابل انجام است.",
        "Themes can be switched both here and directly from the right sidebar (🎨 & ⚙️).",
        "يمكن تغيير السمة من هنا ومن الشريط الجانبي الأيمن مباشرة."
      ))
      .addDropdown((dd) => {
        for (const th of Object.values(THEMES)) {
          const thName = isEn ? th.nameEn : isAr ? th.nameAr : th.name;
          dd.addOption(th.id, `${thName} (${th.fontName})`);
        }
        dd.setValue(s.theme);
        dd.onChange(async (val) => {
          s.theme = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
          this.display();
        });
      });

    new Setting(sec1)
      .setName(L("قالب کلی و سبک نمایش پنل", "Overall Panel Appearance", "المظهر العام للوحة"))
      .setDesc(L(
        "یکی از ۲۰ طرح تصویری را انتخاب کنید؛ هر طرح چیدمان بصری، خطوط، نشانگرها و میزان تأکید روی تیتر فعال را تغییر می‌دهد.",
        "Choose one of the 20 visual proposals. Each preset adjusts panel framing, dividers, markers, spacing, and active-heading emphasis.",
        "اختر أحد التصاميم العشرين لتغيير الإطارات والفواصل والمؤشرات والمسافات وإبراز العنوان النشط."
      ))
      .addDropdown((dd) => {
        dd.addOption("classic", L("قالب فعلی پلاگین", "Current Plugin Style", "النمط الحالي للإضافة"));
        for (const preset of APPEARANCE_PRESETS) {
          dd.addOption(preset.id, isEn ? preset.en : isAr ? preset.ar : preset.fa);
        }
        const validPreset = APPEARANCE_PRESETS.some(preset => preset.id === s.appearancePreset)
          ? s.appearancePreset
          : "classic";
        dd.setValue(validPreset);
        dd.onChange(async (val) => {
          s.appearancePreset = APPEARANCE_PRESETS.some(preset => preset.id === val) ? val : "classic";
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        });
      });

    const themeGrid = sec1.createDiv({ cls: "sop-theme-grid" });
    for (const th of Object.values(THEMES)) {
      const card = themeGrid.createDiv({
        cls: "sop-theme-card" + (s.theme === th.id ? " is-selected" : "")
      });
      card.title = th.description;
      const swatch = card.createDiv({ cls: "sop-theme-swatch" });
      swatch.style.background = th.swatch;
      const meta = card.createDiv({ cls: "sop-theme-meta" });
      meta.createDiv({ cls: "sop-theme-name", text: isEn ? th.nameEn : isAr ? th.nameAr : th.name });
      meta.createDiv({ cls: "sop-theme-font", text: `${L("فونت", "Font", "الخط")}: ${th.fontName}` });
      meta.createDiv({ cls: "sop-theme-desc", text: th.description });
      card.addEventListener("click", async () => {
        s.theme = th.id;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
        this.display();
      });
    }

    new Setting(sec1)
      .setName(L("حالت رنگ پس‌زمینه پنل", "Panel Background Mode", "خلفية اللوحة"))
      .addDropdown((dd) => {
        dd.addOption("theme", L("مطابق پوسته / شفاف", "Match Theme / Transparent", "مطابق للسمة / شفاف"));
        dd.addOption("custom", L("رنگ دلخواه با حافظه", "Custom Color + History", "لون مخصص مع سجل"));
        dd.setValue(s.panelBgMode);
        dd.onChange(async (val) => {
          s.panelBgMode = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
          this.display();
        });
      });

    if (s.panelBgMode === "custom") {
      const bgSetting = new Setting(sec1)
        .setName(L("رنگ پس‌زمینه سفارشی", "Custom Panel Background", "لون خلفية مخصص"))
        .addColorPicker((cp) => {
          cp.setValue(s.customPanelBg || "#1c2129");
          cp.onChange(async (val) => {
            s.customPanelBg = val;
            if (!Array.isArray(s.colorHistory)) s.colorHistory = [];
            s.colorHistory = [val, ...s.colorHistory.filter(c => c !== val)].slice(0, 8);
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
          });
        })
        .addButton((btn) => {
          btn.setButtonText(L("بازگشت به رنگ سیستم", "Reset to Theme", "استعادة لون السمة"));
          btn.onClick(async () => {
            s.panelBgMode = "theme";
            s.customPanelBg = "";
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
            this.display();
          });
        });

      if (Array.isArray(s.colorHistory) && s.colorHistory.length > 0) {
        const histRow = bgSetting.descEl.createDiv({ cls: "sop-color-history" });
        histRow.createSpan({ text: L("حافظه رنگ‌ها: ", "Color History: ", "سجل الألوان: ") });
        for (const c of s.colorHistory) {
          const chip = histRow.createEl("button", { cls: "sop-color-chip", title: c });
          chip.style.background = c;
          chip.addEventListener("click", async () => {
            s.customPanelBg = c;
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
            this.display();
          });
        }
      }
    }

    const lvlColorBlock = sec1.createDiv({ cls: "sop-sub-colors-block" });
    new Setting(lvlColorBlock)
      .setName(L("رنگ اختصاصی متن سطوح هیدینگ (H1 تا H6)", "Per-Level Heading Text Colors (H1–H6)", "ألوان مخصصة لنص كل مستوى (H1–H6)"))
      .setDesc(L(
        "با فعال کردن این گزینه می‌توانید برای هر سطح H1 تا H6 رنگ متن اختصاصی انتخاب کنید.",
        "Enable this to pick a custom text color for each heading level (H1–H6).",
        "فعّل هذا الخيار لاختيار لون نص مخصص لكل مستوى من H1 إلى H6."
      ))
      .addToggle((t) => {
        t.setValue(s.useCustomLevelColors);
        t.onChange(async (val) => {
          s.useCustomLevelColors = val;
          if (!s.levelColors) s.levelColors = {};
          if (val) {
            for (let lvl = 1; lvl <= 6; lvl++) {
              if (!s.levelColors[lvl]) s.levelColors[lvl] = DEFAULT_LEVEL_COLORS[lvl];
            }
          }
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
          this.display();
        });
      });

    if (s.useCustomLevelColors) {
      const lvlWrap = lvlColorBlock.createDiv({ cls: "sop-level-colors-grid" });
      for (let lvl = 1; lvl <= 6; lvl++) {
        const box = lvlWrap.createDiv({ cls: "sop-lvl-color-item" });
        box.createSpan({ text: `H${lvl}` });
        const inp = box.createEl("input", { type: "color" });
        inp.value = s.levelColors[lvl] || DEFAULT_LEVEL_COLORS[lvl];
        const applyLvlColor = debounce(async (val) => {
          s.levelColors[lvl] = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(false);
        }, 60);
        inp.addEventListener("input", () => applyLvlColor(inp.value));
        inp.addEventListener("change", async () => {
          applyLvlColor.cancel();
          s.levelColors[lvl] = inp.value;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(false);
        });
      }
      const resetLvlBtn = lvlWrap.createEl("button", { cls: "sop-btn-subtle", text: L("ریست", "Reset", "إعادة") });
      resetLvlBtn.addEventListener("click", async () => {
        s.levelColors = { ...DEFAULT_LEVEL_COLORS };
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(false);
        this.display();
      });
    }

    // =========================================================================
    // SECTION 2: Typography, Font Picker & Wrap
    // =========================================================================
    const sec2 = this._createSection(
      containerEl,
      "sec2",
      L("۲. انتخاب فونت، ضخامت VF و چندخطی هوشمند", "2. Font Picker, VF Weight & Smart Wrap", "٢. اختيار الخط، السمك والالتفاف الذكي"),
      L("تنظیم فونت، اندازه فونت، ضخامت متغیر VF از 100 تا 900 و نمایش چندخطی", "Configure font family, font size, VF weight (100–900), and smart wrap", "إعداد الخط والحجم والسمك المتغير والالتفاف")
    );

    new Setting(sec2)
      .setName(L("انتخاب فونت مد نظر (پشتیبانی از فونت‌های VF)", "Select Font (Variable Font / VF Supported)", "اختيار الخط المفضل (يدعم VF)"))
      .setDesc(L(
        "برای اعمال تغییرات دقیق ضخامت (مثل 450 یا 550)، یک فونت متغیر (VF) نصب‌شده روی سیستم مثل Vazirmatn VF یا Estedad VF انتخاب کنید.",
        "For continuous weight steps (e.g. 450, 550), select an installed Variable Font (VF) such as Vazirmatn VF or Inter Variable.",
        "للحصول على درجات سمك دقيقة، اختر خطاً متغيراً (VF) مثبتاً على جهازك."
      ))
      .addDropdown((dd) => {
        for (const fp of FONT_PRESETS) {
          dd.addOption(fp.id, fp.label);
        }
        dd.setValue(s.fontPreset || "theme");
        dd.onChange(async (val) => {
          const prevCustom = s.fontPreset === "custom";
          const nextCustom = val === "custom";
          s.fontPreset = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
          if (prevCustom !== nextCustom) this.display();
        });
      });

    if (s.fontPreset === "custom") {
      new Setting(sec2)
        .setName(L("نام فونت دلخواه", "Custom Font Family", "اسم الخط المخصص"))
        .setDesc(L("مثال: 'Vazirmatn VF', 'Estedad VF', 'IRANSansX'", "e.g. 'Inter Variable', 'JetBrains Mono', sans-serif", "مثال: 'Vazirmatn VF', 'Cairo', sans-serif"))
        .addText((txt) => {
          txt.setPlaceholder("'Vazirmatn VF', 'Vazirmatn', Tahoma, sans-serif");
          txt.setValue(s.customFontFamily);
          txt.onChange(async (val) => {
            s.customFontFamily = val;
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
          });
        });
    }

    new Setting(sec2)
      .setName(L("حالت اندازه فونت سطوح", "Heading Font Size Mode", "وضع حجم الخط"))
      .addDropdown((dd) => {
        dd.addOption("progressive", L("پله‌ای از H1 تا H6", "Progressive (H1→H6)", "تدريجي (H1→H6)"));
        dd.addOption("uniform", L("ثابت برای همه سطوح", "Uniform", "ثابت"));
        dd.setValue(s.fontSizeMode);
        dd.onChange(async (val) => {
          s.fontSizeMode = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
          this.display();
        });
      });

    if (s.fontSizeMode === "uniform") {
      this._addSliderSetting(sec2, L("اندازه فونت ثابت (px)", "Uniform Font Size (px)", "حجم الخط الثابت (px)"), "", s.fontSizeUniform, 10, 22, 0.5, async (v) => {
        s.fontSizeUniform = v;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      });
    } else {
      this._addSliderSetting(sec2, L("اندازه H1 (بزرگ‌ترین)", "H1 Font Size (Max)", "حجم H1"), "", s.fontSizeMax, 11, 24, 0.5, async (v) => {
        s.fontSizeMax = v;
        if (s.fontSizeMin > v) s.fontSizeMin = v;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      });
      this._addSliderSetting(sec2, L("اندازه H6 (کوچک‌ترین)", "H6 Font Size (Min)", "حجم H6"), "", s.fontSizeMin, 9, 20, 0.5, async (v) => {
        s.fontSizeMin = v;
        if (s.fontSizeMax < v) s.fontSizeMax = v;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      });
    }

    new Setting(sec2)
      .setName(L("حالت ضخامت فونت (VF 100–900)", "Font Weight Mode (VF 100–900)", "وضع سمك الخط"))
      .setDesc(L(
        "وزن عددی ۱۰۰ تا ۹۰۰ با محور wght فونت‌های متغیر هماهنگ می‌شود؛ فونت‌های معمولی نزدیک‌ترین وزن پشتیبانی‌شده را نمایش می‌دهند.",
        "Numeric weights map to the wght axis in variable fonts; static fonts use their nearest supported weight.",
        "تُطابق القيم العددية محور wght في الخطوط المتغيرة، وتستخدم الخطوط العادية أقرب وزن مدعوم."
      ))
      .addDropdown((dd) => {
        dd.addOption("progressive", L("پله‌ای (H1 ضخیم‌تر تا H6 نازک‌تر)", "Progressive (H1→H6)", "تدريجي (H1→H6)"));
        dd.addOption("uniform", L("ثابت برای همه سطوح", "Uniform", "ثابت"));
        dd.setValue(s.fontWeightMode);
        dd.onChange(async (val) => {
          s.fontWeightMode = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
          this.display();
        });
      });

    if (s.fontWeightMode === "uniform") {
      this._addSliderSetting(sec2, L("ضخامت فونت ثابت", "Uniform Font Weight", "السمك الثابت"), "", s.fontWeightUniform, 100, 900, 10, async (v) => {
        s.fontWeightUniform = v;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      });
    } else {
      this._addSliderSetting(sec2, L("ضخامت H1", "H1 Weight (Max)", "سمك H1"), "", s.fontWeightMax, 100, 900, 10, async (v) => {
        s.fontWeightMax = v;
        if (s.fontWeightMin > v) s.fontWeightMin = v;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      });
      this._addSliderSetting(sec2, L("ضخامت H6", "H6 Weight (Min)", "سمك H6"), "", s.fontWeightMin, 100, 900, 10, async (v) => {
        s.fontWeightMin = v;
        if (s.fontWeightMax < v) s.fontWeightMax = v;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      });
    }

    new Setting(sec2)
      .setName(L("نمایش چندخطی هوشمند با تراز دوطرفه (Wrap + Justify)", "Smart Multi-line Wrap (Justified)", "التفاف ذكي متعدد الأسطر (Justify)"))
      .setDesc(L(
        "تنها زمانی که تیتر طولانی باشد و در عرض پنل جا نشود به خط بعدی می‌رود و متن با تراز دوطرفه (Justify) نمایش داده می‌شود.",
        "Only wraps headings that exceed the panel width, aligned cleanly with text-justify.",
        "يلتف العنوان فقط إذا تجاوز عرض اللوحة مع محاذاة Justify."
      ))
      .addToggle((t) => {
        t.setValue(s.textWrap);
        t.onChange(async (val) => {
          s.textWrap = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        });
      });

    // =========================================================================
    // SECTION 3: Heading Markers (Style, Language, Number Size & Spacing)
    // =========================================================================
    const secMarkers = this._createSection(
      containerEl,
      "secMarkers",
      L("۳. نشانگر هیدینگ‌ها (نوع، سبک، زبان و اندازه اعداد)", "3. Heading Markers (Type, Style, Language & Size)", "٣. مؤشرات العناوين (النوع، النمط، اللغة والحجم)"),
      L("تمام تنظیمات مربوط به نشانگر هیدینگ‌ها، زبان اعداد و بزرگ و کوچک کردن اعداد داخل نشانگر", "All heading marker settings including style, digit language, and number scaling", "جميع إعدادات مؤشرات العناوين وحجم الأرقام")
    );

    new Setting(secMarkers)
      .setName(L("نوع نمایش نشانگر سطح", "Level Marker Type", "شكل مؤشر المستوى"))
      .addDropdown((dd) => {
        dd.addOption("number", L("عدد سطح (1–6) + بعلاوه/منها با فاصله داخل مربع", "Level Number (1–6) + Spaced +/− Inside Box", "رقم المستوى + مؤشر +/−"));
        dd.addOption("bullet", L("بولت (•)", "Bullet (•)", "نقطة (•)"));
        dd.addOption("arrow", L("فلش (›)", "Arrow (›)", "سهم (›)"));
        dd.addOption("none", L("بدون نشانگر", "None", "بدون"));
        dd.setValue(s.markerType);
        dd.onChange(async (val) => {
          s.markerType = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        });
      });

    new Setting(secMarkers)
      .setName(L("سبک نشانگر هیدینگ‌ها", "Heading Marker Style", "نمط مؤشرات العناوين"))
      .setDesc(L(
        "از بین ۱۱ طرح نشانگر انتخاب کنید. طرح قطره‌ای، شاخه‌های باز و بسته را با جهت قطره نشان می‌دهد و برای تیترهای بی‌فرزند دایره کامل می‌گذارد.",
        "Choose from 11 heading marker designs. The droplet style distinguishes expanded and collapsed branches by direction and uses a full circle for leaf headings.",
        "اختر من بين ١١ نمطاً. يميز نمط القطرة الفروع المفتوحة والمغلقة باتجاهها ويستخدم دائرة كاملة للعناوين بلا أبناء."
      ))
      .addDropdown((dd) => {
        for (const style of HEADING_MARKER_STYLES) {
          dd.addOption(style.id, isEn ? style.en : isAr ? style.ar : style.fa);
        }
        const validStyle = HEADING_MARKER_STYLES.some(style => style.id === s.headingMarkerStyle)
          ? s.headingMarkerStyle
          : "classic";
        dd.setValue(validStyle);
        dd.onChange(async (val) => {
          s.headingMarkerStyle = HEADING_MARKER_STYLES.some(style => style.id === val) ? val : "classic";
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        });
      });

    new Setting(secMarkers)
      .setName(L("زبان اعداد نشانگر هیدینگ‌ها", "Heading Marker Number Language", "لغة أرقام مؤشرات العناوين"))
      .setDesc(L(
        "انتخاب کنید اعداد داخل نشانگر هیدینگ‌ها به صورت فارسی (۱، ۲، ۳) یا انگلیسی (1, 2, 3) نمایش داده شوند.",
        "Choose whether heading level numbers display in Persian or English digits.",
        "اختر لغة عرض أرقام مستويات العناوين (فارسية أو إنجليزية)."
      ))
      .addDropdown((dd) => {
        dd.addOption("auto", L("خودکار (هماهنگ با زبان پنل)", "Auto (Follow UI Language)", "تلقائي"));
        dd.addOption("fa", "فارسی (۱، ۲، ۳...)");
        dd.addOption("en", "English (1, 2, 3...)");
        dd.addOption("ar", "العربية (١، ٢، ٣...)");
        dd.setValue(s.markerNumberLang || "auto");
        dd.onChange(async (val) => {
          s.markerNumberLang = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        });
      });

    const markerSizeSetting = new Setting(secMarkers)
      .setName(L("اندازه اعداد داخل نشانگر (+/- و اسکرول)", "Marker Number Size (+/- & Scroll)", "حجم أرقام المؤشر (+/- وتمرير)"))
      .setDesc(L(
        "با دکمه‌های + و −، اسلایدر، اسکرول موس روی همین کادر، یا Ctrl+اسکرول روی خود نشانگر در پنل راست اندازه را تغییر دهید (کلیک روی درصد = بازنشانی).",
        "Adjust with + / − buttons, slider, mouse wheel over this control, or Ctrl+Scroll over a marker in the panel (click % to reset).",
        "اضبط الحجم عبر أزرار + / − أو التمرير فوق هذا العنصر أو Ctrl+Scroll فوق المؤشر."
      ));

    const mCtrl = markerSizeSetting.controlEl.createDiv({ cls: "sop-settings-num-scale" });
    const mMinus = mCtrl.createEl("button", { cls: "sop-num-scale-btn", text: "−", type: "button" });
    const mSlider = mCtrl.createEl("input", { type: "range" });
    mSlider.min = "0.5";
    mSlider.max = "2.0";
    mSlider.step = "0.05";
    mSlider.value = String(Number(s.markerNumberScale) || 1);
    const mPlus = mCtrl.createEl("button", { cls: "sop-num-scale-btn", text: "+", type: "button" });
    const mVal = mCtrl.createSpan({ cls: "sop-num-scale-val" });
    const updateMVal = (v) => {
      mVal.textContent = `${Math.round(v * 100)}%`;
      mSlider.value = String(v);
    };
    updateMVal(Number(s.markerNumberScale) || 1);
    const applyMScale = async (nextVal) => {
      const clamped = Math.max(0.5, Math.min(2.0, Number(nextVal.toFixed(2))));
      s.markerNumberScale = clamped;
      updateMVal(clamped);
      await this.plugin.saveSettings();
      this.plugin.refreshAllViews(true);
    };
    mMinus.addEventListener("click", () => applyMScale((Number(s.markerNumberScale) || 1) - 0.05));
    mPlus.addEventListener("click", () => applyMScale((Number(s.markerNumberScale) || 1) + 0.05));
    mSlider.addEventListener("input", () => applyMScale(parseFloat(mSlider.value)));
    mVal.addEventListener("click", () => applyMScale(1.0));
    mCtrl.addEventListener("wheel", (e) => {
      e.preventDefault();
      e.stopPropagation();
      applyMScale((Number(s.markerNumberScale) || 1) + (e.deltaY < 0 ? 0.05 : -0.05));
    }, { passive: false });

    this._addSliderSetting(secMarkers, L("فاصله نشانگر از حاشیه (px)", "Marker Edge Gap (px)", "مسافة المؤشر من الحافة"), "", s.markerEdgeGap, 0, 16, 1, async (v) => {
      s.markerEdgeGap = v;
      await this.plugin.saveSettings();
      this.plugin.refreshAllViews(true);
    });

    this._addSliderSetting(secMarkers, L("فاصله نشانگر از متن (px)", "Marker Text Gap (px)", "مسافة المؤشر من النص"), "", s.markerTextGap, 2, 16, 1, async (v) => {
      s.markerTextGap = v;
      await this.plugin.saveSettings();
      this.plugin.refreshAllViews(true);
    });

    const markerColorBlock = secMarkers.createDiv({ cls: "sop-sub-colors-block" });
    new Setting(markerColorBlock)
      .setName(L("رنگ اختصاصی نشانگر سطح هیدینگ‌ها (جدا از رنگ متن)", "Custom Marker Colors (Separate from Text)", "ألوان مخصصة لمؤشرات المستويات (منفصلة عن النص)"))
      .setDesc(L(
        "با فعال کردن این گزینه می‌توانید رنگ نشانگر سطوح H1 تا H6 را کاملاً مستقل از رنگ متن هیدینگ‌ها تغییر دهید.",
        "When enabled, marker colors for H1–H6 are controlled independently from heading text colors.",
        "عند التفعيل يمكنك تغيير ألوان المؤشرات من H1 إلى H6 بشكل مستقل عن لون نص العناوين."
      ))
      .addToggle((t) => {
        t.setValue(s.useCustomMarkerColors);
        t.onChange(async (val) => {
          s.useCustomMarkerColors = val;
          if (!s.markerLevelColors) s.markerLevelColors = {};
          if (val) {
            for (let lvl = 1; lvl <= 6; lvl++) {
              if (!s.markerLevelColors[lvl]) s.markerLevelColors[lvl] = DEFAULT_LEVEL_COLORS[lvl];
            }
          }
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
          this.display();
        });
      });

    if (s.useCustomMarkerColors) {
      const mLvlWrap = markerColorBlock.createDiv({ cls: "sop-level-colors-grid" });
      for (let lvl = 1; lvl <= 6; lvl++) {
        const box = mLvlWrap.createDiv({ cls: "sop-lvl-color-item" });
        box.createSpan({ text: `H${lvl}` });
        const inp = box.createEl("input", { type: "color" });
        inp.value = (s.markerLevelColors && s.markerLevelColors[lvl]) || DEFAULT_LEVEL_COLORS[lvl];
        const applyMarkerColor = debounce(async (val) => {
          s.markerLevelColors[lvl] = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(false);
        }, 60);
        inp.addEventListener("input", () => applyMarkerColor(inp.value));
        inp.addEventListener("change", async () => {
          applyMarkerColor.cancel();
          s.markerLevelColors[lvl] = inp.value;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(false);
        });
      }
      const resetMLvlBtn = mLvlWrap.createEl("button", { cls: "sop-btn-subtle", text: L("ریست", "Reset", "إعادة") });
      resetMLvlBtn.addEventListener("click", async () => {
        s.markerLevelColors = { ...DEFAULT_LEVEL_COLORS };
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(false);
        this.display();
      });
    }

    // =========================================================================
    // SECTION 4: Structure, Directory Opus Active Branch Line & Dividers
    // =========================================================================
    const sec3 = this._createSection(
      containerEl,
      "sec3",
      L("۴. ساختار درختی، خط مسیر شاخه فعال و جداکننده‌ها", "4. Tree Structure, Active Branch Path & Dividers", "٤. الهيكل الشجري، مسار الفرع النشط والفواصل"),
      L("تنظیم تورفتگی، خط راهنمای شاخه فعال، جداکننده‌ها و نوار مطالعه", "Configure indentation, active branch line, dividers, and progress bar", "إعداد المسافة البادئة وخط الفرع النشط")
    );

    new Setting(sec3)
      .setName(L("حالت تورفتگی سطوح", "Indentation Mode", "وضع المسافة البادئة"))
      .addDropdown((dd) => {
        dd.addOption("compressed", L("هوشمند / فشرده (Compressed)", "Smart Compressed", "ذكي مضغوط"));
        dd.addOption("depth", L("بر اساس عمق واقعی درخت (Depth)", "True Tree Depth", "العمق الحقيقي"));
        dd.addOption("level", L("عادی (H1 تا H6)", "Normal Level (H1–H6)", "مستوى عادي"));
        dd.setValue(s.indentMode);
        dd.onChange(async (val) => {
          s.indentMode = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        });
      });

    this._addSliderSetting(sec3, L("مقدار تورفتگی هر سطح (px)", "Indent Step (px)", "مقدار الإزاحة (px)"), "", s.indentStep, 6, 32, 1, async (v) => {
      s.indentStep = v;
      await this.plugin.saveSettings();
      this.plugin.refreshAllViews(true);
    });

    this._addSliderSetting(sec3, L("ارتفاع سطر (px)", "Row Height (px)", "ارتفاع السطر (px)"), "", s.rowHeight, 20, 44, 1, async (v) => {
      s.rowHeight = v;
      await this.plugin.saveSettings();
      this.plugin.refreshAllViews(true);
    });

    this._addSliderSetting(sec3, L("فاصله بین سطور (px)", "Row Gap (px)", "المسافة بين الأسطر"), "", s.rowGap, 0, 12, 1, async (v) => {
      s.rowGap = v;
      await this.plugin.saveSettings();
      this.plugin.refreshAllViews(true);
    });

    this._addSliderSetting(sec3, L("حاشیه افقی دو طرف (px)", "Horizontal Padding (px)", "الحاشية الأفقية"), "", s.horizontalPadding, 0, 20, 1, async (v) => {
      s.horizontalPadding = v;
      await this.plugin.saveSettings();
      this.plugin.refreshAllViews(true);
    });

    this._addSliderSetting(sec3, L("شعاع گردی گوشه‌ها (px)", "Border Radius (px)", "استدارة الزوايا"), "", s.borderRadius, 0, 14, 1, async (v) => {
      s.borderRadius = v;
      await this.plugin.saveSettings();
      this.plugin.refreshAllViews(true);
    });

    new Setting(sec3)
      .setName(L("خط راهنمای پلکانی شاخه فعال (سبک Directory Opus)", "Stepped Active Branch Path (Directory Opus Style)", "خط مسار الفرع النشط المتدرج"))
      .setDesc(L(
        "یک خط متصل و پلکانی از تیتر ریشه تا تیتر فعال رسم می‌کند تا شاخه فعال فوراً قابل تشخیص باشد.",
        "Draws a continuous stepped connector line from the root heading down to the active heading.",
        "يرسم خطاً متدرجاً متصلاً من الجذر إلى العنوان النشط."
      ))
      .addToggle((t) => {
        t.setValue(s.highlightActiveBranchGuide);
        t.onChange(async (val) => {
          s.highlightActiveBranchGuide = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
          this.display();
        });
      });

    if (s.highlightActiveBranchGuide) {
      new Setting(sec3)
        .setName(L("رنگ نوار/خط شاخه فعال", "Active Branch Connector Color", "لون خط الفرع النشط"))
        .setDesc(L("رنگ دلخواه خود را برای خط مسیر شاخه فعال انتخاب کنید.", "Choose a custom color for the stepped active branch line.", "اختر لوناً مخصصاً لخط الفرع النشط."))
        .addColorPicker((cp) => {
          cp.setValue(s.activeBranchGuideColor || "#d97706");
          cp.onChange(async (val) => {
            s.activeBranchGuideColor = val;
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
          });
        })
        .addButton((btn) => {
          btn.setButtonText(L("پیش‌فرض پوسته", "Theme Default", "افتراضي السمة"));
          btn.onClick(async () => {
            s.activeBranchGuideColor = "";
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
            this.display();
          });
        });

      this._addSliderSetting(
        sec3,
        L("ضخامت خط راهنمای پلکانی شاخه فعال (px)", "Active Branch Guide Thickness (px)", "سمك خط الفرع النشط المتدرج (px)"),
        L("با این اسلایدر می‌توانید خط راهنمای پلکانی شاخه فعال را نازک‌تر یا کلفت‌تر کنید.", "Adjust the thickness of the stepped active branch connector line.", "تحكم في سمك خط الفرع النشط المتدرج."),
        Number(s.activeBranchGuideWidth) || 2,
        0.5,
        8,
        0.5,
        async (v) => {
          s.activeBranchGuideWidth = v;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        }
      );
    }

    new Setting(sec3)
      .setName(L("خطوط راهنمای فرزندان (Indent Guides)", "Show Indent Guides", "إظهار خطوط الإرشاد"))
      .addToggle((t) => {
        t.setValue(s.showIndentGuides);
        t.onChange(async (val) => {
          s.showIndentGuides = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
          this.display();
        });
      });

    if (s.showIndentGuides) {
      this._addSliderSetting(sec3, L("ضخامت خط راهنما (px)", "Guide Width (px)", "سمك خط الإرشاد"), "", s.guideWidth, 1, 3, 0.5, async (v) => {
        s.guideWidth = v;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      });
      this._addSliderSetting(sec3, L("شفافیت خط راهنما", "Guide Opacity", "شفافية خط الإرشاد"), "", s.guideOpacity, 0.05, 0.9, 0.05, async (v) => {
        s.guideOpacity = v;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      });
    }

    new Setting(sec3)
      .setName(L("خط جداکننده بین سطور (هماهنگ با تورفتگی)", "Indented Row Dividers", "فواصل الأسطر المتدرجة"))
      .addToggle((t) => {
        t.setValue(s.showDividers);
        t.onChange(async (val) => {
          s.showDividers = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
          this.display();
        });
      });

    if (s.showDividers) {
      this._addSliderSetting(sec3, L("طول خط جداکننده (%)", "Divider Length (%)", "طول الفاصل (%)"), "", s.dividerLength, 20, 100, 5, async (v) => {
        s.dividerLength = v;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      });
      this._addSliderSetting(sec3, L("ضخامت خط جداکننده (px)", "Divider Thickness (px)", "سمك الفاصل"), "", s.dividerThickness, 0.5, 3, 0.5, async (v) => {
        s.dividerThickness = v;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      });
      this._addSliderSetting(sec3, L("شفافیت خط جداکننده", "Divider Opacity", "شفافية الفاصل"), "", s.dividerOpacity, 0.04, 0.6, 0.02, async (v) => {
        s.dividerOpacity = v;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      });
    }

    new Setting(sec3)
      .setName(L("سبک نمایش هیدینگ فعال", "Active Heading Style", "نمط العنوان النشط"))
      .addDropdown((dd) => {
        dd.addOption("accent-bar", L("نوار کناری رنگی + پس‌زمینه", "Accent Bar + Soft Bg", "شريط جانبي + خلفية"));
        dd.addOption("soft-bg", L("فقط پس‌زمینه ملایم", "Soft Background Only", "خلفية ناعمة فقط"));
        dd.addOption("outline", L("کادر دور سطر فعال", "Outline Border", "إطار محيط"));
        dd.addOption("bold-only", L("فقط رنگ و ضخامت متن", "Bold & Color Only", "لون وسمك فقط"));
        dd.setValue(s.activeHeadingStyle);
        dd.onChange(async (val) => {
          s.activeHeadingStyle = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        });
      });

    new Setting(sec3)
      .setName(L("نوار پیمایش مطالعه (Progress Bar)", "Reading Progress Bar", "شريط تقدم القراءة"))
      .addToggle((t) => {
        t.setValue(s.progressBarEnabled);
        t.onChange(async (val) => {
          s.progressBarEnabled = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
          this.display();
        });
      });

    if (s.progressBarEnabled) {
      this._addSliderSetting(sec3, L("ضخامت نوار مطالعه (px)", "Progress Bar Width (px)", "سمك شريط التقدم"), "", s.progressBarWidth, 2, 10, 1, async (v) => {
        s.progressBarWidth = v;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      });
      new Setting(sec3)
        .setName(L("شکل نوار مطالعه", "Progress Bar Shape", "شكل شريط التقدم"))
        .addDropdown((dd) => {
          dd.addOption("flat", L("Flat (تخت / گوشه‌تیز)", "Flat (Sharp corners)", "Flat (مسطح)"));
          dd.addOption("rounded", L("Rounded (گرد ملایم)", "Rounded (Soft corners)", "Rounded (دائري خفيف)"));
          dd.addOption("pill", L("Pill (کپسولی کاملاً گرد)", "Pill (Full capsule)", "Pill (كبسولة كاملة)"));
          dd.setValue(s.progressBarShape);
          dd.onChange(async (val) => {
            s.progressBarShape = val;
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
          });
        });
      new Setting(sec3)
        .setName(L("رنگ نوار مطالعه", "Progress Bar Color", "لون شريط التقدم"))
        .addColorPicker((cp) => {
          cp.setValue(s.progressBarColor || "#3b82f6");
          cp.onChange(async (val) => {
            s.progressBarColor = val;
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
          });
        })
        .addButton((btn) => {
          btn.setButtonText(L("پیش‌فرض", "Reset", "إعادة"));
          btn.onClick(async () => {
            s.progressBarColor = "";
            await this.plugin.saveSettings();
            this.plugin.refreshAllViews(true);
            this.display();
          });
        });
    }

    new Setting(sec3)
      .setName(L("قابلیت کشیدن آزادانه لبه پنل", "Allow Flexible Panel Resize", "السماح بتغيير عرض اللوحة بحرية"))
      .addToggle((t) => {
        t.setValue(s.allowFlexibleResize);
        t.onChange(async (val) => {
          s.allowFlexibleResize = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        });
      });

    // =========================================================================
    // SECTION 4: Panel Layout, Nested Groups, Export / Import / Default
    // =========================================================================
    const sec4 = this._createSection(
      containerEl,
      "sec4",
      L("۵. شخصی‌سازی لغزان پنل، مقیاس منوهای بالا و گروه‌های تو در تو", "5. Live Panel Layout, Top Menu Scale & Nested Groups", "٥. تخصيص اللوحة، مقياس القوائم والمجموعات"),
      L("مدیریت چیدمان ابزارها بین نوار بالا، ذیل فلش جستجو، ذیل چرخ‌دنده و گروه‌های تو در تو", "Manage toolbar layout, gear/drawer placement, nested groups, and JSON export", "إدارة تخطيط الأدوات والمجموعات المتداخلة")
    );

    new Setting(sec4)
      .setName(L("مدیریت چیدمان ابزارهای پنل", "Toolbar Layout Management", "إدارة تخطيط أزرار اللوحة"))
      .setDesc(L(
        "در حالت چیدمان لغزان می‌توانید ابزارها را ذیل کلید چرخ‌دنده (⚙️) یا ذیل فلش کنار جستجو (›) ببرید، یا گروه‌های تو در تو (+ / −) بسازید.",
        "In Live Layout mode, drag widgets under the Gear menu (⚙️), under the Search arrow (›), or inside collapsible nested groups (+ / −).",
        "في وضع التخصيص المباشر يمكنك وضع الأدوات تحت الترس أو السهم أو داخل مجموعات متداخلة."
      ))
      .addButton((btn) => {
        btn.setButtonText(L("💾 ذخیره به‌عنوان پیش‌فرض", "💾 Set as Default", "💾 حفظ كافتراضي"));
        btn.onClick(async () => {
          s.userDefaultToolbarLayout = s.toolbarLayout.map(x => ({ ...x }));
          await this.plugin.saveSettings();
          new Notice(L("چیدمان فعلی به‌عنوان پیش‌فرض شما ذخیره شد.", "Saved as your default layout!", "تم الحفظ كافتراضي!"));
        });
      })
      .addButton((btn) => {
        btn.setButtonText(L("📤 خروجی", "📤 Export", "📤 تصدير"));
        btn.onClick(() => new LayoutExportImportModal(this.app, this.plugin, "export").open());
      })
      .addButton((btn) => {
        btn.setButtonText(L("📥 وارد کردن", "📥 Import", "📥 استيراد"));
        btn.onClick(() => new LayoutExportImportModal(this.app, this.plugin, "import").open());
      });

    this._addSliderSetting(
      sec4,
      L("مقیاس منوهای بالایی پنل (یا Ctrl+اسکرول روی منوهای بالا)", "Top Menus Scale (or Ctrl+Scroll on Top Menus)", "مقياس القوائم العلوية (أو Ctrl+Scroll)"),
      L("وقتی نشانگر موس روی منوهای بالای پنل سمت راست است، با گرفتن Ctrl و اسکرول کردن می‌توانید مقیاس آن را تغییر دهید.", "Hold Ctrl and scroll while hovering over the top menus of the right panel to zoom them independently.", "مرر مع الضغط على Ctrl فوق القوائم العلوية لتكبيرها أو تصغيرها."),
      Number(s.topMenuScale) || 1,
      0.7,
      1.6,
      0.05,
      async (v) => {
        s.topMenuScale = v;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      }
    );

    this._addSliderSetting(
      sec4,
      L("مقیاس منوهای پایینی پنل (یا Ctrl+اسکرول روی منوهای پایین)", "Bottom Menus Scale (or Ctrl+Scroll on Bottom Menus)", "مقياس القوائم السفلية (أو Ctrl+Scroll)"),
      L("اگر در حالت لغزان ابزارهایی را به پایین پنل منتقل کرده‌اید، با گرفتن Ctrl و اسکرول روی نوار پایین می‌توانید اندازه آن‌ها را جداگانه تغییر دهید.", "When widgets are placed in the bottom bar, hold Ctrl and scroll over them to zoom independently.", "مرر مع الضغط على Ctrl فوق الشريط السفلي لتكبير أو تصغير الأدوات الموجودة فيه."),
      Number(s.bottomMenuScale) || 1,
      0.7,
      1.6,
      0.05,
      async (v) => {
        s.bottomMenuScale = v;
        await this.plugin.saveSettings();
        this.plugin.refreshAllViews(true);
      }
    );

    // =========================================================================
    // SECTION 5: Search (400ms default), Hover & Position Memory
    // =========================================================================
    const sec5 = this._createSection(
      containerEl,
      "sec5",
      L("۶. جستجو (۴۰۰ میلی‌ثانیه)، هاور و حافظه موقعیت", "6. Search (400ms), Hover & Position Memory", "٦. البحث (400ms)، التمرير وذاكرة الموضع"),
      L("تنظیم جستجوی فارسی، تولتیپ هاور، پیش‌نمایش و حافظه خطوط مطالعه", "Configure search normalization, hover tooltips, and reading position memory", "إعداد البحث والتلميح وذاكرة القراءة")
    );

    new Setting(sec5)
      .setName(L("نرمال‌سازی حروف فارسی و عربی", "Normalize Persian/Arabic Characters", "توحيد الحروف العربية والفارسية"))
      .addToggle((t) => {
        t.setValue(s.normalizePersian);
        t.onChange(async (val) => {
          s.normalizePersian = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(false);
        });
      });

    this._addSliderSetting(sec5, L("مکث جستجو (میلی‌ثانیه)", "Search Debounce (ms)", "تأخير البحث (ms)"), L("پیش‌فرض ۴۰۰ میلی‌ثانیه برای سرعت بالا و بدون لگ.", "Default: 400ms for snappy, lag-free filtering.", "الافتراضي 400ms."), s.searchDebounceMs, 100, 1500, 50, async (v) => {
      s.searchDebounceMs = v;
      await this.plugin.saveSettings();
      this.plugin.refreshAllViews(true);
    });

    this._addSliderSetting(sec5, L("تعداد ذخیره تاریخچه جستجو", "Search History Limit", "حد سجل البحث"), "", s.searchHistoryLimit, 1, 50, 1, async (v) => {
      s.searchHistoryLimit = v;
      if (Array.isArray(s.searchHistory)) s.searchHistory = s.searchHistory.slice(0, v);
      await this.plugin.saveSettings();
    });

    new Setting(sec5)
      .setName(L("تولتیپ هنگام هاور", "Hover Tooltip", "تلميح عند التمرير"))
      .addToggle((t) => {
        t.setValue(s.hoverTooltip);
        t.onChange(async (val) => {
          s.hoverTooltip = val;
          await this.plugin.saveSettings();
        });
      });

    new Setting(sec5)
      .setName(L("پیش‌نمایش صفحه با Ctrl + Hover (دسکتاپ)", "Ctrl + Hover Page Preview (Desktop)", "معاينة الصفحة بـ Ctrl + Hover"))
      .addToggle((t) => {
        t.setValue(s.ctrlHoverPreview);
        t.onChange(async (val) => {
          s.ctrlHoverPreview = val;
          await this.plugin.saveSettings();
        });
      });

    new Setting(sec5)
      .setName(L("حافظه سطر فعال (positions.json)", "Reading Position Memory (positions.json)", "ذاكرة موضع القراءة"))
      .addToggle((t) => {
        t.setValue(s.positionMemoryEnabled);
        t.onChange(async (val) => {
          s.positionMemoryEnabled = val;
          await this.plugin.saveSettings();
        });
      });

    this._addSliderSetting(sec5, L("فاصله ذخیره موقعیت (ثانیه)", "Position Save Interval (sec)", "فترة حفظ الموضع (ثانية)"), "", s.positionSaveIntervalSec, 5, 60, 5, async (v) => {
      s.positionSaveIntervalSec = v;
      await this.plugin.saveSettings();
    });

    new Setting(sec5)
      .setName(L("پاک‌سازی حافظه‌ها", "Clear Saved Data", "مسح البيانات المحفوظة"))
      .addButton((btn) => {
        btn.setButtonText(L("پاک کردن تاریخچه خطوط", "Clear Position History", "مسح سجل المواضع"));
        btn.setWarning();
        btn.onClick(() => {
          this.plugin.positionManager.clearAll();
          new Notice(L("کل حافظه موقعیت پاک شد.", "Position history cleared.", "تم مسح سجل المواضع."));
        });
      })
      .addButton((btn) => {
        btn.setButtonText(L("ریست وضعیت شاخه‌ها", "Reset Branch State", "إعادة تعيين الفروع"));
        btn.onClick(async () => {
          s.collapsedByFile = {};
          s.studyingByFile = {};
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(false);
        });
      });

    // =========================================================================
    // SECTION 6: Performance & Mobile Optimization
    // =========================================================================
    const sec6 = this._createSection(
      containerEl,
      "sec6",
      L("۷. عملکرد، افکت‌های بصری و بهینه‌سازی موبایل", "7. Performance, Visual Effects & Mobile", "٧. الأداء، المؤثرات وتحسين الجوال"),
      L("تنظیمات اسکرول، انیمیشن‌ها، نرخ بازخوانی و پروفایل سبک موبایل", "Configure scrolling, animations, refresh debounce, and mobile profile", "إعداد التمرير والمؤثرات وملف الجوال")
    );

    new Setting(sec6)
      .setName(L("اسکرول خودکار به هیدینگ فعال", "Auto-Scroll to Active Heading", "التمرير التلقائي للعنوان النشط"))
      .addToggle((t) => {
        t.setValue(s.autoScroll);
        t.onChange(async (val) => {
          s.autoScroll = val;
          await this.plugin.saveSettings();
        });
      });

    new Setting(sec6)
      .setName(L("اسکرول نرم (Smooth Scroll)", "Smooth Scroll", "تمرير سلس"))
      .addToggle((t) => {
        t.setValue(s.smoothScroll);
        t.onChange(async (val) => {
          s.smoothScroll = val;
          await this.plugin.saveSettings();
        });
      });

    new Setting(sec6)
      .setName(L("انیمیشن نوار پیشرفت مطالعه", "Progress Bar Animation", "حركة شريط التقدم"))
      .addToggle((t) => {
        t.setValue(s.progressAnimation);
        t.onChange(async (val) => {
          s.progressAnimation = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        });
      });

    new Setting(sec6)
      .setName(L("فلش هایلایت خط پس از پرش (دسکتاپ)", "Heading Line Flash (Desktop)", "وميض السطر بعد القفز"))
      .addToggle((t) => {
        t.setValue(s.headingFlash);
        t.onChange(async (val) => {
          s.headingFlash = val;
          await this.plugin.saveSettings();
        });
      });

    new Setting(sec6)
      .setName(L("افکت‌های نرم رابط کاربری (Transitions)", "UI CSS Transitions", "تأثيرات الواجهة"))
      .addToggle((t) => {
        t.setValue(s.uiTransitions);
        t.onChange(async (val) => {
          s.uiTransitions = val;
          await this.plugin.saveSettings();
          this.plugin.refreshAllViews(true);
        });
      });

    this._addSliderSetting(sec6, L("تأخیر بازخوانی امن هیدینگ‌ها (ms)", "Heading Refresh Debounce (ms)", "تأخير تحديث العناوين (ms)"), "", s.headingRefreshDebounceMs, 80, 600, 20, async (v) => {
      s.headingRefreshDebounceMs = v;
      await this.plugin.saveSettings();
      this.plugin.rebuildRefreshDebounce();
    });

    const mobileBox = sec6.createDiv({ cls: "sop-mobile-box" });
    mobileBox.createEl("h4", { text: L("📱 پروفایل سبک اختصاصی موبایل", "📱 Mobile Lightweight Profile", "📱 ملف الأداء الخفيف للجوال") });
    const ul = mobileBox.createEl("ul");
    for (const desc of MOBILE_HEAVY_DESCRIPTIONS) ul.createEl("li", { text: desc });
    const restoreMobBtn = mobileBox.createEl("button", {
      cls: "sop-btn-primary",
      text: L("📱 اعمال تنظیمات سبک موبایل", "📱 Apply Mobile Lightweight Defaults", "📱 تطبيق إعدادات الجوال الخفيفة")
    });
    restoreMobBtn.addEventListener("click", async () => {
      Object.assign(this.plugin.settings, MOBILE_HEAVY_DEFAULTS);
      await this.plugin.saveSettings();
      this.plugin.refreshAllViews(true);
      this.display();
      new Notice(L("تنظیمات سبک موبایل اعمال شد.", "Mobile lightweight defaults applied.", "تم تطبيق إعدادات الجوال."));
    });

    // =========================================================================
    // SECTION 7 (End of Settings): Collapsible Acknowledgment to MH.Delshad
    // =========================================================================
    const secAck = this._createSection(
      containerEl,
      "secAck",
      "سپاس و ادای احترام به ایده‌پرداز نخستین MH.Delshad",
      "برای مشاهده متن کامل کلیک کنید"
    );
    const ackBox = secAck.createDiv({ cls: "sop-ack-box", attr: { dir: "rtl" } });
    const ackParagraphs = [
      "ایده و هسته اولیه شکل‌گیری این پلاگین، ریشه در اثر ارزشمند آقای <strong>MH.Delshad</strong> و پلاگین <strong>Super Outline Pro</strong> دارد؛ اثری که بنیان و نقطه آغاز این مسیر بود و ایده‌ای قابل‌تأمل را برای توسعه و بهبود تجربه کار با نرم‌افزار Obsidian ارائه کرد.",
      "با گذشت زمان و متوقف ماندن روند به‌روزرسانی و توسعه آن پلاگین، بر آن شدم تا با الهام از ایده و ساختار اولیه آن، مسیری تازه را آغاز کنم؛ مسیری که در آن، ضمن حفظ روح و قابلیت‌های ارزشمند نسخه اصلی، امکان بازنگری در ساختار، توسعه امکانات، افزودن قابلیت‌های نوآورانه، بهینه‌سازی عملکرد، رفع محدودیت‌ها و برطرف‌سازی خطاها و باگ‌های موجود فراهم شود.",
      "حاصل این تلاش، <strong>Super Outline Plus</strong> است؛ پلاگینی مستقل در مسیر توسعه و تکامل ایده‌ای پیشین که می‌کوشد با بهره‌گیری از قابلیت‌های جدید، بهبودهای فنی مستمر و توجه به نیازهای کاربران، تجربه‌ای کامل‌تر، کارآمدتر و پویاتر فراهم آورد.",
      "در پایان، شایسته می‌دانم از آقای <strong>MH.delshad</strong> به‌سبب ایده‌پردازی و طراحی نسخه اولیه، صمیمانه قدردانی کنم. بی‌تردید، بسیاری از مسیرهای تازه از اندیشه‌هایی آغاز می‌شوند که پیش‌تر کسی بذر آن‌ها را کاشته است؛ و توسعه دانش و فناوری، بیش از هر چیز، وام‌دار همین زنجیره پیوسته ایده‌ها، تلاش‌ها و خلاقیت‌هاست.",
      "<strong>Super Outline Plus</strong> نیز ادامه همین مسیر است؛ تلاشی برای پاسداشت یک ایده خوب، رفع کاستی‌های آن و گشودن افق‌هایی تازه در توسعه و بهبود آن."
    ];
    for (const pHtml of ackParagraphs) {
      const pEl = ackBox.createEl("p", { cls: "sop-ack-p" });
      pEl.innerHTML = pHtml;
    }

    // Footer Credits at the bottom of Settings
    containerEl.createDiv({
      cls: "sop-settings-footer-credit",
      text: "MH.Zekavat (mohammadhoseinzekavat@gmail.com)"
    });

    if (scroller && prevScrollTop > 0) {
      scroller.scrollTop = prevScrollTop;
      requestAnimationFrame(() => {
        scroller.scrollTop = prevScrollTop;
      });
    }
  }

  _addSliderSetting(containerEl, name, desc, value, min, max, step, onChange) {
    const setting = new Setting(containerEl).setName(name);
    if (desc) setting.setDesc(desc);
    const valBadge = setting.controlEl.createSpan({ cls: "sop-slider-val", text: String(value) });
    setting.addSlider((sl) => {
      sl.setLimits(min, max, step);
      sl.setValue(value);
      sl.onChange(async (v) => {
        valBadge.textContent = String(v);
        await onChange(v);
      });
    });
    return setting;
  }
}

/* ============================================================================
 * 07. SuperOutlinePlusPlugin — Main Entry, Structural Edits & Editor Menu
 * ========================================================================== */

class SuperOutlinePlusPlugin extends Plugin {
  async onload() {
    await this.loadSettings();

    if (Platform.isMobile && !this.settings.mobileDefaultsApplied) {
      Object.assign(this.settings, MOBILE_HEAVY_DEFAULTS, { mobileDefaultsApplied: true });
      await this.saveSettings();
    }

    this.floatingMenu = new FloatingActionMenu(this);
    this.positionManager = new PositionManager(this);
    this.tour = new PluginTour(this.app, this);
    await this.positionManager.load();

    this.lastMarkdownView = null;
    this.lastOpenedFilePath = null;
    this.restoredViews = new WeakSet();
    this.rebuildRefreshDebounce();

    this.registerView(VIEW_TYPE_SUPER_OUTLINE, (leaf) => new SuperOutlineView(leaf, this));

    this.addRibbonIcon("list-tree", "باز کردن Super Outline Plus", () => {
      this.activateView();
    });

    this.addCommand({
      id: "open-super-outline-plus",
      name: "باز کردن پنل Super Outline Plus",
      callback: () => this.activateView()
    });

    this.addCommand({
      id: "start-guided-tour",
      name: "شروع تور آموزش پلاگین Super Outline Plus",
      callback: () => this.startGuidedTour()
    });

    this.addCommand({
      id: "toggle-focus-mode",
      name: "تغییر وضعیت حالت تمرکز (Active Branch)",
      callback: () => {
        const v = this.getFirstOutlineView();
        if (v) v.toggleFocusMode();
      }
    });

    this.addCommand({
      id: "toggle-smart-wrap",
      name: "تغییر وضعیت نمایش چندخطی هوشمند (Wrap)",
      callback: async () => {
        this.settings.textWrap = !this.settings.textWrap;
        await this.saveSettings();
        this.refreshAllViews(true);
      }
    });

    this.addCommand({
      id: "locate-active-heading",
      name: "رفرش و پرش به تیتر فعال",
      callback: () => {
        const v = this.getFirstOutlineView();
        if (v) v.refreshAndLocateActive();
      }
    });

    this.addCommand({
      id: "return-last-position",
      name: "بازگشت به آخرین سطر مطالعه",
      callback: () => {
        const v = this.getFirstOutlineView();
        if (v) v.jumpToLastSavedPosition();
      }
    });

    this.addCommand({
      id: "cycle-theme",
      name: "تغییر به پوسته بعدی (۱۰ پوسته پیشنهادی)",
      callback: async () => {
        const keys = Object.keys(THEMES);
        const idx = keys.indexOf(this.settings.theme);
        const nextKey = keys[(idx + 1) % keys.length];
        this.settings.theme = nextKey;
        await this.saveSettings();
        this.refreshAllViews(true);
        new Notice(`پوسته فعال: ${THEMES[nextKey].name}`);
      }
    });

    this.addCommand({
      id: "customize-panel-layout",
      name: "شخصی‌سازی چیدمان ابزارهای پنل",
      callback: () => { const v = this.getFirstOutlineView(); if (v) v.toggleCustomizeMode(); }
    });

    this.addSettingTab(new SuperOutlineSettingTab(this.app, this));

    const triggerViewRestore = (view, forceIfReset = false) => {
      if (!(view instanceof MarkdownView) || !view.file) return;
      const path = view.file.path;
      const savedLine = this.positionManager.getLastLine(path);
      if (savedLine === null || savedLine <= 0) return;

      const alreadyRestored = this.restoredViews.has(view) && view.__sopRestoredPath === path;
      if (!alreadyRestored) {
        this.restoredViews.add(view);
        view.__sopRestoredPath = path;
        this.positionManager.restorePositionWithRetry(path, 0, savedLine, view);
        return;
      }

      if (forceIfReset) {
        const curLine = getMarkdownViewCurrentLine(view);
        if (curLine === null || curLine === 0) {
          this.positionManager.restorePositionWithRetry(path, 0, savedLine, view);
        }
      }
    };

    this.registerEvent(
      this.app.workspace.on("active-leaf-change", async (leaf) => {
        const prevView = this.lastMarkdownView;
        if (prevView && prevView !== (leaf ? leaf.view : null)) {
          await this.persistCurrentReadingPosition(prevView);
        }
        if (leaf && leaf.view instanceof MarkdownView) {
          this.lastMarkdownView = leaf.view;
          const file = leaf.view.file;
          if (file && file.extension === "md") {
            this.lastOpenedFilePath = file.path;
            this.positionManager.setLastActiveFile(file.path);
            triggerViewRestore(leaf.view, true);
          }
          this.refreshAllViews(false);
        }
      })
    );

    this.registerEvent(
      this.app.workspace.on("file-open", (file) => {
        if (!file || file.extension !== "md") return;
        const activeMd = this.getActiveMarkdownViewForFile(file.path);
        if (activeMd) {
          this.lastMarkdownView = activeMd;
          this.lastOpenedFilePath = file.path;
          this.positionManager.setLastActiveFile(file.path);
          triggerViewRestore(activeMd, true);
        }
        this.refreshAllViews(false);
      })
    );

    this.registerDomEvent(window, "beforeunload", () => {
      this.persistCurrentReadingPosition();
    });

    this.registerDomEvent(document, "visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        this.persistCurrentReadingPosition();
      }
    });

    this.registerEvent(
      this.app.metadataCache.on("changed", (file) => {
        const activeFile = this.getPreferredFile();
        if (activeFile && file && file.path === activeFile.path) {
          this.debouncedMetadataRefresh();
        }
      })
    );

    this.registerEvent(
      this.app.workspace.on("editor-change", () => {
        this.debouncedCursorSync();
      })
    );

    this.registerDomEvent(document, "keyup", (e) => {
      if (e.target && e.target.closest && e.target.closest(".cm-editor")) {
        this.debouncedScrollSync();
      }
    });
    this.registerDomEvent(document, "mouseup", (e) => {
      if (e.target && e.target.closest && e.target.closest(".cm-editor")) {
        this.debouncedScrollSync();
      }
    });
    this.registerDomEvent(document, "scroll", (e) => {
      const target = e.target;
      if (!target || !target.classList) return;
      if (target.classList.contains("markdown-preview-view") || target.classList.contains("cm-scroller")) {
        this.debouncedScrollSync();
      }
    }, true);

    this.registerEvent(
      this.app.workspace.on("editor-menu", (menu, editor, info) => {
        const file = info && info.file ? info.file : this.app.workspace.getActiveFile();
        if (!file || file.extension !== "md" || !editor) return;

        const cursor = editor.getCursor();
        if (!cursor) return;
        const lineText = editor.getLine(cursor.line) || "";
        const headingMatch = lineText.match(/^(#{1,6})\s+(.*)$/);
        if (!headingMatch) return;

        const cache = this.app.metadataCache.getFileCache(file);
        const rawHeadings = cache && Array.isArray(cache.headings) ? cache.headings : [];
        const nodes = buildHeadingTree(rawHeadings);
        const nodeIdx = nodes.findIndex(n => n.line === cursor.line);

        menu.addSeparator();
        menu.addItem((item) => {
          item
            .setTitle("Super Outline Plus: باز کردن پنل شناور سطح و عملیات تیتر")
            .setIcon("list-tree")
            .onClick(() => {
              const coords = editor.coordsAtPos ? editor.coordsAtPos(cursor) : null;
              const anchorRect = coords
                ? { top: coords.top, bottom: coords.bottom, left: coords.left, right: coords.right, height: Math.max(20, coords.bottom - coords.top) }
                : { top: window.innerHeight / 3, bottom: window.innerHeight / 3 + 24, left: window.innerWidth / 2, right: window.innerWidth / 2 + 120, height: 24 };

              const targetLines = [cursor.line];
              const idxList = nodeIdx !== -1 ? [nodeIdx] : [];
              this.floatingMenu.open({
                anchorRect,
                panelRect: null,
                headingCount: 1,
                levelSummary: `H${headingMatch[1].length}`,
                showSelectAll: false,
                onShiftLevel: async (delta) => {
                  return await this.shiftHeadingLevelsByLines(file, targetLines, delta);
                },
                onSelectContent: async () => {
                  if (idxList.length) await this.selectHeadingSections(file, nodes, idxList);
                },
                onCopyContent: async () => {
                  if (idxList.length) await this.copyHeadingSections(file, nodes, idxList);
                },
                onCopyLinks: async () => {
                  if (idxList.length) await this.copyHeadingLinks(file, nodes, idxList);
                },
                onCopyTree: async () => {
                  if (idxList.length) {
                    const md = buildTreeMarkdown(idxList, nodes);
                    await navigator.clipboard.writeText(md);
                    new Notice("درختواره تیتر کپی شد.");
                  }
                }
              });
            });
        });

        if (nodeIdx !== -1) {
          menu.addItem((item) => {
            item.setTitle("انتخاب محتوای این تیتر").setIcon("text-select").onClick(() => {
              this.selectHeadingSections(file, nodes, [nodeIdx]);
            });
          });
          menu.addItem((item) => {
            item.setTitle("کپی محتوای این تیتر").setIcon("copy").onClick(() => {
              this.copyHeadingSections(file, nodes, [nodeIdx]);
            });
          });
          menu.addItem((item) => {
            item.setTitle("کپی درختواره این تیتر").setIcon("git-branch").onClick(async () => {
              const md = buildTreeMarkdown([nodeIdx], nodes);
              await navigator.clipboard.writeText(md);
              new Notice("درختواره تیتر کپی شد.");
            });
          });
        }
      })
    );

    this.registerEvent(
      this.app.workspace.on("quit", async () => {
        await this.persistCurrentReadingPosition();
        await this.positionManager.flush();
      })
    );

    this.app.workspace.onLayoutReady(async () => {
      // Restore all currently open Markdown tabs to their saved lines
      const mdLeaves = this.app.workspace.getLeavesOfType("markdown");
      for (const leaf of mdLeaves) {
        if (leaf.view instanceof MarkdownView && leaf.view.file) {
          triggerViewRestore(leaf.view, true);
        }
      }

      const activeMd = this.app.workspace.getActiveViewOfType(MarkdownView);
      if (activeMd && activeMd.file) {
        this.lastMarkdownView = activeMd;
        this.lastOpenedFilePath = activeMd.file.path;
        this.positionManager.setLastActiveFile(activeMd.file.path);
        triggerViewRestore(activeMd, true);
      } else if (this.settings.positionMemoryEnabled) {
        // Reopen last active note if Obsidian launched with no active Markdown tab
        const lastPath = this.positionManager.getLastActiveFile();
        if (lastPath) {
          const file = this.app.vault.getAbstractFileByPath(lastPath);
          if (file && file.extension === "md") {
            try {
              const targetLeaf = this.app.workspace.getLeaf(false);
              await targetLeaf.openFile(file);
              if (targetLeaf.view instanceof MarkdownView) {
                this.lastMarkdownView = targetLeaf.view;
                this.lastOpenedFilePath = file.path;
                triggerViewRestore(targetLeaf.view, true);
              }
            } catch (_) {}
          }
        }
      }

      this.refreshAllViews(false);
    });
  }

  async onunload() {
    await this.persistCurrentReadingPosition();
    if (this.tour) this.tour.stop();
    if (this.floatingMenu) this.floatingMenu.close();
    if (this.positionManager) {
      this.positionManager.stopFlushTimer();
      await this.positionManager.flush();
    }
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_SUPER_OUTLINE);
  }

  async startGuidedTour() {
    if (!this.tour) this.tour = new PluginTour(this.app, this);
    await this.tour.start();
  }

  async persistCurrentReadingPosition(view = null) {
    if (!this.positionManager || !this.settings.positionMemoryEnabled) return;
    const markdownView = arguments.length > 0
      ? view
      : this.app.workspace.getActiveViewOfType(MarkdownView) || this.lastMarkdownView;
    if (!markdownView || !markdownView.file) return;
    const filePath = markdownView.file.path;
    if (this.positionManager.isRestoring(filePath)) return;

    let line = getMarkdownViewCurrentLine(markdownView);
    const saved = this.positionManager.getLastLine(filePath);
    // Do not overwrite a non-zero saved line with 0 on shutdown/switch unless view truly stayed at 0
    if (line === 0 && saved !== null && saved > 0) {
      line = null;
    }
    if (line === null && this.positionManager.lastKnownLineByFile.has(filePath)) {
      line = this.positionManager.lastKnownLineByFile.get(filePath);
    }
    if (line !== null) {
      this.positionManager.recordLine(filePath, line, true, false);
      await this.positionManager.flush();
    }
  }

  rebuildRefreshDebounce() {
    const baseMs = Math.max(80, Number(this.settings.headingRefreshDebounceMs) || 180);
    const delay = Platform.isMobile ? Math.max(320, baseMs) : baseMs;
    this.debouncedMetadataRefresh = debounce(() => {
      this.refreshAllViews(false);
    }, delay);
    this.debouncedCursorSync = debounce(() => {
      this.forEachOutlineView(v => v.syncActiveFromEditor(true, false));
    }, Platform.isMobile ? 240 : 120);
    this.debouncedScrollSync = debounce(() => {
      this.forEachOutlineView(v => v.syncActiveFromEditor(true, true));
    }, Platform.isMobile ? 260 : 160);
  }

  async loadSettings() {
    const saved = await this.loadData();
    this.settings = Object.assign({}, DEFAULT_SETTINGS, saved || {});
    this.settings.enabledLevels = Object.assign({}, DEFAULT_SETTINGS.enabledLevels, this.settings.enabledLevels || {});
    this.settings.levelColors = Object.assign({}, DEFAULT_SETTINGS.levelColors, this.settings.levelColors || {});
    this.settings.markerLevelColors = Object.assign({}, DEFAULT_SETTINGS.markerLevelColors, this.settings.markerLevelColors || {});
    if (!HEADING_MARKER_STYLES.some(style => style.id === this.settings.headingMarkerStyle)) {
      this.settings.headingMarkerStyle = DEFAULT_SETTINGS.headingMarkerStyle;
    }
    if (!Array.isArray(this.settings.quickSettingsItems) || this.settings.quickSettingsItems.length === 0) {
      this.settings.quickSettingsItems = [...DEFAULT_SETTINGS.quickSettingsItems];
    }
    if (this.settings.appearancePreset !== "classic" && !APPEARANCE_PRESETS.some(preset => preset.id === this.settings.appearancePreset)) {
      this.settings.appearancePreset = DEFAULT_SETTINGS.appearancePreset;
    }
    if (!Array.isArray(this.settings.toolbarLayout) || this.settings.toolbarLayout.length === 0) {
      this.settings.toolbarLayout = DEFAULT_TOOLBAR_LAYOUT.map(x => ({ ...x }));
    } else {
      const existingIds = new Set(this.settings.toolbarLayout.map(x => x.id));
      for (const def of DEFAULT_TOOLBAR_LAYOUT) {
        if (!existingIds.has(def.id)) {
          this.settings.toolbarLayout.push({ ...def });
        }
      }
      for (const item of this.settings.toolbarLayout) {
        if (typeof item.parentId === "undefined") item.parentId = null;
      }
    }
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }

  async activateView() {
    const { workspace } = this.app;
    let leaf = workspace.getLeavesOfType(VIEW_TYPE_SUPER_OUTLINE)[0];
    if (!leaf) {
      leaf = workspace.getRightLeaf(false);
      if (leaf) {
        await leaf.setViewState({ type: VIEW_TYPE_SUPER_OUTLINE, active: true });
      }
    }
    if (leaf) {
      workspace.revealLeaf(leaf);
    }
  }

  forEachOutlineView(fn) {
    const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_SUPER_OUTLINE);
    for (const leaf of leaves) {
      if (leaf.view instanceof SuperOutlineView) {
        fn(leaf.view);
      }
    }
  }

  getFirstOutlineView() {
    const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_SUPER_OUTLINE);
    for (const leaf of leaves) {
      if (leaf.view instanceof SuperOutlineView) return leaf.view;
    }
    return null;
  }

  refreshAllViews(fullAppearance = false) {
    this.forEachOutlineView((v) => {
      if (fullAppearance) {
        v.applyAppearance();
        v.renderToolbars();
      }
      v.loadFromActiveFile(false);
    });
  }

  getPreferredMarkdownView() {
    const active = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (active) {
      this.lastMarkdownView = active;
      return active;
    }
    if (this.lastMarkdownView && this.lastMarkdownView.file) {
      return this.lastMarkdownView;
    }
    const leaves = this.app.workspace.getLeavesOfType("markdown");
    if (leaves.length > 0 && leaves[0].view instanceof MarkdownView) {
      return leaves[0].view;
    }
    return null;
  }

  getPreferredFile() {
    const v = this.getPreferredMarkdownView();
    return v ? v.file : this.app.workspace.getActiveFile();
  }

  getActiveMarkdownViewForFile(filePath) {
    const active = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (active && active.file && active.file.path === filePath) return active;
    const leaves = this.app.workspace.getLeavesOfType("markdown");
    for (const leaf of leaves) {
      if (leaf.view instanceof MarkdownView && leaf.view.file && leaf.view.file.path === filePath) {
        return leaf.view;
      }
    }
    return null;
  }

  async shiftHeadingLevelsByLines(file, lineNumbers, delta) {
    if (!file || !Array.isArray(lineNumbers) || lineNumbers.length === 0) return "";
    const lineSet = new Set(lineNumbers);
    const resultingLevels = new Set();

    await this.app.vault.process(file, (content) => {
      const lines = content.split("\n");
      for (const ln of lineSet) {
        if (ln < 0 || ln >= lines.length) continue;
        const m = lines[ln].match(/^(#{1,6})(\s+.*)$/);
        if (!m) continue;
        const curLvl = m[1].length;
        const newLvl = Math.max(1, Math.min(6, curLvl + delta));
        lines[ln] = `${"#".repeat(newLvl)}${m[2]}`;
        resultingLevels.add(newLvl);
      }
      return lines.join("\n");
    });

    const summary = Array.from(resultingLevels).sort((a, b) => a - b).map(l => `H${l}`).join("، ");
    return summary;
  }

  async moveHeadingSections(file, nodes, sourceIndices, targetIndex, dropAfter) {
    if (!file || !nodes || nodes.length === 0) return;
    const dedupSources = deduplicateSelectedIndices(sourceIndices, nodes);
    if (dedupSources.length === 0) return;

    await this.app.vault.process(file, (content) => {
      const lines = content.split("\n");
      const ranges = computeSectionRanges(nodes, lines.length);

      const targetRange = ranges.get(targetIndex);
      if (!targetRange) return content;

      const sourceRanges = dedupSources
        .map(idx => ranges.get(idx))
        .filter(Boolean)
        .sort((a, b) => a.startLine - b.startLine);

      for (const sr of sourceRanges) {
        if (targetRange.startLine >= sr.startLine && targetRange.startLine <= sr.endLine) {
          new Notice("نمی‌توان یک تیتر را داخل زیرمجموعه خودش منتقل کرد.");
          return content;
        }
      }

      const insertionLineOrig = dropAfter ? targetRange.endLine + 1 : targetRange.startLine;

      const movedBlocks = [];
      const removedLineSet = new Set();
      for (const sr of sourceRanges) {
        movedBlocks.push(...lines.slice(sr.startLine, sr.endLine + 1));
        for (let ln = sr.startLine; ln <= sr.endLine; ln++) {
          removedLineSet.add(ln);
        }
      }

      let insertAt = 0;
      const remaining = [];
      for (let ln = 0; ln < lines.length; ln++) {
        if (ln === insertionLineOrig) {
          insertAt = remaining.length;
        }
        if (!removedLineSet.has(ln)) {
          remaining.push(lines[ln]);
        }
      }
      if (insertionLineOrig >= lines.length) {
        insertAt = remaining.length;
      }

      remaining.splice(insertAt, 0, ...movedBlocks);
      return remaining.join("\n");
    });

    new Notice("تیتر(ها) با موفقیت جابه‌جا شدند.");
  }

  async selectHeadingSections(file, nodes, indices) {
    const mdView = this.getActiveMarkdownViewForFile(file.path);
    if (!mdView || !mdView.editor) {
      new Notice("ادیتور فعال برای این فایل یافت نشد.");
      return;
    }
    const editor = mdView.editor;
    const ranges = computeSectionRanges(nodes, editor.lineCount());
    const roots = deduplicateSelectedIndices(indices, nodes);
    if (roots.length === 0) return;

    const selections = roots.map(idx => {
      const r = ranges.get(idx);
      const endLineText = editor.getLine(r.endLine) || "";
      return {
        anchor: { line: r.startLine, ch: 0 },
        head: { line: r.endLine, ch: endLineText.length }
      };
    });

    if (selections.length === 1) {
      editor.setSelection(selections[0].anchor, selections[0].head);
    } else if (editor.setSelections) {
      editor.setSelections(selections);
    } else {
      const first = selections[0];
      const last = selections[selections.length - 1];
      editor.setSelection(first.anchor, last.head);
    }

    editor.scrollIntoView({ from: selections[0].anchor, to: selections[0].head }, true);
    editor.focus();
    new Notice("محتوای تیتر(های) انتخابی در متن انتخاب شد.");
  }

  async copyHeadingSections(file, nodes, indices) {
    const content = await this.app.vault.read(file);
    const lines = content.split("\n");
    const ranges = computeSectionRanges(nodes, lines.length);
    const roots = deduplicateSelectedIndices(indices, nodes);
    const chunks = roots.map(idx => {
      const r = ranges.get(idx);
      return lines.slice(r.startLine, r.endLine + 1).join("\n");
    });
    await navigator.clipboard.writeText(chunks.join("\n\n"));
    new Notice("محتوای تیتر(های) انتخابی کپی شد.");
  }

  async copyHeadingLinks(file, nodes, indices) {
    const baseName = file.basename;
    const links = indices
      .filter(i => nodes[i])
      .map(i => `[[${baseName}#${nodes[i].rawHeading}]]`);
    await navigator.clipboard.writeText(links.join("\n"));
    new Notice("لینک استاندارد آبسیدین کپی شد.");
  }
}

module.exports = SuperOutlinePlusPlugin;