import { memo, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import customerNameDescriptionData from '../customer_name_description_data.json';
import { compactReferenceNumbers, distributeRows, insertReferenceNumber, inspectSheetReferenceNumbers, nextReferenceNumber } from './copiesSequence';
import { randomCopiesDetails } from './copiesRandom';
import { useUndoHistory } from './undoHistory';
import { amountInWords } from './copiesWords';
import { blankCopiesRow as blankRow, copiesSuggestions, decrementCopiesCount, isCopiesSaveShortcut } from './copiesForm';
import RegisterFolderDropTarget from './RegisterFolderDropTarget';
import { adjacentTabId, isSheetNavigationShortcut } from './word/tabNavigation';
import { classifyChatError } from './chatbotSession';
import { markWorkspaceUnsaved } from './unsavedWork';
import { formatRegisterDate, parseRegisterDate } from './registerDate.mjs';
import FullSizeDataView from './FullSizeDataView';

export type CopiesRow = { id: string; refNo: string; customer: string; description: string; quantity: string; unitPrice: string; totalAmount?: string; manualTotal?: boolean; manualRefNo?: boolean; [key: string]: string | boolean | undefined };
export type CopiesSheet = { id: string; name: string; title: string; address: string; date: string; rows: CopiesRow[] };
type CopiesFile = { file: string; sheets: CopiesSheet[]; sourceMap: Record<string, string> };
type CopiesApi = {
  importCopiesWorkbook: (folder?: string) => Promise<CopiesFile | null>;
  refreshCopiesWorkbook: (file: string) => Promise<CopiesFile>;
  saveCopiesWorkbook: (input: { file: string; sheets: CopiesSheet[]; sourceMap: Record<string, string> }) => Promise<number>;
  newCopiesWorkbook: (sheets: CopiesSheet[]) => Promise<{ file: string; sourceMap: Record<string, string> } | null>;
  exportCopiesWorkbook: (sheets: CopiesSheet[]) => Promise<string | null>;
  clearCopiesCache: () => Promise<boolean>;
};
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function CopiesListDate({ value, onChange, language }: { value: string; onChange: (value: string) => void; language: 'EN' | 'VI' }) {
  const [text, setText] = useState(formatRegisterDate(value));
  const picker = useRef<HTMLInputElement>(null);
  useEffect(() => { setText(formatRegisterDate(value)); }, [value]);
  return <span className="copies-list-date-input"><input type="text" inputMode="numeric" placeholder="dd/mm/yyyy" pattern="[0-9]{2}/[0-9]{2}/[0-9]{4}" value={text} onChange={event => { const next = event.target.value; setText(next); const parsed = parseRegisterDate(next); event.target.setCustomValidity(next && !parsed ? 'Enter a valid date as dd/mm/yyyy.' : ''); if (parsed) onChange(parsed); else if (!next) onChange(''); }} /><button className="copies-list-date-button" type="button" aria-label={language === 'VI' ? 'Chọn ngày' : 'Choose date'} title={language === 'VI' ? 'Chọn ngày' : 'Choose date'} onClick={() => { try { picker.current?.showPicker(); } catch { picker.current?.click(); } }}><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M7.5 3.5v3M16.5 3.5v3M4 9h16M7.5 12.5h2m2.5 0h2m2.5 0h.1m-9.1 3h2m2.5 0h2"/></svg></button><input ref={picker} className="copies-list-date-native" type="date" value={value} aria-label={language === 'VI' ? 'Chọn ngày' : 'Choose date'} onChange={event => { const next = event.target.value; setText(formatRegisterDate(next)); onChange(next); }} /></span>;
}
const blankSheet = (name = 'Copies'): CopiesSheet => ({ id: crypto.randomUUID(), name, title: 'BẢNG KÊ CHỨNG THỰC BẢN SAO TỪ BẢN CHÍNH - KHÁCH LẺ', address: 'Số 105, Đường Hưng Đạo Vương, Kp. Nam Hà, Phường Trấn Biên, Tp. Đồng Nai', date: today(), rows: [] });
const amount = (value: string | number) => { const number = Number(String(value).replaceAll(',', '')); return Number.isSafeInteger(number) ? number.toLocaleString('en-US') : String(value || ''); };
const rowTotal = (row: CopiesRow) => row.manualTotal ? Number(row.totalAmount || 0) : Math.ceil(Number(row.quantity || 0) * Number(row.unitPrice || 0) / 2) * 10000;
const nextRefNo = (rows: CopiesRow[], sheets: CopiesSheet[], activeId: string) => {
  const sheetIndex = sheets.findIndex(sheet => sheet.id === activeId);
  const previous = sheets.slice(0, sheetIndex).reverse().find(sheet => sheet.rows.length);
  const previousLast = Number(previous?.rows.at(-1)?.refNo) || 0;
  return nextReferenceNumber(rows, previousLast);
};

function CopiesPage({ api, t, labels = {}, isVisible, language }: { api: CopiesApi; t: (key: string) => string; labels?: Record<string, string>; isVisible: boolean; language: 'EN' | 'VI' }) {
  const [sheets, setSheets] = useState<CopiesSheet[]>([]);
  const sheetsRef = useRef(sheets);
  sheetsRef.current = sheets;
  const undo = useUndoHistory<{ sheets: CopiesSheet[]; activeId: string }>();
  const [activeId, setActiveId] = useState(sheets[0]?.id ?? '');
  const [form, setForm] = useState<CopiesRow>(blankRow());
  const [newEntryId, setNewEntryId] = useState('');
  const [autocomplete, setAutocomplete] = useState<{ field: 'customer' | 'description'; sheetId: string; index: number } | null>(null);
  const [refAudit, setRefAudit] = useState<ReturnType<typeof inspectSheetReferenceNumbers> | null>(null);
  const [sheetDialog, setSheetDialog] = useState<{ action: 'add' | 'rename'; name: string } | null>(null);
  const [sheetDialogError, setSheetDialogError] = useState('');
  const [query, setQuery] = useState(''), [fullViewQuery, setFullViewQuery] = useState(''), [fullViewOpen, setFullViewOpen] = useState(false), [file, setFile] = useState(''), [sourceMap, setSourceMap] = useState<Record<string, string>>({}), [dirty, setDirty] = useState(false), [saving, setSaving] = useState(false), [message, setMessage] = useState(''), [error, setError] = useState('');
  const active = sheets.find(sheet => sheet.id === activeId), rows = active?.rows ?? [];
  const originalForm = form.id ? rows.find(row => row.id === form.id) : undefined;
  const formDirty = originalForm ? Object.keys(form).some(key => form[key] !== originalForm[key]) : JSON.stringify(form) !== JSON.stringify(blankRow());
  useEffect(() => { markWorkspaceUnsaved('copies', dirty || formDirty); }, [dirty, formDirty]);
  useEffect(() => () => { if (refreshMessageTimer.current) clearTimeout(refreshMessageTimer.current); }, []);
  const suggestions = autocomplete?.sheetId === activeId ? copiesSuggestions(rows, autocomplete.field, form[autocomplete.field]) : [];
  const selectSuggestion = (field: 'customer' | 'description', value: string) => { setForm(current => ({ ...current, [field]: value })); setAutocomplete(null); };
  const suggestionKeyDown = (event: ReactKeyboardEvent, field: 'customer' | 'description') => {
    if (autocomplete?.field !== field || !suggestions.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setAutocomplete({ ...autocomplete, index: (autocomplete.index + (event.key === 'ArrowDown' ? 1 : suggestions.length - 1)) % suggestions.length }); }
    else if (event.key === 'Tab' && !event.shiftKey) selectSuggestion(field, suggestions[autocomplete.index] ?? suggestions[0]);
    else if (event.key === 'Escape') setAutocomplete(null);
  };
  useEffect(() => setAutocomplete(null), [activeId]);
  const sheetTotal = useMemo(() => rows.reduce((sum, row) => sum + BigInt(rowTotal(row)), 0n), [rows]);
  const label = (key: string, fallback: string) => labels[key]?.trim() || t(fallback);
  const customFields = [...new Set(Object.keys(labels).map(key => key.match(/^custom:([a-f0-9-]{36}):label$/)?.[1]).filter((id): id is string => Boolean(id)))];
  const visibleRows = useMemo(() => rows.map((row, index) => ({ row, index })).filter(({ row }) => Object.values(row).join(' ').toLocaleLowerCase().includes(query.toLocaleLowerCase())), [rows, query]);
  const tableWrapRef = useRef<HTMLDivElement>(null), fullViewWrapRef = useRef<HTMLDivElement>(null);
  const sheetTablistRef = useRef<HTMLDivElement>(null);
  const saveButtonRef = useRef<HTMLButtonElement>(null);
  const actionsMenuRef = useRef<HTMLDetailsElement>(null);
  const refreshMessageTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rowVirtualizer = useVirtualizer({ count: visibleRows.length, getScrollElement: () => tableWrapRef.current, estimateSize: () => 82, overscan: 10, getItemKey: index => visibleRows[index].row.id, enabled: isVisible });
  const fullViewRows = useMemo(() => rows.filter(row => !fullViewQuery || Object.values(row).join(' ').toLocaleLowerCase().includes(fullViewQuery.toLocaleLowerCase())), [rows, fullViewQuery]);
  const fullViewVirtualizer = useVirtualizer({ count: fullViewRows.length, getScrollElement: () => fullViewWrapRef.current, estimateSize: () => 82, overscan: 10, getItemKey: index => fullViewRows[index].id, enabled: isVisible && fullViewOpen });
  const fullViewVirtualRows = fullViewVirtualizer.getVirtualItems();
  const fullViewTopPadding = fullViewVirtualRows[0]?.start ?? 0;
  const fullViewBottomPadding = Math.max(0, fullViewVirtualizer.getTotalSize() - (fullViewVirtualRows.at(-1)?.end ?? 0));
  const fullViewColumnCount = 7 + customFields.length;
  const virtualRows = rowVirtualizer.getVirtualItems();
  const topPadding = virtualRows[0]?.start ?? 0;
  const bottomPadding = Math.max(0, rowVirtualizer.getTotalSize() - (virtualRows.at(-1)?.end ?? 0));
  const tableColumnCount = 8 + customFields.length;
  const markDirty = () => { setDirty(true); setMessage(''); };
  const remember = () => undo.push({ sheets, activeId });
  const undoChange = () => { const previous = undo.pop(); if (!previous) return; setSheets(previous.sheets); setActiveId(previous.activeId); setForm(blankRow()); markDirty(); setError(''); };
  const updateRows = (update: (current: CopiesRow[]) => CopiesRow[]) => { remember(); setSheets(current => current.map(sheet => sheet.id === activeId ? { ...sheet, rows: update(sheet.rows) } : sheet)); markDirty(); };
  const resequenceSheets = (source: CopiesSheet[], removed?: CopiesRow | CopiesRow[]) => {
    const rows = compactReferenceNumbers(source.flatMap(sheet => sheet.rows), removed);
    return distributeRows(source, rows);
  };
  const deleteRow = (row: CopiesRow) => {
    remember();
    const remaining = sheets.map(sheet => sheet.id === activeId ? { ...sheet, rows: sheet.rows.filter(item => item.id !== row.id) } : sheet);
    setSheets(resequenceSheets(remaining, row)); markDirty(); setMessage(t('copiesRowDeleted')); setError('');
  };
  const insertCustomRow = (row: CopiesRow) => {
    remember();
    const shifted = insertReferenceNumber(sheets.flatMap(sheet => sheet.rows), row);
    const updated = distributeRows(sheets, shifted);
    setSheets(updated);
    setActiveId(updated.find(sheet => sheet.rows.some(item => item.id === row.id))?.id ?? activeId);
    markDirty();
  };
  const readError = (reason: unknown) => { const message = String(reason).replace(/^Error: /, ''); window.dispatchEvent(new CustomEvent('b6h-chat-context', { detail: { selector: 'copies', errorCode: classifyChatError(reason) } })); setError(/workbook could not be replaced|workbook could not be saved|EPERM|EACCES|EBUSY/i.test(message) ? t('copiesWorkbookLocked') : message); };
  const submitSheetName = (event: FormEvent) => {
    event.preventDefault(); if (!sheetDialog) return;
    const name = sheetDialog.name.trim();
    if (!name || name.length > 31 || /[\\/?*:[\]]/.test(name) || sheets.some(sheet => sheet.id !== (sheetDialog.action === 'rename' ? active?.id : undefined) && sheet.name.toLocaleLowerCase() === name.toLocaleLowerCase())) { setSheetDialogError(t('sheetNameInvalid')); return; }
    remember();
    if (sheetDialog.action === 'add') { const sheet = blankSheet(name); setSheets(current => [...current, sheet]); setActiveId(sheet.id); setForm(blankRow()); }
    else if (active) setSheets(current => current.map(sheet => sheet.id === active.id ? { ...sheet, name } : sheet));
    markDirty(); setMessage(''); setError(''); setSheetDialogError(''); setSheetDialog(null);
  };
  const addSheet = () => { setSheetDialogError(''); setSheetDialog({ action: 'add', name: `${t('copies')} ${sheets.length + 1}` }); };
  const renameSheet = () => { if (active) { setSheetDialogError(''); setSheetDialog({ action: 'rename', name: active.name }); } };
  const deleteSheet = async () => { try { if (!active || sheets.length < 2 || !(await window.confirm(t('copiesDeleteSheetConfirm')))) return; remember(); const remaining = sheets.filter(sheet => sheet.id !== active.id); setSheets(resequenceSheets(remaining, active.rows)); setActiveId(remaining[0]?.id ?? ''); setForm(blankRow()); markDirty(); } catch (reason) { readError(reason); } };
  const importFile = async (folder?: string) => { try { if (dirty && !(await window.confirm(t('copiesImportConfirm')))) return; const imported = await api.importCopiesWorkbook(folder); if (!imported) return; undo.clear(); setSheets(imported.sheets); setActiveId(imported.sheets[0]?.id ?? ''); setFile(imported.file); setSourceMap(imported.sourceMap); setForm(blankRow()); setDirty(false); setMessage(`${imported.sheets.reduce((sum, sheet) => sum + sheet.rows.length, 0)} ${t('translationImported')}`); setError(''); } catch (reason) { readError(reason); } };
  const refresh = async () => { if (!file) return; try { if (dirty && !(await window.confirm(t('copiesRefreshConfirm')))) return; const refreshed = await api.refreshCopiesWorkbook(file); undo.clear(); setSheets(refreshed.sheets); setActiveId(refreshed.sheets[0]?.id ?? ''); setSourceMap(refreshed.sourceMap); setForm(blankRow()); setDirty(false); setMessage(t('copiesRefreshed')); setError(''); if (refreshMessageTimer.current) clearTimeout(refreshMessageTimer.current); const importedCount = refreshed.sheets.reduce((sum, sheet) => sum + sheet.rows.length, 0); refreshMessageTimer.current = setTimeout(() => setMessage(`${importedCount} ${t('translationImported')}`), 5000); } catch (reason) { readError(reason); } };
  const clearCache = async () => { try { if (!(await window.confirm(t('copiesClearCacheConfirm')))) return; await api.clearCopiesCache(); undo.clear(); setSheets([]); setActiveId(''); setFile(''); setSourceMap({}); setForm(blankRow()); setDirty(false); setQuery(''); setMessage(t('copiesCacheCleared')); setError(''); } catch (reason) { readError(reason); } };
  const save = async () => { if (!sheets.length || saving) return; const snapshot = JSON.stringify(sheets); setSaving(true); setMessage(t('registerSaving')); setError(''); try { if (file) { await api.saveCopiesWorkbook({ file, sheets, sourceMap }); setSourceMap(Object.fromEntries(sheets.map(sheet => [sheet.id, sheet.name]))); } else { const created = await api.newCopiesWorkbook(sheets); if (!created) { setMessage(''); return; } undo.clear(); setFile(created.file); setSourceMap(created.sourceMap); } setDirty(JSON.stringify(sheetsRef.current) !== snapshot); setMessage(t('copiesSaved')); setError(''); } catch (reason) { setMessage(''); readError(reason); } finally { setSaving(false); } };
  useEffect(() => { if (!isVisible) return; sheetTablistRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, [activeId, isVisible]);
  useEffect(() => { if (!isVisible) return; const onKeyDown = (event: KeyboardEvent) => { const target = event.target; const isEditing = target instanceof HTMLElement && (target.matches('input, textarea, select') || target.isContentEditable || target.closest('.translation-form') !== null); if (isSheetNavigationShortcut(event, isVisible, isEditing)) { const next = adjacentTabId(sheets.map(sheet => sheet.id), activeId, event.key === 'PageDown' ? 1 : -1); if (next) { event.preventDefault(); setActiveId(next); setForm(blankRow()); } return; } if (!isCopiesSaveShortcut(event)) return; event.preventDefault(); saveButtonRef.current?.click(); }; window.addEventListener('keydown', onKeyDown); return () => window.removeEventListener('keydown', onKeyDown); }, [isVisible, sheets, activeId]);
  useEffect(() => { const close = (event: PointerEvent) => { if (!actionsMenuRef.current?.contains(event.target as Node) && actionsMenuRef.current) actionsMenuRef.current.open = false; }; const escape = (event: KeyboardEvent) => { if (event.key === 'Escape' && actionsMenuRef.current) actionsMenuRef.current.open = false; }; document.addEventListener('pointerdown', close); document.addEventListener('keydown', escape); return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape); }; }, []);
  const createFile = async () => { if (saving) return; const snapshot = JSON.stringify(sheets); setSaving(true); setMessage(t('registerSaving')); setError(''); try { const created = await api.newCopiesWorkbook(sheets); if (!created) { setMessage(''); return; } undo.clear(); setFile(created.file); setSourceMap(created.sourceMap); setDirty(JSON.stringify(sheetsRef.current) !== snapshot); setMessage(t('copiesSaved')); setError(''); } catch (reason) { setMessage(''); readError(reason); } finally { setSaving(false); } };
  const exportFile = async () => { try { const exported = await api.exportCopiesWorkbook(sheets); if (exported) { setMessage(`${t('copiesExported')} ${exported}`); setError(''); } } catch (reason) { readError(reason); } };
  const submit = (event: FormEvent) => {
    event.preventDefault(); if (!active) return;
    const otherRows = rows.filter(item => item.id !== form.id);
    const refNo = form.manualRefNo ? form.refNo.trim() : form.id ? form.refNo : nextRefNo(rows, sheets, activeId);
    const insertCustom = !form.id && form.manualRefNo;
    if (!/^\d+$/.test(form.quantity) || !Number.isSafeInteger(Number(form.quantity)) || !/^\d+$/.test(form.unitPrice) || !Number.isSafeInteger(Number(form.unitPrice)) || (form.manualTotal && (!/^\d+$/.test(form.totalAmount || '') || !Number.isSafeInteger(Number(form.totalAmount)))) || !Number.isSafeInteger(rowTotal(form)) || !/^\d+$/.test(refNo) || (!insertCustom && otherRows.some(item => item.refNo === refNo))) { window.dispatchEvent(new CustomEvent('b6h-chat-context', { detail: { selector: 'copies', validationCode: 'copiesNumbersInvalid' } })); setError(t('copiesNumbersInvalid')); return; }
    const row = { ...form, id: form.id || crypto.randomUUID(), refNo, totalAmount: String(rowTotal(form)) };
    if (form.id) updateRows(current => current.map(item => item.id === form.id ? row : item));
    else { setNewEntryId(row.id); if (insertCustom) insertCustomRow(row); else updateRows(current => [...current, row]); }
    setForm(blankRow()); setError('');
  };
  const setDate = (date: string) => { if (!active) return; remember(); setSheets(current => current.map(sheet => sheet.id === active.id ? { ...sheet, date } : sheet)); markDirty(); };
  return <>
    <section className="panel translation-panel signature-panel copies-panel">
      <div className="translation-sheetbar">
        <div ref={sheetTablistRef} role="tablist" aria-label={t('copies')}>{sheets.map(sheet => <button type="button" role="tab" aria-selected={sheet.id === activeId} className={sheet.id === activeId ? 'active' : ''} key={sheet.id} onClick={() => { setActiveId(sheet.id); setForm(blankRow()); }}>{sheet.name}</button>)}</div>
        <div className="copies-sheet-actions">
          <button className="page-button" type="button" onClick={addSheet}>{t('sheetAdd')}</button>
          <button className="page-button" type="button" disabled={!active} onClick={renameSheet}>{t('sheetRename')}</button>
          <button className="page-button" type="button" disabled={sheets.length < 2} onClick={deleteSheet}>{t('sheetDelete')}</button>
          <details ref={actionsMenuRef} className="signature-actions-menu">
            <summary aria-label={t('signatureActions')} title={t('signatureActions')}>&#8942;</summary>
            <div className="signature-actions-popup">
              <button type="button" onClick={() => { actionsMenuRef.current!.open = false; setForm(blankRow()); }}>{t('translationClear')}</button>
              <button ref={saveButtonRef} type="button" disabled={!dirty || !active || saving} onClick={() => { actionsMenuRef.current!.open = false; void save(); }}>{saving ? t('registerSaving') : t('translationSave')}</button>
              <button type="button" disabled={!sheets.length} onClick={() => { actionsMenuRef.current!.open = false; void exportFile(); }}>{t('translationExport')}</button>
              <button type="button" onClick={() => { actionsMenuRef.current!.open = false; void importFile(); }}>{t('translationImport')}</button>
              <button type="button" disabled={!sheets.length || saving} onClick={() => { actionsMenuRef.current!.open = false; void createFile(); }}>{t('translationNewWorkbook')}</button>
              <button type="button" onClick={() => { actionsMenuRef.current!.open = false; setForm(current => ({ ...current, ...randomCopiesDetails(customerNameDescriptionData) })); }}>{t('copiesRandomFill')}</button>
              <button type="button" disabled={!sheets.length} onClick={() => { actionsMenuRef.current!.open = false; setRefAudit(inspectSheetReferenceNumbers(sheets)); }}>{t('copiesCheckRefNumbers')}</button>
              <button type="button" disabled={!active} onClick={() => { actionsMenuRef.current!.open = false; setFullViewQuery(''); setFullViewOpen(true); }}>{t('viewFullSizeData')}</button>
              <button type="button" disabled={!file} onClick={() => { actionsMenuRef.current!.open = false; void refresh(); }}>{t('translationRefresh')}</button>
              <button type="button" disabled={!undo.canUndo} onClick={() => { actionsMenuRef.current!.open = false; undoChange(); }}>{t('undo')}</button>
              <button type="button" onClick={() => { actionsMenuRef.current!.open = false; void clearCache(); }}>{t('copiesClearCache')}</button>
            </div>
          </details>
        </div>
      </div>
      {active ? <form className="translation-form" onSubmit={submit} onFocusCapture={event => { const fieldId = (event.target as HTMLElement).dataset.chatField; if (fieldId) window.dispatchEvent(new CustomEvent('b6h-chat-context', { detail: { selector: 'copies', fieldId } })); }} onInvalidCapture={event => { const fieldId = (event.target as HTMLElement).dataset.chatField; if (fieldId) window.dispatchEvent(new CustomEvent('b6h-chat-context', { detail: { selector: 'copies', fieldId, validationCode: 'browser-invalid' } })); }}>
        {form.id && <h2>{t('copiesEdit')}</h2>}
        <div className="copies-top-fields">
          <label className="copies-list-date"><span>{label('field:listDate','copiesHeaderDate')}</span><CopiesListDate value={active.date} language={language} onChange={setDate} /></label>
          <label><span>{label('field:number','copiesNo')}</span><input value={form.id ? rows.findIndex(row => row.id === form.id) + 1 : rows.length + 1} readOnly /></label>
          <div className="copies-refno-field"><label htmlFor="copies-refno-input">{label('field:refNo','copiesRefNo')}</label><label className="copies-total-toggle"><input type="checkbox" checked={Boolean(form.manualRefNo)} onChange={event => setForm({ ...form, manualRefNo: event.target.checked, refNo: event.target.checked ? (form.refNo || nextRefNo(rows, sheets, activeId)) : form.id ? nextRefNo(rows.filter(row => row.id !== form.id), sheets, activeId) : '' })} />{t('copiesCustomRefNo')}</label><input id="copies-refno-input" data-chat-field="refNo" inputMode="numeric" value={form.manualRefNo ? form.refNo : form.id ? form.refNo : nextRefNo(rows, sheets, activeId)} readOnly={!form.manualRefNo} onChange={event => /^\d*$/.test(event.target.value) && setForm({ ...form, refNo: event.target.value })} /></div>
          <div className="copies-autocomplete"><label><span>{label('field:customer','copiesCustomer')}</span><input data-chat-field="customer" required maxLength={20000} value={form.customer} role="combobox" aria-autocomplete="list" aria-expanded={autocomplete?.field === 'customer' && suggestions.length > 0} aria-controls="copies-customer-suggestions" aria-activedescendant={autocomplete?.field === 'customer' && suggestions.length ? `copies-customer-option-${autocomplete.index}` : undefined} onChange={event => { setForm({ ...form, customer: event.target.value }); setAutocomplete({ field: 'customer', sheetId: activeId, index: 0 }); }} onKeyDown={event => suggestionKeyDown(event, 'customer')} onBlur={() => setAutocomplete(null)} /></label>{autocomplete?.field === 'customer' && suggestions.length > 0 && <div id="copies-customer-suggestions" className="copies-suggestions" role="listbox" aria-label={label('field:customer','copiesCustomer')}>{suggestions.map((value, index) => <button key={value} id={`copies-customer-option-${index}`} type="button" tabIndex={-1} role="option" aria-selected={index === autocomplete.index} onPointerDown={event => { event.preventDefault(); selectSuggestion('customer', value); }} onClick={() => selectSuggestion('customer', value)}>{value}</button>)}</div>}</div>
        </div>
        <div className="copies-detail-grid">
          <div className="copies-description-column">
            <div className="copies-autocomplete"><label className="copies-description"><span>{label('field:description','copiesDescription')}</span><textarea data-chat-field="description" required rows={5} maxLength={20000} value={form.description} role="combobox" aria-autocomplete="list" aria-expanded={autocomplete?.field === 'description' && suggestions.length > 0} aria-controls="copies-description-suggestions" aria-activedescendant={autocomplete?.field === 'description' && suggestions.length ? `copies-description-option-${autocomplete.index}` : undefined} onChange={event => { setForm({ ...form, description: event.target.value }); setAutocomplete({ field: 'description', sheetId: activeId, index: 0 }); }} onKeyDown={event => suggestionKeyDown(event, 'description')} onBlur={() => setAutocomplete(null)} /></label>{autocomplete?.field === 'description' && suggestions.length > 0 && <div id="copies-description-suggestions" className="copies-suggestions" role="listbox" aria-label={label('field:description','copiesDescription')}>{suggestions.map((value, index) => <button key={value} id={`copies-description-option-${index}`} type="button" tabIndex={-1} role="option" aria-selected={index === autocomplete.index} onPointerDown={event => { event.preventDefault(); selectSuggestion('description', value); }} onClick={() => selectSuggestion('description', value)}>{value}</button>)}</div>}</div>
          </div>
          <div className="copies-number-fields">
            <label className="copies-originals-field"><span>{label('field:quantity','copiesQuantity')}</span><span className="copies-number-control"><button type="button" aria-label="Decrease number of originals" onClick={() => setForm({ ...form, quantity: decrementCopiesCount(form.quantity) })}>&#8722;</button><input data-chat-field="quantity" required type="text" inputMode="numeric" value={form.quantity} onChange={event => /^\d*$/.test(event.target.value) && setForm({ ...form, quantity: event.target.value })} /><button type="button" aria-label="Increase number of originals" onClick={() => setForm({ ...form, quantity: String(Number(form.quantity || 0) + 1) })}>+</button></span></label>
            <label className="copies-certified-field"><span>{label('field:unitPrice','copiesUnitPrice')}</span><span className="copies-number-control"><button type="button" aria-label="Decrease certified copies" onClick={() => setForm({ ...form, unitPrice: String(Math.max(0, Number(form.unitPrice || 0) - 1)) })}>&#8722;</button><input data-chat-field="unitPrice" required type="text" inputMode="numeric" value={form.unitPrice} onChange={event => /^\d*$/.test(event.target.value) && setForm({ ...form, unitPrice: event.target.value })} /><button type="button" aria-label="Increase certified copies" onClick={() => setForm({ ...form, unitPrice: String(Number(form.unitPrice || 0) + 1) })}>+</button></span></label>
            <label className="copies-total-field"><span>{label('field:total','copiesTotal')}</span><input data-chat-field="totalAmount" type={form.manualTotal ? 'number' : 'text'} min="0" step="1" inputMode="numeric" value={form.manualTotal ? form.totalAmount : amount(rowTotal(form))} readOnly={!form.manualTotal} onChange={event => setForm({ ...form, totalAmount: event.target.value })} /><span className="copies-total-toggle"><input type="checkbox" checked={Boolean(form.manualTotal)} onChange={event => setForm({ ...form, manualTotal: event.target.checked, totalAmount: event.target.checked ? String(rowTotal(form)) : '' })} />{t('copiesManualTotal')}</span></label>
            {customFields.map(id => <label key={id}><span>{labels[`custom:${id}:label`]}</span><input maxLength={20000} value={String(form[`custom:${id}`] ?? '')} onChange={event => setForm({ ...form, [`custom:${id}`]: event.target.value })} /></label>)}
          </div>
          <div className="translation-actions copies-actions">
            <button className="primary-button" type="submit" disabled={!active}>{form.id ? t('copiesUpdate') : t('copiesAdd')}</button>
            <input className="signature-record-search" value={query} onChange={event => setQuery(event.target.value)} placeholder={t('translationSearch')} aria-label={t('translationSearch')} />
            <span className="copies-record-count">{rows.length}</span>
            {message && <span className="copies-import-status" role="status">| {message}</span>}
          </div>
        </div>
      </form> : <RegisterFolderDropTarget isVisible={isVisible && !file} t={t} onFolderDrop={importFile} onInvalidDrop={() => setError(t('registerDropOneFolder'))} onChooseFile={() => importFile()} />}
      {active && <div className="translation-toolbar">
        {error && <span className="copies-inline-error" role="alert">{error}<button type="button" aria-label={t('close')} onClick={() => setError('')}>×</button></span>}
      </div>}
      {active && <div ref={tableWrapRef} className="translation-table-wrap copies-table-wrap fixed-register-table-wrap">
        <table className="translation-table copies-table"><thead><tr>{[['number','copiesNo'],['refNo','copiesRefNo'],['customer','copiesCustomer'],['description','copiesDescription'],['quantity','copiesQuantity'],['unitPrice','copiesUnitPrice'],['total','copiesTotal']].map(([key,fallback]) => <th key={key}>{labels[`header:${key}`]?.trim() || t(fallback)}</th>)}{customFields.map(id=><th key={id}>{labels[`custom:${id}:header`]}</th>)}<th>{t('translationActions')}</th></tr></thead>
          <tbody>
            {topPadding > 0 && <tr className="virtual-table-spacer" aria-hidden="true"><td colSpan={tableColumnCount} style={{ height: topPadding }} /></tr>}
            {virtualRows.map(virtualRow => { const { row, index } = visibleRows[virtualRow.index]; return <tr key={virtualRow.key} className={row.id === newEntryId ? 'new-entry-row' : ''} data-index={virtualRow.index} ref={rowVirtualizer.measureElement}><td>{index + 1}</td><td>{row.refNo}</td><td>{row.customer}</td><td>{row.description}</td><td>{row.quantity}</td><td>{amount(row.unitPrice)}</td><td>{amount(rowTotal(row))}</td>{customFields.map(id=><td key={id}>{String(row[`custom:${id}`] ?? '')}</td>)}<td><button className="edit-location row-action-edit" type="button" onClick={() => setForm({ ...row, quantity: row.quantity, unitPrice: row.unitPrice })}>{t('edit')}</button><button className="edit-location row-action-delete" type="button" onClick={async () => { try { if (await window.confirm(t('translationDeleteConfirm'))) deleteRow(row); } catch (reason) { readError(reason); } }}>{t('translationDelete')}</button></td></tr>; })}
            {bottomPadding > 0 && <tr className="virtual-table-spacer" aria-hidden="true"><td colSpan={tableColumnCount} style={{ height: bottomPadding }} /></tr>}
          </tbody>
          <tfoot><tr><td colSpan={6}>{t('copiesFooterTotal')}</td><td>{sheetTotal.toLocaleString('en-US')}</td><td colSpan={customFields.length} /><td /></tr><tr><td colSpan={8 + customFields.length}>{t('copiesFooterWords')}: {amountInWords(sheetTotal, language)}</td></tr><tr><td colSpan={3}>{t('copiesFooterInvoice')}</td><td colSpan={5 + customFields.length}>{t('copiesFooterSupplier')}</td></tr><tr><td colSpan={3} /><td colSpan={5 + customFields.length}>{t('copiesFooterSignature')}</td></tr></tfoot>
        </table>
      </div>
      }
    </section>
    {fullViewOpen && active && <FullSizeDataView title={t('viewFullSizeData')} search={fullViewQuery} searchLabel={t('translationSearch')} closeLabel={t('close')} onSearch={setFullViewQuery} onClose={() => setFullViewOpen(false)}><div ref={fullViewWrapRef} className="translation-table-wrap copies-table-wrap full-size-table-wrap"><table className="translation-table copies-table"><thead><tr>{[['number','copiesNo'],['refNo','copiesRefNo'],['customer','copiesCustomer'],['description','copiesDescription'],['quantity','copiesQuantity'],['unitPrice','copiesUnitPrice'],['total','copiesTotal']].map(([key,fallback]) => <th key={key}>{labels[`header:${key}`]?.trim() || t(fallback)}</th>)}{customFields.map(id=><th key={id}>{labels[`custom:${id}:header`]}</th>)}</tr></thead><tbody>{fullViewTopPadding>0&&<tr aria-hidden="true"><td colSpan={fullViewColumnCount} style={{height:fullViewTopPadding}}/></tr>}{fullViewVirtualRows.map(item => { const row=fullViewRows[item.index]; return <tr key={item.key} data-index={item.index} ref={fullViewVirtualizer.measureElement}><td>{rows.indexOf(row)+1}</td><td>{row.refNo}</td><td>{row.customer}</td><td>{row.description}</td><td>{row.quantity}</td><td>{amount(row.unitPrice)}</td><td>{amount(rowTotal(row))}</td>{customFields.map(id=><td key={id}>{String(row[`custom:${id}`]??'')}</td>)}</tr>; })}{fullViewBottomPadding>0&&<tr aria-hidden="true"><td colSpan={fullViewColumnCount} style={{height:fullViewBottomPadding}}/></tr>}</tbody></table></div></FullSizeDataView>}
    {sheetDialog && <div className="report-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setSheetDialog(null); }}><section className="report-dialog sheet-dialog" role="dialog" aria-modal="true" aria-labelledby="copies-sheet-dialog-title"><header><div><h2 id="copies-sheet-dialog-title">{t(sheetDialog.action === 'add' ? 'sheetAdd' : 'sheetRename')}</h2><p>{t('copiesSheetNamePrompt')}</p></div><button className="report-close-icon" type="button" aria-label={t('close')} onClick={() => setSheetDialog(null)}>&#10005;</button></header><form onSubmit={submitSheetName}><label className="sheet-name-field"><span>{t('copiesSheetNamePrompt')}</span><input autoFocus maxLength={31} value={sheetDialog.name} onChange={event => setSheetDialog({ ...sheetDialog, name: event.target.value })} /></label>{sheetDialogError && <p className="error" role="alert">{sheetDialogError}</p>}<footer><button className="page-button" type="button" onClick={() => setSheetDialog(null)}>{t('close')}</button><button className="primary-button" type="submit">{t(sheetDialog.action === 'add' ? 'sheetAdd' : 'sheetRename')}</button></footer></form></section></div>}
    {refAudit && (
      <div className="report-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setRefAudit(null); }}>
        <section className="report-dialog" role="dialog" aria-modal="true" aria-labelledby="copies-ref-audit-title">
          <header>
            <div><span className="report-success" aria-hidden="true">&#10003;</span><div><h2 id="copies-ref-audit-title">{t('copiesRefAuditTitle')}</h2><p>{t('copiesRefAuditChecked')}: {refAudit.checked} · {t('copiesRefAuditMissingCount')}: {refAudit.missingCount}</p></div></div>
            <button className="report-close-icon" type="button" aria-label={t('close')} onClick={() => setRefAudit(null)}>&#10005;</button>
          </header>
          <div className="copies-audit-content">
            {refAudit.checked === 0 ? <p className="copies-audit-result">{t('copiesRefAuditNoNumbers')}</p> : refAudit.missingCount === 0 ? <p className="copies-audit-result">{t('copiesRefAuditNoGaps')}</p> : null}
            {refAudit.sheets.map(sheet => <section className={`report-section copies-audit-sheet ${sheet.missingCount ? 'copies-audit-sheet--gap' : sheet.checked ? 'copies-audit-sheet--clear' : ''}`} key={sheet.name}>
              <h3>{sheet.name}</h3>
              <dl className="report-table">
                <div><dt>{t('copiesRefAuditChecked')}</dt><dd>{sheet.checked}</dd></div>
                {sheet.min !== null && <div><dt>{t('copiesRefAuditRange')}</dt><dd>{sheet.min} - {sheet.max}</dd></div>}
                <div><dt>{t('copiesRefAuditMissingCount')}</dt><dd>{sheet.missingCount}</dd></div>
              </dl>
              {sheet.checked === 0 ? <p className="copies-audit-result">{t('copiesRefAuditSheetNoNumbers')}</p> : sheet.missingCount === 0 ? <p className="copies-audit-result">{t('copiesRefAuditSheetNoGaps')}</p> : <><h4>{t('copiesRefAuditMissing')}</h4><div className="report-number-list">{sheet.ranges.map(({ start, end }) => <span key={`${start}-${end}`}>{start === end ? start : `${start}-${end}`}</span>)}</div></>}
            </section>)}
          </div>
          <footer><button className="primary-button" type="button" onClick={() => setRefAudit(null)}>{t('close')}</button></footer>
        </section>
      </div>
    )}
  </>;
}

export default memo(CopiesPage);
