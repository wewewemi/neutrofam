"use client";

import { useEffect, useMemo } from "react";
import { useHashRoute, navigate } from "@/lib/router";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { MobileDrawer } from "@/components/layout/mobile-drawer";
import { BottomNav, BottomNavSpacer } from "@/components/layout/bottom-nav";
import { SearchModal } from "@/components/modals/search-modal";
import { QuickViewModal } from "@/components/modals/quick-view-modal";
import { AuthModal } from "@/components/modals/auth-modal";
import { EmptyState } from "@/components/shared/ui-bits";

import { Hero, CategoryGrid, BestsellersSection, OffersSection, FormulationsSection, WhyUsSection, QualitySection, BrandsSection, BlogSection } from "@/components/home/sections";
import { ProductsPage } from "@/components/pages/products-page";
import { ProductDetailPage } from "@/components/pages/product-detail-page";
import { CategoriesPage } from "@/components/pages/categories-page";
import { CartPage } from "@/components/pages/cart-page";
import { CheckoutPage } from "@/components/pages/checkout-page";
import { AddressFormPage } from "@/components/pages/address-page";
import { OrderSuccessPage, TrackOrderPage } from "@/components/pages/order-pages";
import { useAuth, useHydrated } from "@/lib/stores";
import { useUI } from "@/lib/stores/ui";
import { AccountPage } from "@/components/pages/account-page";
import { WishlistPage } from "@/components/pages/wishlist-compare-pages";
import { BlogPage } from "@/components/pages/blog-page";
import { BlogPostPage } from "@/components/pages/blog-post-page";
import { FaqPage } from "@/components/pages/faq-page";
import { AboutPage } from "@/components/pages/about-page";
import { ContactPage } from "@/components/pages/contact-page";
import { PrivacyPage, ShippingPolicyPage, TermsPage } from "@/components/pages/policy-pages";
import { FormulationsPage, FormulationCalculatorPage } from "@/components/pages/formulations-page";
/* ------------------------------------------------------------------ */
/* Home                                                                */
/* ------------------------------------------------------------------ */

function HomePage() {
  return (
    <>
      <Hero />
      <CategoryGrid />
      <BestsellersSection />
      <OffersSection />
      <FormulationsSection />
      <WhyUsSection />
      <QualitySection />
      <BrandsSection />
      <BlogSection />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Route → view + document title                                       */
/* ------------------------------------------------------------------ */

const routeTitles: [string, string][] = [
  ["/products", "فروشگاه محصولات"],
  ["/formulations", "فرمولاسیون سفارشی"],
  ["/categories", "دسته‌بندی محصولات"],
  ["/cart", "سبد خرید"],
  ["/checkout", "تسویه حساب"],
  ["/address", "افزودن آدرس"],
  ["/order-success", "ثبت سفارش"],
  ["/track-order", "پیگیری سفارش"],
  ["/account", "حساب کاربری"],
  ["/wishlist", "علاقه‌مندی‌ها"],
  ["/blog", "مجله نوتروفام"],
  ["/faq", "سوالات متداول"],
  ["/about", "درباره نوتروفام"],
  ["/contact", "تماس با ما"],
  ["/privacy", "حریم خصوصی"],
  ["/shipping-policy", "ارسال و مرجوعی"],
  ["/terms", "قوانین و مقررات"],
];

export default function Page() {
  const route = useHashRoute();
  const { path, query } = route;
  const hydrated = useHydrated();
  const openAuthModal = useUI((state) => state.openAuthModal);
  const isAccount = path === "/account" || path.startsWith("/account/");
  const isLoginLink = path === "/login" || path === "/register";

  useEffect(() => {
    if (!hydrated || (!isLoginLink && !isAccount)) return;
    const user = useAuth.getState().user;
    if (isAccount && user) return;

    const redirect = isLoginLink ? query.get("redirect") : path;
    const target = redirect && redirect.startsWith("/") && !redirect.startsWith("//")
      && !/^\/(login|register)(?:\?|$)/.test(redirect)
      ? redirect
      : "/account";

    navigate(user ? target : "/", { replace: true });
    if (!user) openAuthModal(target);
  }, [hydrated, isAccount, isLoginLink, path, query, openAuthModal]);

  useEffect(() => {
    const found = routeTitles.find(([p]) => path === p || path.startsWith(`${p}/`));
    const title = path === "/" ? "نوتروفام | مرجع تخصصی مواد اولیه شیمیایی و صنعتی" : found ? `${found[1]} | نوتروفام` : "نوتروفام NEUTROFAM";
    document.title = title;
  }, [path]);

  const view = useMemo(() => {
    if (path === "/") return <HomePage />;
    if (path === "/products") return <ProductsPage />;
    if (path.startsWith("/product/")) return <ProductDetailPage />;
    if (path === "/formulations") return <FormulationsPage />;
    if (path.startsWith("/formulations/")) return <FormulationCalculatorPage key={path} />;
    if (path === "/categories") return <CategoriesPage />;
    if (path === "/cart") return <CartPage />;
    if (path === "/checkout") return <CheckoutPage />;
    if (path === "/address/new" || path === "/address") return <AddressFormPage />;
    if (path === "/order-success") return <OrderSuccessPage />;
    if (path === "/track-order") return <TrackOrderPage />;
    if (isLoginLink) return <HomePage />;
    if (isAccount) return <AccountPage />;
    if (path === "/wishlist") return <WishlistPage />;
    if (path === "/blog") return <BlogPage />;
    if (path.startsWith("/blog/")) return <BlogPostPage />;
    if (path === "/faq") return <FaqPage />;
    if (path === "/about") return <AboutPage />;
    if (path === "/contact") return <ContactPage />;
    if (path === "/privacy") return <PrivacyPage />;
    if (path === "/shipping-policy") return <ShippingPolicyPage />;
    if (path === "/terms") return <TermsPage />;
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          title="صفحه مورد نظر پیدا نشد"
          description="ممکن است آدرس تغییر کرده باشد. از منوی بالا مسیر خود را انتخاب کنید."
        />
        <div className="flex justify-center">
          <button
            onClick={() => navigate("/")}
            className="h-11 px-6 rounded-xl bg-navy-900 text-white font-bold text-sm"
          >
            بازگشت به خانه
          </button>
        </div>
      </div>
    );
  }, [path, isAccount, isLoginLink]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">{view}</main>
      <Footer />
      {(path.startsWith("/product/") || path.startsWith("/formulations/") || path === "/cart" || path === "/checkout") && (
        <div aria-hidden className="h-[73px] md:h-[calc(73px+env(safe-area-inset-bottom))] lg:hidden" />
      )}
      <BottomNavSpacer />
      <BottomNav />
      <MobileDrawer />
      <SearchModal />
      <QuickViewModal />
      {/* mounted after QuickViewModal so, with equal z-index, the login
          modal paints on top when opened from the quick view */}
      <AuthModal />
    </div>
  );
}
