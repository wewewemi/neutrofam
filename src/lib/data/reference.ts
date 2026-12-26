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
    description: "امولسیفایرها و نرم‌کننده‌ها برای ترکیب آب و روغن",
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
    description: "هنگام ثبت سفارش مبلغی از حساب شما کسر نمی‌شود.",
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
      "در نوتروفام می‌توانید مواد اولیهٔ شوینده، آرایشی، بهداشتی و صنعتی را پیدا کنید. از سورفکتانت‌ها و حلال‌ها تا امولسیفایرها و نگهدارنده‌ها، محصولات بر اساس کاربردشان دسته‌بندی شده‌اند.",
  },
  {
    id: "f2",
    category: "general",
    question: "می‌توانم فقط یک بسته بخرم؟",
    answer:
      "بله، برای بیشتر محصولات می‌توانید یک بسته سفارش دهید. حداقل تعداد را در صفحهٔ محصول ببینید. برای خرید عمده با تیم فروش تماس بگیرید.",
  },
  {
    id: "f3",
    category: "ordering",
    question: "چطور سفارشم را پیگیری کنم؟",
    answer:
      "بعد از ثبت سفارش، کد پیگیری را نگه دارید. در صفحهٔ «پیگیری سفارش» کد یا شمارهٔ موبایلی را که با آن خرید کرده‌اید وارد کنید. وضعیت سفارش را در بخش «سفارش‌های من» هم می‌بینید.",
  },
  {
    id: "f4",
    category: "ordering",
    question: "حداقل مقدار سفارش (MOQ) هر محصول چقدر است؟",
    answer:
      "حداقل سفارش را در صفحهٔ هر محصول ببینید. برای بیشتر مواد یک بسته کافی است. برای بعضی مواد تخصصی باید تعداد بیشتری سفارش دهید.",
  },
  {
    id: "f5",
    category: "shipping",
    question: "ارسال سفارش‌ها چگونه انجام می‌شود؟",
    answer:
      "با توجه به حجم سفارش و مقصد، می‌توانید پست پیشتاز، تیپاکس یا باربری را انتخاب کنید. برای تحویل همان‌روز در تهران، پیک اکسپرس را انتخاب کنید. هزینهٔ باربری سفارش‌های عمده را هنگام تحویل می‌پردازید.",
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
      "برای دریافت برگهٔ ایمنی (SDS)، برگهٔ فنی (TDS) یا گواهی آنالیز (COA)، نام محصول و مدرک مورد نیازتان را از صفحهٔ «تماس با ما» برای کارشناسان فروش بفرستید.",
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
      "هنگام ثبت سفارش مبلغی از حساب شما کسر نمی‌شود. برای خرید عمده یا سازمانی می‌توانید از تیم فروش پیش‌فاکتور و شرایط پرداخت را بخواهید. اگر کد تخفیف دارید، آن را در مرحلهٔ تسویه‌حساب وارد کنید.",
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
      "پیش از خرید، کارشناسان فروش مشخصات فنی محصول و قیمت نهایی را تأیید می‌کنند.",
  },
  {
    id: "f12",
    category: "technical",
    question: "برای انتخاب مواد اولیه فرمولاسیون راهنمایی می‌دهید؟",
    answer:
      "بله، برای مشاورهٔ رایگان از صفحهٔ «تماس با ما» پیام بدهید. کاربرد محصول و ویژگی‌هایی را که برایتان مهم است بنویسید تا در انتخاب سورفکتانت، امولسیفایر یا نگهدارنده راهنمایی‌تان کنیم.",
  },
];
