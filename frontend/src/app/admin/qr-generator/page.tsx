"use client";

import React, { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { HiQrcode, HiPrinter, HiDownload, HiExternalLink, HiZoomIn } from "react-icons/hi";
import toast from "react-hot-toast";

export default function QrGeneratorPage() {
  const { lang } = useLanguage();
  const [baseUrl, setBaseUrl] = useState("http://localhost:3000");
  const [selectedTable, setSelectedTable] = useState<number | null>(null);

  const tables = [
    { id: 1, nameUz: "1-stol", nameEn: "Table 1", capacity: 2, zoneUz: "Asosiy Zal", zoneEn: "Main Hall" },
    { id: 2, nameUz: "2-stol", nameEn: "Table 2", capacity: 4, zoneUz: "Asosiy Zal", zoneEn: "Main Hall" },
    { id: 3, nameUz: "3-stol", nameEn: "Table 3", capacity: 4, zoneUz: "Asosiy Zal", zoneEn: "Main Hall" },
    { id: 4, nameUz: "4-stol", nameEn: "Table 4", capacity: 6, zoneUz: "Asosiy Zal", zoneEn: "Main Hall" },
    { id: 5, nameUz: "5-stol", nameEn: "Table 5", capacity: 4, zoneUz: "Asosiy Zal", zoneEn: "Main Hall" },
    { id: 6, nameUz: "6-stol", nameEn: "Table 6", capacity: 8, zoneUz: "Asosiy Zal", zoneEn: "Main Hall" },
    { id: 7, nameUz: "7-stol", nameEn: "Table 7", capacity: 2, zoneUz: "Terrasa", zoneEn: "Terrace" },
    { id: 8, nameUz: "8-stol", nameEn: "Table 8", capacity: 2, zoneUz: "Terrasa", zoneEn: "Terrace" },
    { id: 9, nameUz: "9-stol", nameEn: "Table 9", capacity: 4, zoneUz: "Terrasa", zoneEn: "Terrace" },
    { id: 10, nameUz: "10-stol", nameEn: "Table 10", capacity: 4, zoneUz: "Terrasa", zoneEn: "Terrace" },
    { id: 11, nameUz: "11-stol", nameEn: "Table 11", capacity: 10, zoneUz: "VIP Xona 1", zoneEn: "VIP Room 1" },
    { id: 12, nameUz: "12-stol", nameEn: "Table 12", capacity: 12, zoneUz: "VIP Xona 2", zoneEn: "VIP Room 2" },
  ];

  const handlePrint = (tableId: number) => {
    toast.success(
      lang === "uz" ? `${tableId}-stol uchun QR Kod chop etilmoqda...` : "Printing QR Code..."
    );
    
    // Open a new print window with clean styled QR code card
    const tableObj = tables.find(t => t.id === tableId);
    if (!tableObj) return;

    const qrUrl = `${baseUrl}/?table=${tableObj.id}`;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Osio Table ${tableObj.id} QR</title>
          <style>
            body {
              background: #000;
              color: #fff;
              font-family: 'Playfair Display', serif;
              display: flex;
              align-items: center;
              justify-content: center;
              height: 100vh;
              margin: 0;
            }
            .card {
              border: 3px solid #d4a574;
              padding: 40px;
              border-radius: 24px;
              text-align: center;
              max-width: 400px;
              background: #0d0d1a;
              box-shadow: 0 10px 30px rgba(212,165,116,0.2);
            }
            h1 {
              font-size: 38px;
              margin: 0 0 10px;
              background: linear-gradient(135deg, #d4a574, #fff);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
            }
            p {
              color: #a0a0b0;
              font-size: 14px;
              margin: 0 0 30px;
            }
            .qr-box {
              background: #fff;
              padding: 20px;
              border-radius: 16px;
              display: inline-block;
              margin-bottom: 24px;
            }
            .qr-placeholder {
              width: 200px;
              height: 200px;
              background: #000;
              display: flex;
              align-items: center;
              justify-content: center;
              border-radius: 10px;
              color: #d4a574;
              font-size: 11px;
              font-weight: bold;
              position: relative;
            }
            .table-number {
              font-size: 24px;
              color: #d4a574;
              font-weight: bold;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .instructions {
              font-size: 13px;
              color: #d4a574;
              margin-top: 15px;
              border-top: 1px dashed rgba(212,165,116,0.3);
              padding-top: 15px;
            }
          </style>
        </head>
        <body>
          <div class="card">
            <h1>Osio Restaurant</h1>
            <p>Scan to view menu & place order</p>
            <div class="qr-box">
              <div class="qr-placeholder">
                <svg width="150" height="150" viewBox="0 0 24 24" fill="none" stroke="#d4a574" stroke-width="1.5">
                  <path d="M3 3h6v6H3V3zm0 12h6v6H3v-6zm12-12h6v6h-6V3zm3 15h3v3h-3v-3zm0-3h3v3h-3v-3zm-3 3h3v3h-3v-3zm-3-3h3v3h-3v-3zM15 15h3v3h-3v-3z" />
                </svg>
                <div style="position: absolute; bottom: 8px; font-size: 8px; color: #fff;">${qrUrl}</div>
              </div>
            </div>
            <div class="table-number">${lang === "uz" ? tableObj.nameUz : tableObj.nameEn}</div>
            <div class="instructions">${lang === "uz" ? "Kamerangizni QR-kodga qarating" : "Point your camera at the QR code"}</div>
          </div>
          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const t = (uz: string, ru: string, en: string) => lang === "uz" ? uz : lang === "ru" ? ru : en;

  return (
    <div className="page-enter">
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: "var(--foreground)", fontFamily: "'Playfair Display', serif" }}>
          {t("📲 QR Kodlar Generatori", "📲 Генератор QR-Кодов", "📲 QR Code Generator")}
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>
          {t("Stollar uchun maxsus buyurtma QR-kodlarini yaratish, chop etish va boshqarish", "Создание, печать и управление QR-кодами для столов", "Generate, print, and manage ordering QR codes for restaurant tables")}
        </p>
      </div>

      {/* Configuration Card */}
      <div className="admin-card" style={{ marginBottom: 32, padding: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)", marginBottom: 16 }}>
          🛠️ {t("Tizim sozlamalari", "Настройки системы", "System Settings")}
        </h3>
        <div>
          <label style={{ color: "var(--text-muted)", fontSize: 12, display: "block", marginBottom: 8 }}>
            {t("Restoran asosiy sayt manzili (Base URL)", "Базовый URL ресторана", "Base Restaurant URL")}
          </label>
          <div style={{ display: "flex", gap: 12 }}>
            <input
              className="input-field"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="e.g. https://osiorestaurant.uz"
              style={{ maxWidth: 400 }}
            />
            <span style={{ display: "flex", alignItems: "center", fontSize: 13, color: "var(--text-deep-muted)" }}>
              {t("Misol: ", "Пример: ", "Example: ")} {baseUrl}/?table=5
            </span>
          </div>
        </div>
      </div>

      {/* Tables QR Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
        {tables.map((table) => {
          const qrLink = `${baseUrl}/?table=${table.id}`;
          return (
            <div key={table.id} className="admin-card glass-hover" style={{ padding: 20, textAlign: "center" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <span className="badge badge-active" style={{ fontSize: 11 }}>
                  {lang === "uz" ? table.zoneUz : table.zoneEn}
                </span>
                <span style={{ fontSize: 12, color: "var(--text-deep-muted)" }}>
                  👥 {table.capacity} {lang === "uz" ? "kishilik" : "seats"}
                </span>
              </div>

              {/* QR Preview Graphic */}
              <div style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px dashed var(--border-color)",
                borderRadius: 16,
                padding: 24,
                marginBottom: 20,
                display: "inline-block",
                width: "100%",
                boxSizing: "border-box"
              }}>
                <div style={{
                  background: "#fff",
                  padding: 12,
                  borderRadius: 12,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                  marginBottom: 12
                }}>
                  <svg width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="#0a0a0a" strokeWidth="2">
                    <path d="M3 3h6v6H3V3zm0 12h6v6H3v-6zm12-12h6v6h-6V3zm3 15h3v3h-3v-3zm0-3h3v3h-3v-3zm-3 3h3v3h-3v-3zm-3-3h3v3h-3v-3zM15 15h3v3h-3v-3z" />
                  </svg>
                </div>
                <h4 style={{ color: "var(--foreground)", fontSize: 16, fontWeight: 700, margin: "0 0 4px" }}>
                  {lang === "uz" ? table.nameUz : table.nameEn}
                </h4>
                <p style={{ color: "var(--text-deep-muted)", fontSize: 11, margin: 0, wordBreak: "break-all" }}>
                  {qrLink}
                </p>
              </div>

              {/* Actions */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <button
                  onClick={() => handlePrint(table.id)}
                  className="btn-gold"
                  style={{ padding: 10, fontSize: 13, justifyContent: "center" }}
                >
                  <HiPrinter /> {t("Chop etish", "Печать", "Print")}
                </button>
                <a
                  href={qrLink}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline"
                  style={{ padding: 10, fontSize: 13, textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
                >
                  <HiExternalLink /> {t("Skanerlash", "Открыть", "Scan")}
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
