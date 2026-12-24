import { Brand, Category, FaqItem, Solution, ShippingMethod, PaymentMethod } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export const categories: Category[] = [
  {
    id: "raw-materials",
    name: "مواد اولیه شیمیایی",
    englishName: "Chemical Raw Materials",
    description: "مواد اولیه پایه برای تولید محصولات شوینده، آرایشی و صنعتی",
    image: "/images/content/cat-raw.png",
    icon: "FlaskConical",
    featured: true,
  },
  {
    id: "industrial",
    name: "مواد شیمیایی صنعتی",
    englishName: "Industrial Chemicals",
    description: "مواد شیمیایی مورد نیاز صنایع تولیدی، تصفیه آب و خطوط تولید",
    image: "/images/content/cat-industrial.png",
    icon: "Factory",
    featured: true,
  },
  {
    id: "detergent-ingredients",
    name: "مواد اولیه شوینده",
    englishName: "Detergent Ingredients",
    description: "مواد اولیه مایعات ظرفشویی، شامپو، مایع دستشویی و پودر لباسشویی",
    image: "/images/content/cat-detergent.png",
    icon: "SprayCan",
    featured: true,
  },
  {
    id: "personal-care",
    name: "مواد اولیه آرایشی و بهداشتی",
    englishName: "Personal Care Ingredients",
    description: "مواد اولیه محصولات مراقبت از پوست، مو و بهداشت شخصی",
    image: "/images/content/cat-personal.png",
    icon: "Sparkles",
    featured: true,
  },
  {
    id: "hygiene",
    name: "محصولات بهداشتی",
    englishName: "Hygiene Products",
    description: "محصولات بهداشتی آماده برای مصارف عمومی و سازمانی",
    image: "/images/content/cat-hygiene.png",
    icon: "ShieldCheck",
    featured: true,
  },
  {
    id: "laboratory",
    name: "مواد آزمایشگاهی",
    englishName: "Laboratory Materials",
    description: "معرف‌ها، حلال‌ها و مواد مصرفی آزمایشگاهی با درجه خلوص بالا",
    image: "/images/content/cat-laboratory.png",
    icon: "Microscope",
    featured: true,
  },
  {
    id: "surfactants",
    name: "سورفکتانت‌ها",
    englishName: "Surfactants",
    description: "مواد فعال سطحی آنیونی، کاتیونی و غیر یونی",
    image: null,
    icon: "Waves",
  },
  {
    id: "solvents",
    name: "حلال‌ها",
    englishName: "Solvents",
    description: "حلال‌های آلی و معدنی برای صنایع مختلف",
    image: null,
    icon: "Droplets",
  },
  {
    id: "acids-bases",
    name: "اسیدها و بازها",
    englishName: "Acids & Bases",
    description: "اسیدها و قلیاهای صنعتی با گریدهای متنوع",
    image: null,
    icon: "Atom",
  },
  {
    id: "preservatives",
    name: "مواد نگهدارنده",
    englishName: "Preservatives",
    description: "سیستم‌های نگهدارنده برای محصولات آرایشی و شوینده",
    image: null,
    icon: "ShieldPlus",
  },
  {
    id: "emulsifiers",
    name: "امولسیفایرها",
    englishName: "Emulsifiers",
    description: "امولسیفایرها و نرم‌کننده‌ها برای فرمولاسیون‌های وتری",
    image: null,
    icon: "Blend",
  },
  {
    id: "oils-waxes",
    name: "روغن‌ها و موم‌ها",
    englishName: "Oils & Waxes",
    description: "روغن‌های پایه، موم‌ها و استرها برای مصارف صنعتی و آرایشی",
    image: null,
    icon: "Droplet",
  },
];

/* ------------------------------------------------------------------ */
/* Brands / manufacturers                                              */
/* ------------------------------------------------------------------ */

export const brands: Brand[] = [
  {
    id: "basf",
    name: "BASF",
    country: "آلمان",
    description: "بزرگ‌ترین تولیدکننده مواد شیمیایی جهان",
  },
  {
    id: "dow",
    name: "Dow Chemical",
    country: "آمریکا",
    description: "تولیدکننده مواد شیمیایی، پلاستیک و مواد اولیه صنعتی",
  },
  {
    id: "clariant",
    name: "Clariant",
    country: "سوئیس",
    description: "تخصص در مواد فعال سطحی و افزودنی‌های تخصصی",
  },
  {
    id: "croda",
    name: "Croda",
    country: "انگلستان",
    description: "مواد اولیه آرایشی، بهداشتی و امولسیفایرهای پیشرفته",
  },
  {
    id: "solvay",
    name: "Solvay",
    country: "بلژیک",
    description: "مواد شیمیایی تخصصی و پلیمرهای عملکردی",
  },
  {
    id: "kao",
    name: "Kao Chemicals",
    country: "ژاپن",
    description: "سورفکتانت‌ها و مواد اولیه شوینده با کیفیت بالا",
  },
  {
    id: "galaxy",
    name: "Galaxy Surfactants",
    country: "هند",
    description: "تولیدکننده تخصصی سورفکتانت و مواد اولیه مراقبت شخصی",
  },
  {
    id: "domestic",
    name: "تولید داخل",
    country: "ایران",
    description: "مواد اولیه با کیفیت مطابق استانداردهای ملی",
  },
];

/* ------------------------------------------------------------------ */
/* Provinces of Iran                                                   */
/* ------------------------------------------------------------------ */

export const provinces: string[] = [
  "تهران",
  "اصفهان",
  "خراسان رضوی",
  "فارس",
  "آذربایجان شرقی",
  "آذربایجان غربی",
  "البرز",
  "گیلان",
  "مازندران",
  "خوزستان",
  "کرمان",
  "قم",
  "یزد",
  "کرمانشاه",
  "هرمزگان",
  "سیستان و بلوچستان",
  "گلستان",
  "لرستان",
  "همدان",
  "اردبیل",
  "زنجان",
  "قزوین",
  "مرکزی",
  "سمنان",
  "بوشهر",
  "کردستان",
  "چهارمحال و بختیاری",
  "خراسان شمالی",
  "خراسان جنوبی",
  "کهگیلویه و بویراحمد",
  "ایلام",
];

/* ------------------------------------------------------------------ */
/* Shipping & payment                                                  */
/* ------------------------------------------------------------------ */

export const shippingMethods: ShippingMethod[] = [
  {
    id: "tipax",
    name: "تیپاکس (پس‌کرایه)",
    description: "ارسال با باربری تیپاکس به سراسر کشور",
    cost: 0,
    eta: "۳ تا ۵ روز کاری",
  },
  {
    id: "post",
    name: "پست پیشتاز",
    description: "مناسب سفارش‌های سبک و کم‌حجم",
    cost: 89000,
    eta: "۳ تا ۷ روز کاری",
  },
  {
    id: "express",
    name: "پیک اکسپرس (تهران)",
    description: "تحویل فوری در تهران در همان روز",
    cost: 180000,
    eta: "همان روز یا روز بعد",
  },
  {
    id: "freight",
    name: "باربری تریلی / کامیون",
    description: "مناسب سفارش‌های عمده بالای یک تن",
    cost: 0,
    eta: "۲ تا ۴ روز کاری",
  },
];

export const paymentMethods: PaymentMethod[] = [
  {
    id: "online",
    name: "پرداخت آنلاین",
    description: "پرداخت امن با درگاه بانکی (در نسخه نمایشی شبیه‌سازی می‌شود)",
  },
];

/* ------------------------------------------------------------------ */
/* Discount codes                                                      */
/* ------------------------------------------------------------------ */

export interface DiscountCode {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minAmount: number;
  description: string;
}

export const discountCodes: DiscountCode[] = [
  {
    code: "NEUTRO10",
    type: "percent",
    value: 10,
    minAmount: 1000000,
    description: "۱۰٪ تخفیف برای سفارش‌های بالای ۱٬۰۰۰٬۰۰۰ تومان",
  },
  {
    code: "WELCOME",
    type: "fixed",
    value: 500000,
    minAmount: 2000000,
    description: "۵۰۰٬۰۰۰ تومان اعتبار اولین خرید بالای ۲٬۰۰۰٬۰۰۰ تومان",
  },
  {
    code: "BULK15",
    type: "percent",
    value: 15,
    minAmount: 20000000,
    description: "۱۵٪ تخفیف ویژه خرید عمده بالای ۲۰٬۰۰۰٬۰۰۰ تومان",
  },
];

/* ------------------------------------------------------------------ */
/* Industrial solutions                                                */
/* ------------------------------------------------------------------ */

export const solutions: Solution[] = [
  {
    id: "detergent-mfg",
    title: "تولید محصولات شوینده",
    description:
      "کیت کامل مواد اولیه خطوط تولید مایع ظرفشویی، مایع دستشویی، شامپو و پودر لباسشویی با فرمولاسیون راهنما.",
    image: "/images/content/solutions-detergent.png",
    categories: ["surfactants", "detergent-ingredients", "preservatives"],
    icon: "SprayCan",
  },
  {
    id: "cosmetic-mfg",
    title: "صنایع آرایشی و بهداشتی",
    description:
      "امولسیفایرها، مواد نگهدارنده، روغن‌ها و فعال‌کننده‌های مورد نیاز تولید کرم، لوسیون و محصولات مراقبت از پوست.",
    image: "/images/content/solutions-cosmetic.png",
    categories: ["personal-care", "emulsifiers", "oils-waxes"],
    icon: "Sparkles",
  },
  {
    id: "industrial-mfg",
    title: "صنایع و تصفیه آب",
    description:
      "اسیدها، بازها و مواد شیمیایی صنعتی برای تصفیه آب، خنک‌کاری، تمیزکاری صنعتی و خطوط تولید.",
    image: "/images/content/solutions-industrial.png",
    categories: ["industrial", "acids-bases", "solvents"],
    icon: "Factory",
  },
];

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

export const faqItems: FaqItem[] = [
  {
    id: "f1",
    category: "general",
    question: "نوتروفام چه محصولاتی ارائه می‌دهد؟",
    answer:
      "نوتروفام تأمین‌کننده مواد اولیه شیمیایی، صنعتی، شوینده، آرایشی و بهداشتی است. مخاطبان اصلی ما کارخانه‌ها، کارگاه‌های تولیدی، آزمایشگاه‌ها، فروشگاه‌های مواد شیمیایی و مصرف‌کنندگان عمده هستند. بیش از ۱۲ گروه کاری شامل سورفکتانت‌ها، حلال‌ها، اسیدها و بازها، امولسیفایرها و مواد نگهدارنده در فروشگاه موجود است.",
  },
  {
    id: "f2",
    category: "general",
    question: "آیا امکان خرید تکی برای افراد عادی وجود دارد؟",
    answer:
      "بله؛ اکثر محصولات با حداقل سفارش کم (معمولاً یک بسته) قابل خرید هستند. برای خریدهای حجم بالا می‌توانید از طریق صفحه تماس با تیم فروش هماهنگ کنید.",
  },
  {
    id: "f3",
    category: "ordering",
    question: "فرایند ثبت و پیگیری سفارش چگونه است؟",
    answer:
      "پس از ثبت سفارش، کد پیگیری اختصاصی (مانند NF-841203) برای شما صادر می‌شود. از طریق صفحه «پیگیری سفارش» با وارد کردن کد سفارش و شماره موبایل، می‌توانید وضعیت لحظه‌ای سفارش را مشاهده کنید: در انتظار بررسی، در حال آماده‌سازی، ارسال شده و تحویل داده شده.",
  },
  {
    id: "f4",
    category: "ordering",
    question: "حداقل مقدار سفارش (MOQ) هر محصول چقدر است؟",
    answer:
      "حداقل مقدار سفارش برای هر محصول در صفحه محصول درج شده است و معمولاً معادل یک بسته بندی استاندارد است. برای برخی مواد تخصصی، حداقل سفارش بیشتر است.",
  },
  {
    id: "f5",
    category: "shipping",
    question: "ارسال سفارش‌ها چگونه انجام می‌شود؟",
    answer:
      "بسته به حجم و مقصد، ارسال با تیپاکس، پست پیشتاز، پیک اکسپرس (تهران) یا باربری تریلی انجام می‌شود. هزینه ارسال سفارش‌های عمده با باربری به عهده خریدار است (پس‌کرایه). سفارش‌های تهران با پیک اکسپرس در همان روز قابل تحویل هستند.",
  },
  {
    id: "f6",
    category: "shipping",
    question: "شرایط مرجوعی و بازگشت کالا چیست؟",
    answer:
      "در صورت مغایرت کالا با مشخصات فنی اعلام‌شده یا آسیب در حمل، تا ۷ روز پس از تحویل امکان مرجوعی وجود دارد. مواد شیمیایی باز‌شده و با بسته‌بندی آسیب‌دیده به دلیل مسائل ایمنی قابل بازگشت نیستند مگر در صورت اعلام مغایرت فنی.",
  },
  {
    id: "f7",
    category: "technical",
    question: "آیا مدارک فنی مانند SDS و TDS ارائه می‌شود؟",
    answer:
      "بله؛ برای اکثر محصولات، برگه اطلاعات ایمنی مواد (SDS/MSDS)، برگه داده فنی (TDS) و گواهی آنالیز (COA) در بخش «مدارک فنی» صفحه محصول قابل دانلود است. این اسناد برای ثبت در سامانه‌های ایمنی کارخانه‌ها ضروری است.",
  },
  {
    id: "f8",
    category: "technical",
    question: "چگونه از اصالت و کیفیت مواد مطمئن شوم؟",
    answer:
      "تمام محموله‌ها با گواهی آنالیز (COA) از تولیدکننده یا آزمایشگاه کنترل کیفیت ارسال می‌شوند. همچنین امکان ارسال نمونه برای آزمایش پیش از خرید عمده برای مشتریان صنعتی فراهم است. مشخصات فنی هر محصول شامل CAS Number و درصد خلوص در صفحه محصول درج می‌شود.",
  },
  {
    id: "f9",
    category: "payment",
    question: "روش‌های پرداخت کدام‌اند؟",
    answer:
      "پرداخت آنلاین از طریق درگاه بانکی امن انجام می‌شود. برای سفارش‌های عمده و سازمانی، امکان صدور پیش‌فاکتور رسمی و پرداخت بر اساس استعلام وجود دارد. کدهای تخفیف (مانند NEUTRO10) در مرحله پرداخت قابل اعمال هستند.",
  },
  {
    id: "f10",
    category: "payment",
    question: "آیا فاکتور رسمی صادر می‌شود؟",
    answer:
      "بله؛ برای خریدهای سازمانی فاکتور رسمی با مهر و امضا صادر می‌شود. در مرحله تسویه می‌توانید درخواست فاکتور رسمی را ثبت کنید تا پس از تأیید سفارش برای شما ارسال گردد.",
  },
  {
    id: "f11",
    category: "general",
    question: "اطلاعات فنی و قیمت‌های سایت چقدر دقیق است؟",
    answer:
      "این وب‌سایت یک نمونه نمایشی (Demo) است؛ محصولات، قیمت‌ها و مدارک فنی به صورت نمونه و برای نمایش تجربه خرید طراحی شده‌اند. پیش از خرید واقعی، اطلاعات فنی و قیمت نهایی از طریق کارشناسان فروش تأیید می‌شود.",
  },
  {
    id: "f12",
    category: "technical",
    question: "برای انتخاب مواد اولیه فرمولاسیون راهنمایی می‌دهید؟",
    answer:
      "تیم فنی نوتروفام برای انتخاب سورفکتانت، امولسیفایر، سیستم نگهدارنده و سایر مواد اولیه متناسب با فرمولاسیون شما مشاوره رایگان ارائه می‌دهد. کافی است از طریق صفحه تماس پیام بگذارید.",
  },
];
