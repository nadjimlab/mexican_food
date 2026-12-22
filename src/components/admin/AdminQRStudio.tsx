import React, { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import { Download, FileText, Plus, Printer, RefreshCw, Trash2 } from 'lucide-react';
import { ADMIN_STRINGS } from '../../i18n/adminTranslations';
import { tText } from '../../i18n/translations';
import { deleteTable, saveTable } from '../../services/firestoreService';
import type { DiningTable, Language, QRType, RestaurantSettings } from '../../types/restaurant';

interface AdminQRStudioProps {
  tables: DiningTable[];
  settings: RestaurantSettings;
  lang: Language;
  user: User;
  isSeeded: boolean;
}

/**
 * Responsive QR canvas preview sized cleanly via ResizeObserver so canvases
 * never clip on 320px narrow devices, foldables, or desktop/ultrawide grids.
 */
const ResponsiveQRCanvas: React.FC<{ value: string; code: string; generatingLabel: string }> = ({
  value,
  code,
  generatingLabel,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [boxSize, setBoxSize] = useState(192);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.floor(entry.contentRect.width);
        if (w > 0) setBoxSize(Math.min(220, Math.max(120, w)));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    QRCode.toCanvas(
      canvas,
      value,
      {
        width: Math.max(120, boxSize - 20),
        margin: 1,
        errorCorrectionLevel: 'H',
        color: { dark: '#101010', light: '#FFFFFF' },
      },
      (err) => {
        if (!cancelled && !err) setRendered(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [value, boxSize]);

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[192px] aspect-square rounded-2xl bg-white p-2.5 flex items-center justify-center mx-auto"
    >
      <canvas
        ref={canvasRef}
        aria-label={`QR ${code}`}
        className={`max-w-full max-h-full ${rendered ? 'block' : 'hidden'}`}
      />
      {!rendered && <div className="text-xs text-black">{generatingLabel}</div>}
      {rendered && (
        <div className="absolute w-10 h-10 rounded-lg bg-[#101010] border-2 border-[#D4AF37] flex items-center justify-center pointer-events-none">
          <span className="font-display text-sm font-bold text-[#E53935]">39</span>
        </div>
      )}
    </div>
  );
};

export const AdminQRStudio: React.FC<AdminQRStudioProps> = ({
  tables,
  settings,
  lang,
  user,
}) => {
  const t = ADMIN_STRINGS[lang].qr;
  const [baseUrl, setBaseUrl] = useState<string>(() => {
    const saved = localStorage.getItem('mf39_qr_base_url');
    return saved || window.location.origin;
  });
  const [newCode, setNewCode] = useState('');
  const [newZone, setNewZone] = useState('Main Hall');
  const [newSeats, setNewSeats] = useState(4);
  const [newType, setNewType] = useState<QRType>('table');
  const [creating, setCreating] = useState(false);

  const normalizedOrigin = baseUrl.replace(/\/+$/, '');

  useEffect(() => {
    localStorage.setItem('mf39_qr_base_url', baseUrl);
  }, [baseUrl]);

  const handleCreateTable = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = newCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (cleanCode.length < 2) return;
    setCreating(true);
    try {
      const targetPath =
        newType === 'restaurant'
          ? '/menu'
          : newType === 'takeaway'
            ? '/menu?mode=takeaway'
            : `/menu?table=${cleanCode}`;
      await saveTable(
        {
          id: `table_${cleanCode.toLowerCase()}_${Date.now()}`,
          code: cleanCode,
          label: {
            ar: newType === 'table' ? `طاولة ${cleanCode}` : cleanCode,
            fr: newType === 'table' ? `Table ${cleanCode}` : cleanCode,
            en: newType === 'table' ? `Table ${cleanCode}` : cleanCode,
          },
          zone: newZone.trim() || 'Main Hall',
          seats: newSeats,
          qrType: newType,
          targetPath,
          isActive: true,
        },
        true,
        user,
      );
      setNewCode('');
    } finally {
      setCreating(false);
    }
  };

  const downloadPng = async (tbl: DiningTable) => {
    const fullUrl = `${normalizedOrigin}${tbl.targetPath}`;
    const canvas = document.createElement('canvas');
    const size = 760;
    canvas.width = size;
    canvas.height = 920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#101010';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(settings.restaurantName, size / 2, 92);

    ctx.fillStyle = '#D4AF37';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`${tbl.code} · ${tbl.zone}`, size / 2, 138);

    const qrCanvas = document.createElement('canvas');
    await QRCode.toCanvas(qrCanvas, fullUrl, {
      width: 560,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: { dark: '#101010', light: '#FFFFFF' },
    });

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(100, 170, 560, 560);
    ctx.drawImage(qrCanvas, 100, 170);

    ctx.fillStyle = '#101010';
    ctx.fillRect(size / 2 - 46, 170 + 280 - 46, 92, 92);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 4;
    ctx.strokeRect(size / 2 - 46, 170 + 280 - 46, 92, 92);
    ctx.fillStyle = '#E53935';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText('39', size / 2, 170 + 280 + 14);

    ctx.fillStyle = '#BDBDBD';
    ctx.font = '22px Cairo, sans-serif';
    ctx.fillText(t.scanCaption, size / 2, 795);
    ctx.font = '16px monospace';
    ctx.fillText(fullUrl, size / 2, 835);

    const link = document.createElement('a');
    link.download = `${settings.restaurantName.replace(/\s+/g, '_')}_QR_${tbl.code}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const downloadSvg = async (tbl: DiningTable) => {
    const fullUrl = `${normalizedOrigin}${tbl.targetPath}`;
    const svgString = await QRCode.toString(fullUrl, {
      type: 'svg',
      margin: 2,
      errorCorrectionLevel: 'H',
      color: { dark: '#101010', light: '#FFFFFF' },
    });
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `QR_${tbl.code}.svg`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportA4PdfSheet = async () => {
    const docPdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const activeTables = tables.filter((tbl) => tbl.isActive);
    const cols = 2;
    const rows = 3;
    const perPage = cols * rows;

    for (let i = 0; i < activeTables.length; i++) {
      if (i > 0 && i % perPage === 0) {
        docPdf.addPage();
      }
      const idxOnPage = i % perPage;
      const col = idxOnPage % cols;
      const row = Math.floor(idxOnPage / cols);
      const x = 15 + col * 92;
      const y = 18 + row * 88;
      const tbl = activeTables[i];
      const fullUrl = `${normalizedOrigin}${tbl.targetPath}`;
      const qrDataUrl = await QRCode.toDataURL(fullUrl, {
        width: 400,
        margin: 1,
        errorCorrectionLevel: 'H',
      });

      docPdf.setDrawColor(212, 175, 55);
      docPdf.setFillColor(20, 20, 20);
      docPdf.roundedRect(x, y, 86, 80, 4, 4, 'FD');

      docPdf.setTextColor(255, 255, 255);
      docPdf.setFontSize(12);
      docPdf.text(settings.restaurantName, x + 43, y + 9, { align: 'center' });

      docPdf.setTextColor(212, 175, 55);
      docPdf.setFontSize(11);
      docPdf.text(`${tbl.code} · ${tbl.zone}`, x + 43, y + 15, { align: 'center' });

      docPdf.setFillColor(255, 255, 255);
      docPdf.rect(x + 20, y + 19, 46, 46, 'F');
      docPdf.addImage(qrDataUrl, 'PNG', x + 21, y + 20, 44, 44);

      docPdf.setTextColor(200, 200, 200);
      docPdf.setFontSize(7.5);
      docPdf.text('Scan to view menu & order', x + 43, y + 71, { align: 'center' });
      docPdf.text(tbl.targetPath, x + 43, y + 76, { align: 'center' });
    }

    docPdf.save('MEXICAN_FOOD_39_QR_A4_Sheets.pdf');
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="rounded-2xl bg-[#1C1C1C] border border-white/10 p-4 sm:p-5 space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-white">{t.title}</h3>
            <p className="text-xs text-[#BDBDBD] prose-measure">{t.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={exportA4PdfSheet}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#c49f2d] text-black text-xs font-bold cursor-pointer"
            >
              <FileText className="w-4 h-4 shrink-0" /> {t.exportPdf}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#101010] border border-white/15 text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" /> {t.printSheet}
            </button>
          </div>
        </div>

        {/* Production Base URL Config */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-white/10">
          <label className="text-xs font-semibold text-[#BDBDBD] shrink-0">
            {t.productionDomain}
          </label>
          <input
            type="url"
            dir="ltr"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="https://mexicanfood39.com"
            className="flex-1 min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white font-mono-num"
          />
          <button
            type="button"
            onClick={() => setBaseUrl(window.location.origin)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-[#101010] border border-white/10 text-xs text-[#BDBDBD] hover:text-white cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 shrink-0" /> {t.resetOrigin}
          </button>
        </div>

        {/* Add Table Form */}
        <form onSubmit={handleCreateTable} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-white/10">
          <input
            required
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            placeholder={t.tableCodePlaceholder}
            className="min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white uppercase"
          />
          <input
            value={newZone}
            onChange={(e) => setNewZone(e.target.value)}
            placeholder={t.zonePlaceholder}
            className="min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white"
          />
          <input
            type="number"
            min={1}
            max={30}
            value={newSeats}
            onChange={(e) => setNewSeats(Number(e.target.value))}
            placeholder={t.seatsPlaceholder}
            className="min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white font-mono-num"
          />
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as QRType)}
            className="min-h-[44px] rounded-xl bg-[#101010] border border-white/10 px-3 text-xs text-white"
          >
            <option value="table">{t.types.table}</option>
            <option value="takeaway">{t.types.takeaway}</option>
            <option value="restaurant">{t.types.restaurant}</option>
          </select>
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#E53935] disabled:opacity-40 text-white text-xs font-semibold sm:col-span-2 lg:col-span-1 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" /> {t.addQrBtn}
          </button>
        </form>
      </div>

      {/* QR Cards Grid (Print-Ready) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 sm:gap-6">
        {tables.map((tbl) => {
          const fullUrl = `${normalizedOrigin}${tbl.targetPath}`;
          return (
            <div
              key={tbl.id}
              className="rounded-2xl bg-[#1C1C1C] border border-white/10 p-4 sm:p-5 flex flex-col items-center text-center space-y-4 print:border-black print:bg-white print:text-black min-w-0"
            >
              <div className="w-full flex items-center justify-between gap-2 text-xs text-[#BDBDBD] no-print">
                <span className="font-semibold text-[#D4AF37] uppercase truncate">{t.types[tbl.qrType]}</span>
                <span className="shrink-0">
                  {tbl.zone} · {tbl.seats} {t.seatsUnit}
                </span>
              </div>

              <div>
                <div className="font-display text-2xl font-bold text-white print:text-black">
                  {tbl.code}
                </div>
                <div className="text-xs text-[#BDBDBD] print:text-black">{tText(tbl.label, lang)}</div>
              </div>

              <ResponsiveQRCanvas value={fullUrl} code={tbl.code} generatingLabel={t.generating} />

              <div className="w-full text-[11px] font-mono-num text-[#BDBDBD] truncate px-2">
                {fullUrl}
              </div>

              <div className="w-full flex items-center justify-center gap-2 pt-2 border-t border-white/10 no-print">
                <button
                  type="button"
                  onClick={() => downloadPng(tbl)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl bg-[#101010] border border-white/15 text-xs font-semibold text-white hover:border-[#D4AF37] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" /> PNG
                </button>
                <button
                  type="button"
                  onClick={() => downloadSvg(tbl)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl bg-[#101010] border border-white/15 text-xs font-semibold text-white hover:border-[#D4AF37] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" /> SVG
                </button>
                <button
                  type="button"
                  onClick={() => deleteTable(tbl.id, tbl.code, user)}
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-[#101010] border border-white/15 flex items-center justify-center text-[#BDBDBD] hover:text-[#E53935] shrink-0 cursor-pointer"
                  aria-label="Delete table"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
