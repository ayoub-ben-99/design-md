# Design MD Builder

أداة عربية (RTL) لبناء نظام تصميم كامل: يختار المستخدم الخطوط والألوان والظلال والحواف والمسافات والأزرار والحركة والأيقونات والتخطيط، يشاهد معاينة حية تتغير فورا، ثم يحمّل ملف `design.md` منسقا يصلح كمرجع للذكاء الاصطناعي وللفريق.

## التقنيات

- Next.js 15 (App Router) + TypeScript صارم
- Tailwind CSS 4
- GSAP مع `@gsap/react` (`useGSAP` / `gsap.context`)
- `lucide-react` لكل الأيقونات
- لا مكتبات أخرى: الحالة تُدار بـ React Context + `useReducer`

## التشغيل على Fedora

```bash
# 1) إنشاء المشروع (نفس الإعدادات المستخدمة)
npx create-next-app@latest design-md-builder --typescript --tailwind --app --eslint

# 2) مكتبات الحركة والأيقونات
cd design-md-builder
npm i gsap @gsap/react lucide-react

# 3) نسخ ملفات هذا المستودع فوق مشروعك ثم:
npm install
npm run dev
```

افتح <http://localhost:3000>.

> ملاحظة: المشروع يستخدم `next/font/google` لتحميل الخطوط الثمانية، لذلك يحتاج أول بناء إلى اتصال بالإنترنت. في بيئات بلا شبكة استخدم متغير `NEXT_FONT_GOOGLE_MOCKED_RESPONSES` (انظر أسفل).

## أوامر مفيدة

```bash
npm run dev     # تطوير
npm run build   # بناء إنتاجي (يشمل فحص TypeScript وESLint)
npm run start   # تشغيل نسخة الإنتاج
npm run lint    # ESLint
npx tsc --noEmit  # فحص الأنواع فقط
```

### بناء بدون اتصال (اختياري)

`next/font` يطلب CSS من Google Fonts أثناء البناء. يمكن تمرير ملف JSON يحوي استجابات CSS وهمية:

```bash
NEXT_FONT_GOOGLE_MOCKED_RESPONSES=/path/to/font-mock.js npm run build
```

## هيكل المجلدات

```
app/
  layout.tsx            الخطوط + metadata + DesignProvider
  page.tsx              الصفحة + JSON-LD
  opengraph-image.tsx   صورة المشاركة
  manifest.ts robots.ts sitemap.ts
components/
  BuilderShell.tsx      ترتيب الأعمدة والحركات العامة
  OptionPanel.tsx       لوحة الأقسام التسعة
  sections/             كل قسم في ملف مستقل
  Preview.tsx           المعاينة الحية الثابتة
  preview/              نموذج المعاينة (زر، بطاقة، حقل، شارة، نافذة، عنوان، فقرة)
  MdPreview.tsx         معاينة نص design.md (قابلة للطي)
  DownloadBar.tsx       تحميل/نسخ/تصدير/استيراد/إعادة ضبط
  ui/                   مكونات صغيرة قابلة لإعادة الاستخدام
context/DesignContext.tsx   Context + useReducer + localStorage
lib/
  presets.ts            كل الخيارات والقيم
  generateDesignMd.ts   دالة نقية: الحالة ← نص Markdown
  contrast.ts           حساب التباين WCAG وoklch
  theme.ts              اشتقاق CSS variables من الحالة
  exportBlocks.ts       كتلة CSS وtailwind.config وJSON
  designState.ts        reducer + تحقق من الحالة المحفوظة
  fonts.ts              تحميل الخطوط عبر next/font
types/design.ts         أنواع الحالة والإجراءات
```

## ما يوجد في الملف الناتج

- اسم المشروع ووصف قصير ونظرة سريعة
- جدول الألوان مع HEX وoklch ووصف كل دور + الحالات المشتقة
- التباين لكل زوج نص/خلفية مع ✅/❌ حسب WCAG AA
- الخطوط مع مقياس الأحجام والأوزان وارتفاع السطر وتتبع الأحرف
- مقياس المسافات 4 ← 64 بكسل
- الحواف والإطارات
- الظلال بقيم CSS
- الأزرار والمكونات (زر، حقل، بطاقة، شارة، نافذة منبثقة)
- الحركة: المستويات الأربعة مع المدة والتسارع وقيم GSAP
- الأيقونات: Lucide، السماكة، الحجم
- التخطيط: الاتجاه، الحاوية، أعمدة الشبكة
- كتلة CSS variables جاهزة للنسخ
- كتلة `tailwind.config` جاهزة للنسخ + بديل `@theme` بصيغة oklch
- قواعد للذكاء الاصطناعي: استخدم هذه القيم فقط ولا تخترع قيما جديدة

## الحفظ والتحميل

- الحالة تُحفظ تلقائيا في `localStorage` داخل `try/catch` (المفتاح `design-md-builder:state:v1`).
- **تحميل design.md**: Blob + `a[download]`، والملف يبدأ باسم المشروع.
- **نسخ المحتوى**: `navigator.clipboard.writeText`.
- **تصدير JSON** و**استيراد JSON**: نقل كامل للحالة يمكن استرجاعه لاحقا.
- **إعادة ضبط**: بخطوة تأكيد.

## الحركة وGSAP

- دخول الصفحة: العنوان ثم البطاقات بتتابع 0.08 ثانية.
- تغيير الخيار: انتقال ناعم للمعاينة خلال 0.3 ثانية.
- تغيير الظل: نبضة خفيفة على البطاقة.
- تحويم الأزرار: `scale: 1.03` مع احترام `prefers-reduced-motion`.
- التحميل: أيقونة Check تظهر بحركة `back.out`.
- كل الأنيميشن داخل `useGSAP` مع `scope`، وتُلغى عند `prefers-reduced-motion: reduce`.

## الوصول (A11y)

- واجهة عربية RTL افتراضيا مع رابط تخطي.
- كل عنصر تفاعلي يعمل بلوحة المفاتيح (أزرار أصلية، حقول radio أصلية).
- `aria-label` لكل زر أيقونة و`aria-live` لحالات النجاح والخطأ.
- تباين الألوان محسوب ومُعرض مباشرة في لوحة الألوان.

## النشر

```bash
npm run build
npm run start
```

يمكن النشر على أي منصة تدعم Next.js. اضبط `NEXT_PUBLIC_SITE_URL` لتوليد canonical وOG صحيحين.
