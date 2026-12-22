import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Check, FileSpreadsheet, Loader2, Trash2, Upload, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import {
  buildExistingTxKeySet,
  type ParsedImportTransaction,
  parseBankStatementCsv,
} from '../../lib/economic/csvImport.ts';
import { ECONOMIC_UPGRADE_COPY } from '../../lib/economic/upgradesCopy.ts';
import { formatCents, todayIso } from '../../lib/utils/format.ts';
import { centsToInputValue, sumCents, tryParseMoneyToCents } from '../../lib/utils/money.ts';
import type { TransactionItem } from '../../types/domain.ts';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './economicCopy.ts';

interface TransactionImportModalProps {
  open: boolean;
  initialMode?: 'receipt' | 'csv';
  currency: string;
  categoryNames: Record<string, string>;
  onClose: () => void;
  onImported: (count: number) => void;
}

export const TransactionImportModal: React.FC<TransactionImportModalProps> = ({
  open,
  initialMode = 'receipt',
  currency,
  categoryNames,
  onClose,
  onImported,
}) => {
  const { data, setData } = useAuth();
  const { language, timezone } = useAppPreferences();
  const { celebrate } = useConfetti();
  const ic = ECONOMIC_UPGRADE_COPY[language].importModal;

  const [mode, setMode] = useState<'receipt' | 'csv'>(initialMode);
  const [rows, setRows] = useState<ParsedImportTransaction[]>([]);
  const [csvText, setCsvText] = useState('');
  const [merchantLabel, setMerchantLabel] = useState<string>('');
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [importing, setImporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const csvFileInputRef = useRef<HTMLInputElement>(null);

  const fallbackDate = todayIso(timezone);
  const existingKeys = useMemo(
    () => buildExistingTxKeySet(data?.transactions ?? []),
    [data?.transactions]
  );

  useEffect(() => {
    if (!open) return;
    setMode(initialMode);
    setErrorMsg(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !scanning && !importing) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, initialMode, onClose, scanning, importing]);

  if (!open || !data) return null;

  const selectedRows = rows.filter((r) => r.selected && r.amountCents > 0);
  const selectedIncomeCents = sumCents(
    selectedRows.filter((r) => r.type === 'income').map((r) => r.amountCents)
  );
  const selectedExpenseCents = sumCents(
    selectedRows.filter((r) => r.type === 'expense').map((r) => r.amountCents)
  );

  const handleReceiptFileChange = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setMerchantLabel('');
    setScanning(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error(ic.errorReceipt));
        reader.readAsDataURL(file);
      });
      setPreviewDataUrl(dataUrl);

      const res = await apiRequest<{
        merchant: string;
        items: Array<{
          occurredOn: string;
          type: 'income' | 'expense';
          category: string;
          amountCents: number;
          description: string;
        }>;
      }>('/api/economic/import/receipt', {
        method: 'POST',
        body: JSON.stringify({
          imageBase64: dataUrl,
          imageMimeType: file.type || 'image/jpeg',
          language,
        }),
      });

      setMerchantLabel(res.merchant || '');
      const parsed: ParsedImportTransaction[] = res.items.map((item, idx) => {
        const key = `${item.occurredOn}|${item.type}|${item.amountCents}|${item.description.toLowerCase().slice(0, 24)}`;
        const isDuplicate = existingKeys.has(key);
        return {
          tempId: `rec-${idx}-${Date.now()}`,
          occurredOn: item.occurredOn,
          type: item.type,
          category: item.category,
          amountCents: item.amountCents,
          description: item.description,
          selected: !isDuplicate,
          isDuplicate,
          source: 'receipt',
        };
      });

      if (parsed.length === 0) {
        setErrorMsg(ic.noRowsFound);
      }
      setRows(parsed);
    } catch (err: any) {
      setErrorMsg(err?.message || ic.errorReceipt);
    } finally {
      setScanning(false);
    }
  };

  const handleCsvFileChange = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    const text = await file.text();
    setCsvText(text);
    const parsed = parseBankStatementCsv(text, fallbackDate, existingKeys);
    if (parsed.length === 0) setErrorMsg(ic.noRowsFound);
    setRows(parsed);
  };

  const handleParseCsvText = () => {
    setErrorMsg(null);
    const parsed = parseBankStatementCsv(csvText, fallbackDate, existingKeys);
    if (parsed.length === 0) setErrorMsg(ic.noRowsFound);
    setRows(parsed);
  };

  const updateRow = (tempId: string, patch: Partial<ParsedImportTransaction>) => {
    setRows((prev) => prev.map((r) => (r.tempId === tempId ? { ...r, ...patch } : r)));
  };

  const removeRow = (tempId: string) => {
    setRows((prev) => prev.filter((r) => r.tempId !== tempId));
  };

  const handleImport = async () => {
    if (selectedRows.length === 0) return;
    setImporting(true);
    setErrorMsg(null);
    try {
      const payload = selectedRows.map((r) => ({
        type: r.type,
        category: r.category,
        amountCents: r.amountCents,
        description: r.description.slice(0, 240),
        occurredOn: r.occurredOn,
        isRecurring: false,
        recurringInterval: null,
      }));
      const res = await apiRequest<{ imported: number; transactions: TransactionItem[] }>(
        '/api/economic/transactions/bulk',
        {
          method: 'POST',
          body: JSON.stringify({ items: payload }),
        }
      );

      setData((prev) => {
        if (!prev) return prev;
        const map = new Map<number, TransactionItem>();
        for (const tx of prev.transactions) map.set(tx.id, tx);
        for (const tx of res.transactions) map.set(tx.id, tx);
        const merged = Array.from(map.values()).sort((a, b) => {
          if (b.occurredOn !== a.occurredOn) return b.occurredOn.localeCompare(a.occurredOn);
          return b.id - a.id;
        });
        return { ...prev, transactions: merged };
      });

      celebrate({ xp: Math.min(50, res.imported * 5), sound: 'xp' });
      onImported(res.imported);
      setRows([]);
      setCsvText('');
      setPreviewDataUrl(null);
      setMerchantLabel('');
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || ic.errorReceipt);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-import-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !scanning && !importing) onClose();
      }}
    >
      <div className="w-full max-w-3xl bg-[var(--pe-surface)] border border-[var(--pe-border)] rounded-t-3xl sm:rounded-2xl max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[var(--pe-border)] shrink-0">
          <div>
            <h2
              id="tx-import-modal-title"
              className="font-display text-base sm:text-lg font-semibold text-[var(--pe-text)]"
            >
              {ic.title}
            </h2>
            <p className="text-xs text-[var(--pe-text-muted)] mt-0.5">{ic.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={scanning || importing}
            aria-label={ic.cancel}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Mode segmented control */}
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)]">
            <button
              type="button"
              onClick={() => {
                setMode('receipt');
                setErrorMsg(null);
              }}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                mode === 'receipt'
                  ? 'bg-[var(--pe-text)] text-[var(--pe-surface)]'
                  : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{ic.tabReceipt}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('csv');
                setErrorMsg(null);
              }}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                mode === 'csv'
                  ? 'bg-[var(--pe-text)] text-[var(--pe-surface)]'
                  : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>{ic.tabCsv}</span>
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl border border-[#B45309]/40 bg-amber-50 text-xs text-[#92400E] dark:border-amber-accent/50 dark:bg-[#261F13] dark:text-[#FBBF24]">
              {errorMsg}
            </div>
          )}

          {mode === 'receipt' ? (
            <div className="flex flex-col sm:flex-row gap-4 items-stretch">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/heic"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  void handleReceiptFileChange(file);
                }}
              />
              <button
                type="button"
                disabled={scanning}
                onClick={() => imageInputRef.current?.click()}
                className="flex-1 min-h-[120px] px-5 py-6 rounded-xl border border-dashed border-[var(--pe-border)] bg-[var(--pe-inset)]/60 hover:border-teal-deep dark:hover:border-teal-muted flex flex-col items-center justify-center gap-2 text-center transition-colors disabled:opacity-60"
              >
                {scanning ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin text-teal-deep dark:text-teal-muted" />
                    <span className="text-sm font-medium text-[var(--pe-text)]">{ic.scanning}</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-6 h-6 text-teal-deep dark:text-teal-muted" />
                    <span className="text-sm font-semibold text-[var(--pe-text)]">
                      {ic.uploadReceiptLabel}
                    </span>
                    <span className="text-xs text-[var(--pe-text-muted)]">{ic.uploadReceiptHint}</span>
                  </>
                )}
              </button>
              {previewDataUrl && (
                <div className="sm:w-36 shrink-0 rounded-xl overflow-hidden border border-[var(--pe-border)] bg-[var(--pe-inset)]">
                  <img
                    src={previewDataUrl}
                    alt={merchantLabel || ic.tabReceipt}
                    className="w-full h-32 sm:h-full object-cover"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  ref={csvFileInputRef}
                  type="file"
                  accept=".csv,text/csv,text/plain"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    void handleCsvFileChange(file);
                  }}
                />
                <button
                  type="button"
                  onClick={() => csvFileInputRef.current?.click()}
                  className="min-h-[40px] px-4 py-2 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-inset)] text-xs font-semibold text-[var(--pe-text)] hover:border-teal-deep dark:hover:border-teal-muted inline-flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{ic.uploadCsvLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={handleParseCsvText}
                  disabled={!csvText.trim()}
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-[var(--pe-text)] text-[var(--pe-surface)] text-xs font-semibold disabled:opacity-40"
                >
                  {ic.parseCsvBtn}
                </button>
              </div>
              <label className="block space-y-1">
                <span className="text-xs text-[var(--pe-text-muted)]">{ic.pasteCsvLabel}</span>
                <textarea
                  rows={4}
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  placeholder={ic.pasteCsvPh}
                  className="w-full px-3 py-2 text-xs font-mono border rounded-xl bg-[var(--pe-surface)]"
                />
              </label>
            </div>
          )}

          {/* Review Table */}
          <div className="space-y-3 pt-2 border-t border-[var(--pe-border)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-[var(--pe-text)]">
                {ic.previewTitle}
                {merchantLabel ? ` · ${ic.merchantDetected}: ${merchantLabel}` : ''}
              </div>
              {rows.length > 0 && (
                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setRows((p) => p.map((r) => ({ ...r, selected: true })))}
                    className="text-teal-deep dark:text-teal-muted hover:underline"
                  >
                    {ic.selectAll}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRows((p) => p.map((r) => ({ ...r, selected: false })))}
                    className="text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]"
                  >
                    {ic.deselectAll}
                  </button>
                </div>
              )}
            </div>

            {rows.length === 0 ? (
              <p className="text-xs text-[var(--pe-text-muted)] py-4 text-center">
                {ic.emptyPreview}
              </p>
            ) : (
              <div className="divide-y divide-[var(--pe-border)] border border-[var(--pe-border)] rounded-xl overflow-hidden">
                {rows.map((row) => {
                  const catOptions = row.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
                  return (
                    <div
                      key={row.tempId}
                      className={`p-3 flex flex-col sm:flex-row sm:items-center gap-2 text-xs ${
                        row.selected ? 'bg-[var(--pe-surface)]' : 'bg-[var(--pe-inset)]/60 opacity-65'
                      }`}
                    >
                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="checkbox"
                          checked={row.selected}
                          onChange={(e) => updateRow(row.tempId, { selected: e.target.checked })}
                          className="w-4 h-4 rounded accent-teal-deep dark:accent-teal-muted"
                        />
                        <input
                          type="date"
                          value={row.occurredOn}
                          onChange={(e) => updateRow(row.tempId, { occurredOn: e.target.value })}
                          className="min-h-[34px] px-2 py-1 text-xs font-mono border rounded-lg tabular-nums"
                        />
                      </div>

                      <input
                        type="text"
                        value={row.description}
                        onChange={(e) => updateRow(row.tempId, { description: e.target.value })}
                        placeholder={ic.colDesc}
                        className="flex-1 min-w-0 min-h-[34px] px-2.5 py-1 text-xs border rounded-lg"
                      />

                      <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                        <select
                          value={row.category}
                          onChange={(e) => updateRow(row.tempId, { category: e.target.value })}
                          className="min-h-[34px] px-2 py-1 text-xs border rounded-lg"
                        >
                          {catOptions.map((ck) => (
                            <option key={ck} value={ck}>
                              {categoryNames[ck] || ck}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            updateRow(row.tempId, {
                              type: row.type === 'expense' ? 'income' : 'expense',
                              category: row.type === 'expense' ? 'Salary' : 'Food',
                            })
                          }
                          className={`min-h-[34px] px-2 py-1 text-[11px] font-mono font-semibold rounded-lg border ${
                            row.type === 'income'
                              ? 'text-[#15803D] border-[#15803D]/40 dark:text-[#3DD68C]'
                              : 'text-[var(--pe-text)] border-[var(--pe-border)]'
                          }`}
                        >
                          {row.type === 'income' ? '+' : '-'}
                        </button>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={centsToInputValue(row.amountCents)}
                          onChange={(e) => {
                            const nextCents = tryParseMoneyToCents(e.target.value);
                            if (nextCents !== null && nextCents > 0) {
                              updateRow(row.tempId, { amountCents: nextCents });
                            }
                          }}
                          className="w-24 min-h-[34px] px-2 py-1 text-xs font-mono text-right border rounded-lg tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => removeRow(row.tempId)}
                          className="min-h-[34px] min-w-[30px] flex items-center justify-center text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]"
                          aria-label={ic.cancel}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {row.isDuplicate && (
                        <span className="text-[11px] text-[#B45309] dark:text-[#FBBF24] shrink-0">
                          {ic.duplicateTag}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[var(--pe-border)] bg-[var(--pe-inset)]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-[var(--pe-text-muted)]">
            <span>
              {selectedRows.length} {ic.selectedCount}
            </span>
            {selectedIncomeCents > 0 && (
              <span className="text-[#15803D] dark:text-[#3DD68C]">
                {ic.inflowLabel}: +{formatCents(selectedIncomeCents, currency, language)}
              </span>
            )}
            {selectedExpenseCents > 0 && (
              <span className="text-[var(--pe-text)]">
                {ic.outflowLabel}: -{formatCents(selectedExpenseCents, currency, language)}
              </span>
            )}
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={importing}
              className="min-h-[40px] px-4 py-2 rounded-lg border border-[var(--pe-border)] text-xs font-medium text-[var(--pe-text)] hover:bg-[var(--pe-inset)]"
            >
              {ic.cancel}
            </button>
            <button
              type="button"
              onClick={() => void handleImport()}
              disabled={selectedRows.length === 0 || importing}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-[var(--pe-text)] text-[var(--pe-surface)] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 whitespace-nowrap"
            >
              {importing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>{importing ? ic.importing : `${ic.importBtn} (${selectedRows.length})`}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
