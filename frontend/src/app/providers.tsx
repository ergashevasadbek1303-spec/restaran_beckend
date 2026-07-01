"use client";

import React from "react";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { CartProvider } from "@/context/CartContext";
import { Toaster } from "react-hot-toast";
import ScrollToTop from "@/components/layout/ScrollToTop";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import PageLoader from "@/components/layout/PageLoader";
import PromoBanner from "@/components/ui/PromoBanner";
import CursorGlow from "@/components/ui/CursorGlow";
import StickyMobileCTA from "@/components/ui/StickyMobileCTA";
import CartDrawer from "@/components/layout/CartDrawer";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <CartProvider>
          <AuthProvider>
            <PageLoader />
            <PromoBanner />
            <CursorGlow />
            {children}
            <ScrollToTop />
            <WhatsAppButton />
            <CartDrawer />
            <StickyMobileCTA />
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: "#1a1a2e",
                  color: "#ededed",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "12px",
                },
                success: { iconTheme: { primary: "#d4a574", secondary: "#0a0a0a" } },
                error: { iconTheme: { primary: "#ef4444", secondary: "#0a0a0a" } },
              }}
            />
          </AuthProvider>
        </CartProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}


