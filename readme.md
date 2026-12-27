# 🗂️ Super Outline Plus
##  English

**Super Outline Plus** is an advanced outline and structural heading manager plugin for **Obsidian** (Desktop & Mobile). Built with full **Persian, English, and Arabic** support, it combines fast tree navigation, deep visual customization, live drag-and-drop toolbar layout, Boolean search, reading position memory, and structural editing into one sleek sidebar.

---

## ✨ Key Features

### 🌐 Multilingual UI & Automatic Direction
- **Trilingual interface**: Persian (`fa`), English (`en` with automatic LTR switching), and Arabic (`ar`).
- **Auto-LTR for English notes**: Even when your UI is set to Persian or Arabic, the outline list and breadcrumb automatically switch to LTR when the active note's headings are predominantly in English.

### 🎨 10 Readable Themes & 20 Panel Presets
- **10 curated themes**:
  1. Obsidian Default
  2. Minimal Clean (No Shadow)
  3. Minimal Paper Light
  4. Sepia Warm Reading
  5. Soft Blue Calm
  6. Sage Botanical Calm
  7. Focus Dim
  8. Night Easy Eyes
  9. Nord Frost
  10. OLED Midnight High-Contrast
- **Custom panel background** with an 8-color saved history.
- **Independent custom colors** for heading text (`H1–H6`) and heading markers (`H1–H6`).
- **20 overall visual appearance presets**, including *Frameless Minimal*, *No Dividers*, *Fine Vertical Guides*, *Ghost Controls*, *Whitespace Separation*, *Active Branch Spotlight*, *Soft Tinted Cards*, *Notion Clean*, *Soft UI*, *Swiss Linear*, *Editorial Reading*, and *Minimal Zen Focus*.

### 🔤 Typography & Variable Font (VF) Support
- Built-in font presets: *Theme Default*, *Vazirmatn VF*, *Sahel VF*, *Estedad VF*, *Shabnam*, *IRANSansX*, *Samim*, *Inter Variable*, *Segoe UI / SF Pro*, and *Custom Font Family*.
- **Progressive (`H1→H6`) or Uniform** font size (`Ctrl + Scroll` directly on the list to zoom).
- **Variable Font (VF) weight axis (`100–900`)** in either progressive or uniform mode.
- **Smart Multi-line Wrap (`⩸`)** with justified alignment (`text-align: justify`) for long headings.

### 🔢 11 Heading Marker Styles
- Marker types: **Numbered (`1–6`)** with inline `+`/`−` collapse badges on parent headings, **Bullet (`•`)**, **Arrow (`›`)**, or **None**.
- **11 visual styles**: *Numbered square*, *Droplet* (directional expand/collapse), *Filled circle*, *Outlined circle*, *Pill badge*, *Diamond*, *Hexagon*, *Ribbon tag*, *H1–H6 label*, *Roman numerals*, and *Small minimal badge*.
- **Digit language control**: Auto (follow UI), Persian (`۱، ۲، ۳`), English (`1, 2, 3`), or Arabic (`١، ٢، ٣`).
- **Marker number scaling (`50%–200%`)** via buttons, slider, scroll wheel, or `Ctrl + Scroll` over a marker.

### 🌿 Tree Structure, Active Branch Path & Navigation
- **Indentation modes**: *Smart Compressed*, *True Tree Depth*, and *Normal Level (`H1–H6`)*.
- **Stepped Active Branch Path** (Directory Opus style): draws a continuous connector line from the root heading down to the active heading, with customizable color and thickness (`0.5–8px`).
- **Focus Mode (`◎`)**: keeps only the active branch expanded; turning it off expands all branches.
- **Active Heading Breadcrumb**: shows your current heading path with clickable ancestors and horizontal mouse-wheel scrolling.
- **Reading Progress Bar**: customizable width, color, and shape (*Flat*, *Rounded*, *Pill*), with a hover tooltip showing reading percentage and line count.
- **One-click Panel Expand (`⤢` / `⤡`)**: widens the sidebar to fit the longest heading (up to 80% of window width) and restores the previous width on click.
- **Flexible panel resizing** down to narrow widths.

### ↩️ Reading Position Memory (`positions.json`)
- Lightweight two-stage line memory stored in `positions.json` inside the plugin folder.
- Automatically restores your last reading position when reopening notes or restarting Obsidian (works in both **Editing** and **Reading** modes).
- **History timeline popup**: click `↩️` to jump to the last line, or **right-click / long-press (0.5s)** to view up to 20 saved positions per file, pin (`📌`) important lines, or clear history.

### 🔍 Smart Boolean Search & Level Filters
- **Boolean operators**: space or `+` for **AND**, `|` for **OR**.
- **Yellow match highlighting** directly inside heading rows.
- **Persian/Arabic character normalization** (unifies `ي/ی`, `ك/ک`, `ة/ه`, `أ/إ/آ`, diacritics, and ZWNJ).
- Configurable search debounce (default `400ms`) and search history dropdown.
- Quick `H1–H6` level filters and **Invert (`⇄`)** button inside the collapsible drawer (`›`).

### ⠿ Drag & Drop, Multi-Select & Floating Context Menu
- **6-dot drag handles (`⠿`)**: reorder headings along with their entire subtrees directly inside the Markdown file.
- **Multi-selection**: `Ctrl + Click` and `Shift + Click` to select multiple headings.
- **Draggable Floating Context Menu** (available by right-clicking in the outline panel **or** on a heading inside the editor):
  - Promote / Demote heading level (`↑` / `↓`)
  - Select section content in the editor
  - Copy section content
  - Copy standard Obsidian link (`[[Note#Heading]]`)
  - Copy heading tree as indented Markdown list
  - Select all visible headings

### 🎛️ Live Panel Layout & Nested Groups
- Enter **Live Layout Mode (`🎛️`)** to drag widgets freely across **6 zones**: *Top Bar*, *Search Bar*, *Under Search Arrow (`›`)*, *Under Gear Menu (`⚙️`)*, *Bottom Bar*, and *Hidden Tray*.
- Create **collapsible nested groups (`+` / `−`)**, rename them, or delete them without losing widgets.
- Quick `×` (hide) and `+` (restore) badges on widgets in layout mode.
- **Save as My Default**, **Factory Reset**, and **Export / Import layout as JSON**.
- Independent **`Ctrl + Scroll` zoom** for the top menu area and bottom bar (`0.7x–1.6x`).

### ⚙️ Quick Settings, Guide & Interactive Tour
- Collapsible **Quick Settings (`⚙️`)** popover with a **Customize Options** picker to choose which controls appear and assign toolbar buttons directly to *Top*, *Bottom*, or *Hide*.
- Built-in **Complete Guide Modal (`📖`)** and **8-step Interactive Guided Tour (`🎓`)**.

### ⚡ Performance & Mobile Optimization
- **Virtual scrolling** for long notes (60 rows normal / 150 rows wrap threshold).
- Optional visual effects (smooth scroll, progress animation, heading line flash, CSS transitions) turned **off by default** for maximum responsiveness.
- Dedicated **Mobile Lightweight Profile** automatically applied on first mobile launch (with a one-click restore button in Settings).

---

## 📦 Installation

### Manual Installation
1. Download `main.js`, `manifest.json`, and `styles.css` from the latest release (or this repository).
2. Create a folder named `super-outline-plus` inside your vault's plugins directory:
   ```text
   <YourVault>/.obsidian/plugins/super-outline-plus/
   ```
3. Copy `main.js`, `manifest.json`, and `styles.css` into that folder.
4. Open **Obsidian → Settings → Community plugins**.
5. Reload plugins and enable **Super Outline Plus**.

### Using BRAT (if published as a GitHub release)
1. Install the **BRAT** community plugin.
2. Open BRAT settings and select **Add Beta plugin**.
3. Enter your repository URL: `https://github.com/<your-username>/super-outline-plus`.
4. Enable **Super Outline Plus** in Community plugins.

---

## ⌨️ Commands

| Command | Description |
| :--- | :--- |
| **Open Super Outline Plus panel** | Opens or focuses the outline sidebar |
| **Start Guided Tour** | Launches the 8-step interactive walkthrough |
| **Toggle Focus Mode (Active Branch)** | Keeps only the active heading branch open |
| **Toggle Smart Multi-line Wrap** | Switches between single-line and justified wrap |
| **Refresh & Locate Active Heading** | Refreshes headings and scrolls to the active item |
| **Return to Last Reading Line** | Jumps to the last saved line for the active note |
| **Cycle Theme** | Cycles through the 10 built-in themes |
| **Customize Panel Layout** | Toggles Live Drag-and-Drop layout mode |

---

## 🖱️ Helpful Shortcuts & Interactions

- **`Ctrl + Scroll` on the heading list**: Adjust heading font size.
- **`Ctrl + Scroll` on a heading marker**: Resize marker numbers (`50%–200%`).
- **`Ctrl + Scroll` on the top or bottom toolbar**: Zoom that toolbar independently (`0.7x–1.6x`).
- **`Ctrl + Hover` on a heading (Desktop)**: Trigger Obsidian's native page preview.
- **`Ctrl + Click` / `Shift + Click`**: Multi-select headings.
- **Right-click / Hold `↩️` for 0.5s**: Open reading position history timeline.

---

## 🙏 Acknowledgments

The initial idea behind this plugin was inspired by **MH.Delshad** and his valuable plugin **Super Outline Pro**. With heartfelt appreciation to him for planting the original seed, **Super Outline Plus** continues that path as an independent plugin with a redesigned structure, expanded features, performance optimizations, and ongoing bug fixes.

---

## 👤 Author & Contact

- **Author:** MH.Zekavat
- **Email:** [mohammadhoseinzekavat@gmail.com](mailto:mohammadhoseinzekavat@gmail.com)

---

## 📄 License

**Free for Personal Use — Commercial Use & Modification Require Permission.**

Copyright © 2026 MH.Zekavat. All rights reserved.

- ✅ **Personal, non-commercial use** is free.
- 🚫 **Commercial use** is strictly prohibited without prior written permission from the author.
- 🚫 **Modification, redistribution, or creation of derivative works** is prohibited without prior written permission from the author.

Please see the [LICENSE](https://www.google.com/search?q=.%2FLICENSE) file for full terms.

---


## 🇮🇷 فارسی (Persian)

**Super Outline Plus** یک پلاگین پیشرفته برای نمایش فهرست مطالب (Outline) و مدیریت ساختاری هیدینگ‌ها در نرم‌افزار **Obsidian** (نسخه دسکتاپ و موبایل) است. این پلاگین با پشتیبانی کامل از زبان‌های **فارسی، انگلیسی و عربی**، امکانات متنوعی از جمله ناوبری درختی سریع، شخصی‌سازی عمیق ظاهری، چیدمان لغزان ابزارها، جستجوی هوشمند ترکیبی، حافظه خط مطالعه و ویرایش ساختاری تیترها را در یک پنل یکپارچه ارائه می‌دهد.

---

## ✨ ویژگی‌های کلیدی

### 🌐 رابط کاربری سه‌زبانه و جهت‌دهی خودکار
- پشتیبانی کامل از سه زبان **فارسی**، **انگلیسی (LTR خودکار)** و **عربی**.
- **تشخیص خودکار جهت یادداشت‌های انگلیسی**: حتی زمانی که زبان رابط کاربری روی فارسی یا عربی تنظیم شده است، اگر تیترهای یادداشت فعلی عمدتاً انگلیسی باشند، لیست فهرست و نوار مسیر فعال به‌صورت خودکار چپ‌به‌راست (LTR) می‌شوند.

### 🎨 ۱۰ پوسته خوانا و ۲۰ قالب کلی پنل
- **۱۰ پوسته پیشنهادی و بهینه برای مطالعه**:
  1. پیش‌فرض آبسیدین (Obsidian Default)
  2. مینیمال خالص بدون سایه (Minimal Clean)
  3. کاغذی کتابی (Minimal Paper Light)
  4. سپیا گرم مطالعه‌ای (Sepia Warm)
  5. آبی ملایم آرامش‌بخش (Soft Blue Calm)
  6. سبز مریم‌گلی آرام (Sage Botanical Calm)
  7. تمرکز کم‌نور (Focus Dim)
  8. شبانه ملایم (Night Easy Eyes)
  9. نوردیک یخی (Nord Frost)
  10. نیمه‌شب OLED با کنتراست بالا (OLED Midnight)
- امکان انتخاب **رنگ پس‌زمینه دلخواه** همراه با حافظه ۸ رنگ اخیر.
- امکان تعیین **رنگ اختصاصی مستقل** برای **متن هیدینگ‌ها (`H1–H6`)** و **نشانگر هیدینگ‌ها (`H1–H6`)**.
- **۲۰ قالب بصری آماده** برای سبک کلی پنل (مانند *مینیمال بدون کادر*، *خطوط راهنمای عمودی ظریف*، *کنترل‌های شبحی*، *نورپردازی شاخه فعال*، *کارت‌بندی نرم*، *Notion Clean*، *Soft UI*، *سوئیسی خطی*، *سبک کتاب و پژوهش* و *فوکوس زن*).

### 🔤 تایپوگرافی و پشتیبانی از فونت‌های متغیر (VF)
- فونت‌های آماده: پیش‌فرض پوسته، **Vazirmatn VF**، **Sahel VF**، **Estedad VF**، **Shabnam**، **IRANSansX**، **Samim**، **Inter Variable**، **Segoe UI / SF Pro** و امکان وارد کردن **فونت دلخواه**.
- تنظیم **اندازه فونت** به‌صورت **پله‌ای (`H1→H6`)** یا **ثابت** (همچنین قابل تغییر با `Ctrl + Scroll` روی لیست).
- پشتیبانی از محور وزن **فونت‌های متغیر (`VF 100–900`)** به‌صورت پله‌ای یا ثابت.
- **نمایش چندخطی هوشمند (`⩸`)** با تراز دوطرفه (`Justify`) برای تیترهای طولانی.

### 🔢 ۱۱ سبک نشانگر هیدینگ‌ها
- انواع نشانگر: **عدد سطح (`1–6`)** همراه با علامت کوچک `+` / `−` روی تیترهای والد، **بولت (`•`)**، **فلش (`›`)** یا **بدون نشانگر**.
- **۱۱ طرح نشانگر**: *مربع شماره‌دار*، *قطره‌ای* (تشخیص باز/بسته بودن شاخه با جهت قطره)، *دایره رنگی*، *دایره دورخط*، *کپسولی*، *لوزی*، *شش‌ضلعی*، *برچسب نواری*، *برچسب H1 تا H6*، *اعداد رومی* و *مینیمال کوچک*.
- انتخاب **زبان اعداد نشانگر**: خودکار، فارسی (`۱، ۲، ۳`)، انگلیسی (`1, 2, 3`) یا عربی (`١، ٢، ٣`).
- تنظیم **اندازه اعداد داخل نشانگر (`50%–200%`)** با دکمه‌های `+`/`−`، اسلایدر، اسکرول موس یا `Ctrl + Scroll` روی خود نشانگر.

### 🌿 ساختار درختی، مسیر شاخه فعال و ناوبری
- **حالت‌های تورفتگی**: فشرده هوشمند (*Compressed*)، عمق واقعی درخت (*Depth*) و عادی (*Level H1–H6*).
- **خط راهنمای پلکانی شاخه فعال (سبک Directory Opus)**: رسم خط متصل از تیتر ریشه تا تیتر فعال با قابلیت تنظیم رنگ و ضخامت (`0.5–8px`).
- **حالت تمرکز (`◎`)**: فقط شاخه فعال را باز نگه می‌دارد و با خاموش کردن، همه شاخه‌ها باز می‌شوند.
- **نوار مسیر فعال (Breadcrumb)**: نمایش سلسله‌مراتب تیتر فعلی با قابلیت کلیک روی والدها و اسکرول افقی با چرخ موس.
- **نوار پیشرفت مطالعه (Progress Bar)**: با ضخامت، رنگ و شکل قابل تنظیم (*Flat*، *Rounded*، *Pill*) و نمایش درصد مطالعه و شماره خط هنگام هاور.
- **بزرگ‌نمایی یک‌کلیک عرض پنل (`⤢` / `⤡`)**: تنظیم خودکار عرض پنل متناسب با طولانی‌ترین تیتر (تا ۸۰٪ عرض صفحه) و بازگشت به اندازه قبل.
- امکان کشیدن آزادانه و باریک‌تر کردن عرض پنل.

### ↩️ حافظه خط مطالعه (`positions.json`)
- ثبت سبک و دومرحله‌ای موقعیت مطالعه هر فایل در فایل `positions.json` داخل پوشه پلاگین.
- بازیابی خودکار آخرین خط مطالعه هنگام باز کردن مجدد یادداشت‌ها یا اجرای دوباره آبسیدین (پشتیبانی از هر دو حالت **ویرایش** و **مطالعه/Preview**).
- **پنجره تاریخچه خطوط**: با کلیک روی `↩️` به آخرین خط برگردید و با **راست‌کلیک یا نگه داشتن ۰.۵ ثانیه** تاریخچه (تا ۲۰ موقعیت برای هر فایل)، پین کردن (`📌`) و پاک‌سازی را مدیریت کنید.

### 🔍 جستجوی هوشمند ترکیبی و فیلتر سطوح
- **جستجوی بولی (Boolean)**: فاصله یا `+` برای **AND** و خط عمودی `|` برای **OR**.
- **هایلایت زرد** کلمات یافت‌شده در متن تیترها.
- **نرمال‌سازی حروف فارسی و عربی** (یکسان‌سازی ي/ی، ك/ک، ة/ه، أ/إ/آ، اعراب و نیم‌فاصله).
- مکث جستجوی قابل تنظیم (پیش‌فرض `400ms`) و تاریخچه جستجو.
- فیلتر سطوح `H1` تا `H6` و دکمه **معکوس‌سازی (`⇄`)** در نوار بازشوی کنار جستجو (`›`).

### ⠿ درگ‌انددراپ، انتخاب چندتایی و منوی شناور
- **دستگیره ۶ نقطه‌ای (`⠿`)**: جابه‌جایی تیترها به‌همراه کل زیرمجموعه آن‌ها مستقیماً داخل فایل مارک‌داون.
- **انتخاب چندتایی**: استفاده از `Ctrl + Click` و `Shift + Click`.
- **منوی شناور قابل جابه‌جایی** (با راست‌کلیک در پنل فهرست **یا** روی تیتر داخل ادیتور):
  - بالا بردن / پایین آوردن سطح تیتر (`↑` / `↓`)
  - انتخاب محتوای تیتر در متن
  - کپی محتوای تیتر
  - کپی لینک استاندارد آبسیدین (`[[Note#Heading]]`)
  - کپی درختواره تیتر به‌صورت لیست تورفته‌دار مارک‌داون
  - انتخاب همه تیترهای قابل مشاهده

### 🎛️ چیدمان لغزان پنل و گروه‌های تو در تو
- فعال‌سازی **حالت چیدمان لغزان (`🎛️`)** برای جابه‌جایی ابزارها بین **۶ ناحیه**: *بالای پنل*، *کنار جستجو*، *ذیل فلش کنار جستجو (`›`)*، *ذیل کلید چرخ‌دنده (`⚙️`)*، *پایین پنل* و *ناحیه مخفی*.
- ساخت **گروه‌های تو در توی جمع‌شونده (`+` / `−`)**، تغییر نام یا حذف گروه (بدون حذف ابزارهای داخل آن).
- دکمه سریع حذف/مخفی کردن (`×`) و بازگرداندن (`+`) روی ابزارها در حالت چیدمان.
- **ذخیره پیش‌فرض شخصی**، **بازگشت به پیش‌فرض کارخانه** و **خروجی/وارد کردن چیدمان به‌صورت JSON**.
- **بزرگ‌نمایی مستقل (`Ctrl + Scroll`)** روی منوهای بالا و نوار پایین پنل (`0.7x–1.6x`).

### ⚙️ تنظیمات فوری، راهنمای کامل و تور تعاملی
- منوی بازشوی **تنظیمات فوری (`⚙️`)** با بخش **مدیریت گزینه‌ها** برای انتخاب ابزارهای نمایش‌داده‌شده و انتقال مستقیم دکمه‌های پنل به بالا، پایین یا مخفی.
- **راهنمای جامع داخلی (`📖`)** و **تور تعاملی ۸ مرحله‌ای (`🎓`)**.

### ⚡ عملکرد و بهینه‌سازی موبایل
- **اسکرول مجازی (Virtual Scroll)** برای یادداشت‌های حجیم (آستانه ۶۰ سطر عادی / ۱۵۰ سطر چندخطی).
- افکت‌های بصری اختیاری (اسکرول نرم، انیمیشن نوار پیشرفت، فلش خط و ترنزیشن‌ها) که در پیش‌فرض خاموش هستند.
- **پروفایل سبک اختصاصی موبایل** که در اولین اجرا روی موبایل به‌صورت خودکار اعمال می‌شود (همراه با دکمه بازنشانی در تنظیمات).

---

## 📦 راهنمای نصب

### نصب دستی
1. فایل‌های `main.js`، `manifest.json` و `styles.css` را دانلود کنید.
2. پوشه‌ای با نام `super-outline-plus` در مسیر پلاگین‌های والت خود بسازید:
   ```text
   <YourVault>/.obsidian/plugins/super-outline-plus/
   ```
3. هر سه فایل را در این پوشه کپی کنید.
4. در آبسیدین به مسیر **Settings → Community plugins** بروید.
5. لیست پلاگین‌ها را رفرش کرده و **Super Outline Plus** را فعال کنید.

### نصب از طریق BRAT
1. پلاگین **BRAT** را نصب کنید.
2. در تنظیمات BRAT گزینه **Add Beta plugin** را بزنید.
3. آدرس مخزن گیتهاب خود را وارد کنید: `https://github.com/<your-username>/super-outline-plus`.
4. پلاگین **Super Outline Plus** را فعال کنید.

---

## ⌨️ دستورات (Commands)

| دستور | توضیح |
| :--- | :--- |
| **باز کردن پنل Super Outline Plus** | باز کردن یا فوکوس روی پنل فهرست |
| **شروع تور آموزش پلاگین** | اجرای تور تعاملی ۸ مرحله‌ای |
| **تغییر وضعیت حالت تمرکز (Active Branch)** | باز نگه داشتن فقط شاخه فعال |
| **تغییر وضعیت نمایش چندخطی هوشمند (Wrap)** | جابه‌جایی بین تک‌خطی و چندخطی Justify |
| **رفرش و پرش به تیتر فعال** | به‌روزرسانی لیست و اسکرول به تیتر فعال |
| **بازگشت به آخرین سطر مطالعه** | پرش به آخرین خط ذخیره‌شده فایل فعلی |
| **تغییر به پوسته بعدی** | چرخش بین ۱۰ پوسته داخلی |
| **شخصی‌سازی چیدمان ابزارهای پنل** | فعال/غیرفعال کردن حالت چیدمان لغزان |

---

## 🖱️ میانبرها و تعامل‌های سریع

- **`Ctrl + Scroll` روی لیست تیترها**: تغییر اندازه فونت تیترها.
- **`Ctrl + Scroll` روی نشانگر هیدینگ**: تغییر اندازه اعداد داخل نشانگر (`50%–200%`).
- **`Ctrl + Scroll` روی نوار بالا یا پایین**: زوم مستقل آن نوار (`0.7x–1.6x`).
- **`Ctrl + Hover` روی تیتر (دسکتاپ)**: پیش‌نمایش صفحه (Page Preview) در آبسیدین.
- **`Ctrl + Click` / `Shift + Click`**: انتخاب چندتایی تیترها.
- **راست‌کلیک یا نگه داشتن ۰.۵ ثانیه‌ای روی `↩️`**: باز کردن تاریخچه خطوط مطالعه.

---

## 🙏 سپاس و قدردانی

ایده و هسته اولیه شکل‌گیری این پلاگین، ریشه در اثر ارزشمند آقای **MH.Delshad** و پلاگین **Super Outline Pro** دارد. ضمن قدردانی صمیمانه از ایشان به‌سبب ایده‌پردازی نخستین، **Super Outline Plus** به‌عنوان پلاگینی مستقل با بازنگری در ساختار، افزودن امکانات جدید، بهینه‌سازی عملکرد و رفع خطاها ادامه این مسیر است.

---

## 👤 توسعه‌دهنده و ارتباط

- **نویسنده:** MH.Zekavat
- **ایمیل:** [mohammadhoseinzekavat@gmail.com](mailto:mohammadhoseinzekavat@gmail.com)

---

## 📄 مجوز استفاده (License)

**استفاده شخصی رایگان — استفاده تجاری و ویرایش منوط به اجازه توسعه‌دهنده است.**

کلیه حقوق © ۲۰۲۶ متعلق به **MH.Zekavat** است.

- ✅ **استفاده شخصی و غیرتجاری** رایگان است.
- 🚫 **استفاده تجاری** بدون اجازه کتبی قبلی از توسعه‌دهنده ممنوع است.
- 🚫 **ویرایش، تغییر، بازتوزیع یا ساخت نسخه مشتق‌شده** بدون اجازه کتبی قبلی از توسعه‌دهنده ممنوع است.

برای مطالعه متن کامل شرایط به فایل [LICENSE](https://www.google.com/search?q=.%2FLICENSE) مراجعه کنید.


