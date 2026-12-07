import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

import { canEnterSignatureFee } from './signature-fee';
import { classifyChatError } from './chatbotSession';
import { formatRegisterDate, parseRegisterDate } from './registerDate.mjs';
import { useUndoHistory } from './undoHistory';
import { isRegisterSaveShortcut } from './copiesForm';
import RegisterFolderDropTarget from './RegisterFolderDropTarget';
import RegisterNotifications from './RegisterNotifications';
import { adjacentTabId, isSheetNavigationShortcut } from './word/tabNavigation';
import { markWorkspaceUnsaved } from './unsavedWork';
import { applySignatureDuplicateFill, duplicateSignatureNumbers, formatSignatureNumber, insertSignatureRow, nextAvailableSignatureNumber, nextSignatureNumberAfterHighWater, normalizeSignaturePerson, signatureDocumentSuggestions, splitSearchMatches, uppercaseSignatureText } from './signatureText.mjs';
import FullSizeDataView from './FullSizeDataView';

export type SignatureRow = { id: string; number: string; date: string; person: string; document: string; certifier: string; copies: string; fee: string; notes: string; workbookRow?: number; workbookRowEnd?: number; duplicateConfirmed?: boolean; [key: string]: string | number | boolean | undefined };
export type SignatureSheet = { id: string; name: string; rows: SignatureRow[]; allocationMax?: number; duplicateNumbers?: number[] };
type SignatureApi = {
  getSignatureRecords: () => Promise<SignatureSheet[]>;
  saveSignatureRecords: (sheets: SignatureSheet[]) => Promise<number>;
  importSignatureWorkbook: (folder?: string) => Promise<{ file: string; sheets: SignatureSheet[]; sourceMap: Record<string, string> } | null>;
  refreshSignatureWorkbook: (file: string) => Promise<{ file: string; sheets: SignatureSheet[]; sourceMap: Record<string, string> }> ;
  saveSignatureWorkbook: (input: { file: string; sheets: SignatureSheet[]; sourceMap: Record<string, string> }) => Promise<{ status: 'success' | 'duplicate' | 'invalid' | 'stale' | 'io'; rowLocators?: Record<string, number>; rowLocatorEnds?: Record<string, number>; allocationMaxes?: Record<string, number>; sheetId?: string; number?: number; row?: number; message?: string; errorCode?: 'signatureSaveAccessDenied' | 'signatureSaveSharingViolation' | 'signatureSaveNetwork' | 'signatureWorkbookIo' | 'signatureWorkbookStale' | 'signatureSttInvalid' }>;
  newSignatureWorkbook: (sheets: SignatureSheet[]) => Promise<{ file: string; sourceMap: Record<string, string>; rowLocators: Record<string, number> } | null>;
  exportSignatureWorkbook: (sheets: SignatureSheet[], language: 'EN' | 'VI', settings: Record<string, string>) => Promise<string | null>;
  clearSignatureCache: () => Promise<boolean>;
  getSignatureSttMode: () => Promise<'auto' | 'manual'>;
  saveSignatureSttMode: (mode: 'auto' | 'manual') => Promise<'auto' | 'manual'>;
};
const headerKeys = ['signatureHeaderNumber', 'signatureHeaderDate', 'signatureHeaderPerson', 'signatureHeaderDocument', 'signatureHeaderSigner', 'signatureHeaderCount', 'signatureHeaderFee', 'signatureHeaderNotes'];
const keys = ['number', 'date', 'person', 'document', 'certifier', 'copies', 'fee', 'notes'] as const;
const today = () => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; };
const emptyRow = (): SignatureRow => ({ id: '', number: '', date: today(), person: '', document: '', certifier: '', copies: '0', fee: '', notes: '' });
const nextAutoNumber = (sheet?: SignatureSheet) => nextSignatureNumberAfterHighWater(sheet?.rows ?? [], sheet?.allocationMax ?? 0);
const validStt = (value: string) => /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) > 0 && Number(value) <= 100499;
const money = (value: string) => { const digits = value.trim(); return /^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(digits) && Number.isSafeInteger(Number(digits.replaceAll(',', ''))) ? Number(digits.replaceAll(',', '')).toLocaleString('en-US') : value; };

function SearchText({ value, query }: { value: string; query: string }) {
  return <>{splitSearchMatches(value, query).map((part, index) => part.match ? <mark className="signature-search-match" key={index}>{part.text}</mark> : <span key={index}>{part.text}</span>)}</>;
}

function SignaturePage({ api, t, labels = {}, isVisible, language }: { api: SignatureApi; t: (key: string) => string; labels?: Record<string, string>; isVisible: boolean; language: 'EN' | 'VI' }) {
  const [sheets, setSheets] = useState<SignatureSheet[]>([]), [activeId, setActiveId] = useState(''), [form, setForm] = useState<SignatureRow>(emptyRow());
  const sheetsRef = useRef(sheets);
  sheetsRef.current = sheets;
  const undo = useUndoHistory<{ sheets: SignatureSheet[]; activeId: string }>();
  const [feeFocused, setFeeFocused] = useState(false);
  const [recordCacheReady, setRecordCacheReady] = useState(false);
  const [documentSuggestionsOpen, setDocumentSuggestionsOpen] = useState(false), [activeDocumentSuggestion, setActiveDocumentSuggestion] = useState(-1);
  const [sheetDialog, setSheetDialog] = useState<{ action: 'add' | 'rename' | 'delete'; name: string } | null>(null);
  const [file, setFile] = useState(''), [sourceMap, setSourceMap] = useState<Record<string, string>>({}), [dirty, setDirty] = useState(false), [saving, setSaving] = useState(false), [query, setQuery] = useState(''), [fullViewQuery, setFullViewQuery] = useState(''), [fullViewOpen, setFullViewOpen] = useState(false), [message, setMessageState] = useState(''), [error, setError] = useState(''), [sttMode, setSttMode] = useState<'auto' | 'manual'>('auto'), [highlightedId, setHighlightedId] = useState(''), [newEntryId, setNewEntryId] = useState(''), [duplicatePending, setDuplicatePending] = useState<SignatureRow | null>(null);
  const messageTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const setMessage = (value: string) => { if (messageTimer.current) clearTimeout(messageTimer.current); messageTimer.current = null; setMessageState(value); if (value && value !== t('registerSaving')) messageTimer.current = setTimeout(() => setMessageState(''), 5000); };
  useEffect(() => () => { if (messageTimer.current) clearTimeout(messageTimer.current); }, []);
  const originalForm = form.id ? sheets.flatMap(sheet => sheet.rows).find(row => row.id === form.id) : undefined;
  const formDirty = originalForm ? keys.some(key => form[key] !== originalForm[key]) : JSON.stringify(form) !== JSON.stringify(emptyRow());
  useEffect(() => { markWorkspaceUnsaved('signature', dirty || formDirty || duplicatePending !== null); }, [dirty, formDirty, duplicatePending]);
  const active = sheets.find(sheet => sheet.id === activeId), rows = active?.rows ?? [];
  const duplicateNumbers = useMemo(() => duplicateSignatureNumbers(rows), [rows]);
  const visibleRows = useMemo(() => rows.filter(row => row.id === highlightedId || Object.entries(row).filter(([key]) => !['workbookRow', 'workbookRowEnd', 'duplicateConfirmed'].includes(key)).map(([, value]) => value ?? '').join(' ').toLocaleLowerCase().includes(query.toLocaleLowerCase())), [rows, query, highlightedId]);
  const tableWrapRef = useRef<HTMLDivElement>(null), fullViewWrapRef = useRef<HTMLDivElement>(null);
  const sheetTablistRef = useRef<HTMLDivElement>(null);
  const actionsMenuRef = useRef<HTMLDetailsElement>(null);
  const sttInputRef = useRef<HTMLInputElement>(null);
  const datePickerRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLTextAreaElement>(null);
  const saveButtonRef = useRef<HTMLButtonElement>(null);
  const recordCacheOverridden = useRef(false);
  const rowVirtualizer = useVirtualizer({ count: visibleRows.length, getScrollElement: () => tableWrapRef.current, estimateSize: () => 64, overscan: 10, getItemKey: index => visibleRows[index].id, enabled: isVisible });
  const fullViewRows = useMemo(() => rows.filter(row => !fullViewQuery || Object.entries(row).filter(([key]) => !['workbookRow', 'workbookRowEnd', 'duplicateConfirmed'].includes(key)).map(([, value]) => value ?? '').join(' ').toLocaleLowerCase().includes(fullViewQuery.toLocaleLowerCase())), [rows, fullViewQuery]);
  const fullViewVirtualizer = useVirtualizer({ count: fullViewRows.length, getScrollElement: () => fullViewWrapRef.current, estimateSize: () => 64, overscan: 10, getItemKey: index => fullViewRows[index].id, enabled: isVisible && fullViewOpen });
  const fullViewVirtualRows = fullViewVirtualizer.getVirtualItems();
  const fullViewTopPadding = fullViewVirtualRows[0]?.start ?? 0;
  const fullViewBottomPadding = Math.max(0, fullViewVirtualizer.getTotalSize() - (fullViewVirtualRows.at(-1)?.end ?? 0));
  const virtualRows = rowVirtualizer.getVirtualItems();
  const topPadding = virtualRows[0]?.start ?? 0;
  const bottomPadding = Math.max(0, rowVirtualizer.getTotalSize() - (virtualRows.at(-1)?.end ?? 0));
  const label = (key: string, fallback = key) => labels[key]?.trim() || t(fallback);
  const tableHeaders = headerKeys.map(key => label('header:' + key, key));
  const customFields = [...new Set(Object.keys(labels).map(key => key.match(/^custom:([a-f0-9-]{36}):label$/)?.[1]).filter((id): id is string => Boolean(id)))].map(id => ({ key: `custom:${id}`, label: label(`custom:${id}:label`), header: label(`custom:${id}:header`, `custom:${id}:label`) }));
  const registerColumns = [...keys.map((key, index) => ({ key, header: tableHeaders[index] })), ...customFields.map(field => ({ key: field.key, header: field.header }))];
  const tableColumnCount = registerColumns.length + 1;
  const validHeaders = new Set(registerColumns.map(column => column.header.trim().toLocaleLowerCase())).size === registerColumns.length;
  const documentSuggestions = useMemo(() => signatureDocumentSuggestions(rows.filter(row => row.id !== form.id), form.document), [rows, form.id, form.document]);
  const chooseDocumentSuggestion = (value: string) => { setForm(current => ({ ...current, document: value })); setDocumentSuggestionsOpen(false); setActiveDocumentSuggestion(-1); documentInputRef.current?.focus(); };
  const remember = () => undo.push({ sheets, activeId });
  const undoChange = () => { const previous = undo.pop(); if (!previous) return; setSheets(previous.sheets); setActiveId(previous.activeId); setForm(emptyRow()); setDirty(true); setMessage(''); setError(''); };
  const updateRows = (update: (current: SignatureRow[]) => SignatureRow[]) => { remember(); setSheets(current => current.map(sheet => sheet.id === activeId ? { ...sheet, rows: update(sheet.rows) } : sheet)); setDirty(true); setMessage(''); };
  const readError = (reason: unknown) => { window.dispatchEvent(new CustomEvent('b6h-chat-context', { detail: { selector: 'signature', errorCode: classifyChatError(reason) } })); setError(String(reason).replace(/^Error: /, '')); };
  const runMenuAction = (action: () => unknown) => { try { void Promise.resolve(action()).catch(readError).finally(() => { if (actionsMenuRef.current) actionsMenuRef.current.open = false; }); } catch (reason) { readError(reason); if (actionsMenuRef.current) actionsMenuRef.current.open = false; } };
  useEffect(() => { let mounted = true; api.getSignatureRecords().then(saved => { if (mounted && !recordCacheOverridden.current) { setSheets(saved); setActiveId(saved[0]?.id ?? ''); } if (mounted) setRecordCacheReady(true); }).catch(reason => readError(reason)); return () => { mounted = false; }; }, []);
  useEffect(() => { if (recordCacheReady) void api.saveSignatureRecords(sheets).catch(reason => readError(reason)); }, [sheets, recordCacheReady]);
  const changeSttMode = async (mode: 'auto' | 'manual') => { try { setSttMode(await api.saveSignatureSttMode(mode)); setForm(current => ({ ...current, number: mode === 'manual' ? nextAvailableSignatureNumber(active?.rows ?? []) : '' })); } catch (reason) { readError(reason); } };
  useEffect(() => { api.getSignatureSttMode().then(setSttMode).catch(readError); }, []);
  useEffect(() => { const close = (event: PointerEvent) => { if (!actionsMenuRef.current?.contains(event.target as Node) && actionsMenuRef.current) actionsMenuRef.current.open = false; }; const escape = (event: KeyboardEvent) => { if (event.key === 'Escape' && actionsMenuRef.current) actionsMenuRef.current.open = false; }; document.addEventListener('pointerdown', close); document.addEventListener('keydown', escape); return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape); }; }, []);
  useEffect(() => { if (!duplicatePending) return; const cancel = (event: KeyboardEvent) => { if (event.key === 'Escape') setDuplicatePending(null); }; document.addEventListener('keydown', cancel); return () => document.removeEventListener('keydown', cancel); }, [duplicatePending]);
  const openSheetDialog = (action: 'add' | 'rename' | 'delete') => setSheetDialog({ action, name: action === 'rename' ? active?.name ?? '' : '' });
  const submitSheetDialog = (event: React.FormEvent) => { event.preventDefault(); if (!sheetDialog) return; if (sheetDialog.action === 'delete') { remember(); const remaining = sheets.filter(sheet => sheet.id !== activeId); setSheets(remaining); setActiveId(remaining[0]?.id ?? ''); setForm(emptyRow()); } else { const name = sheetDialog.name.trim(); if (!name || name.length > 31 || /[\\/?*:[\]]/.test(name) || sheets.some(sheet => sheet.id !== activeId && sheet.name.toLocaleLowerCase() === name.toLocaleLowerCase())) { setError(t('sheetNameInvalid')); return; } remember(); if (sheetDialog.action === 'add') { const sheet = { id: crypto.randomUUID(), name, rows: [] }; setSheets(current => [...current, sheet]); setActiveId(sheet.id); setForm(emptyRow()); } else setSheets(current => current.map(sheet => sheet.id === activeId ? { ...sheet, name } : sheet)); } setDirty(true); setMessage(''); setError(''); setSheetDialog(null); };
  const importFile = async (folder?: string) => { try { if (dirty && !(await window.confirm(t('translationRefreshConfirm')))) return; const imported = await api.importSignatureWorkbook(folder); if (!imported) return; recordCacheOverridden.current = true; undo.clear(); setSheets(imported.sheets); setActiveId(imported.sheets[0]?.id ?? ''); setFile(imported.file); setSourceMap(imported.sourceMap); setForm(emptyRow()); setDirty(false); setMessage(`${imported.sheets.reduce((sum, sheet) => sum + sheet.rows.length, 0)} ${t('translationImported')}`); const duplicate = imported.sheets.flatMap(sheet => sheet.duplicateNumbers ?? [])[0]; setError(duplicate ? t('signatureDuplicate').replace('{number}', String(duplicate)) : ''); } catch (reason) { readError(reason); } };
  const refreshFile = async () => { if (!file) return; try { if (dirty && !(await window.confirm(t('signatureRefreshConfirm')))) return; const refreshed = await api.refreshSignatureWorkbook(file); setSheets(refreshed.sheets); setActiveId(refreshed.sheets[0]?.id ?? ''); setSourceMap(refreshed.sourceMap); setForm(emptyRow()); setDirty(false); setMessage(t('signatureRefreshed')); const duplicate = refreshed.sheets.flatMap(sheet => sheet.duplicateNumbers ?? [])[0]; setError(duplicate ? t('signatureDuplicate').replace('{number}', String(duplicate)) : ''); } catch (reason) { readError(reason); } };
  const clearCache = async () => { try { if (!(await window.confirm(t('signatureClearCacheConfirm')))) return; recordCacheOverridden.current = true; await api.clearSignatureCache(); undo.clear(); setSheets([]); setActiveId(''); setFile(''); setSourceMap({}); setForm(emptyRow()); setDirty(false); setMessage(t('signatureCacheCleared')); setError(''); } catch (reason) { readError(reason); } };
  const saveFile = async () => {
    if (!sheets.length || saving) return;
    if (!validHeaders) { window.dispatchEvent(new CustomEvent('b6h-chat-context', { detail: { selector: 'signature', validationCode: 'signatureHeaderInvalid' } })); setError(t('signatureHeaderInvalid')); return; }
    setSaving(true); setMessage(t('registerSaving')); setError('');
    try {
      let rowLocators: Record<string, number> = {}, rowLocatorEnds: Record<string, number> = {}, allocationMaxes: Record<string, number> = {};
      if (file) {
        const result = await api.saveSignatureWorkbook({ file, sheets, sourceMap });
        if (result.status === 'duplicate') { const targetSheet = sheets.find(sheet => sheet.id === result.sheetId); const target = targetSheet?.rows.find(row => row.workbookRow === result.row) ?? targetSheet?.rows.find(row => Number(row.number) === result.number); if (targetSheet) setActiveId(targetSheet.id); setError(t('signatureDuplicate').replace('{number}', formatSignatureNumber(result.number ?? ''))); if (target) setHighlightedId(target.id); setMessage(''); return; }
        if (result.status !== 'success') { setError(result.errorCode ? `${t(result.errorCode)}${result.message ? `\n${result.message}` : ''}` : result.message || t(result.status === 'stale' ? 'signatureWorkbookStale' : result.status === 'invalid' ? 'signatureSttInvalid' : 'signatureWorkbookIo')); setMessage(''); return; }
        rowLocators = result.rowLocators ?? {}; rowLocatorEnds = result.rowLocatorEnds ?? {}; allocationMaxes = result.allocationMaxes ?? {};
      } else {
        const created = await api.newSignatureWorkbook(sheets);
        if (!created) { setMessage(''); return; }
        undo.clear(); setFile(created.file); rowLocators = created.rowLocators;
      }
      setSheets(current => current.map(sheet => ({ ...sheet, rows: sheet.rows.map(row => ({ ...row, workbookRow: rowLocators[row.id] ?? row.workbookRow, workbookRowEnd: rowLocatorEnds[row.id] ?? row.workbookRowEnd ?? rowLocators[row.id] })), allocationMax: allocationMaxes[sheet.id] ?? Math.max(0, ...sheet.rows.map(row => Number(row.number) || 0)) })));
      setSourceMap(Object.fromEntries(sheets.map(sheet => [sheet.id, sheet.name]))); setDirty(JSON.stringify(sheetsRef.current) !== JSON.stringify(sheets)); setMessage(t('signatureSaved')); setError('');
      if (sttMode === 'auto') requestAnimationFrame(() => sttInputRef.current?.focus());
    } catch (reason) { setMessage(''); readError(reason); } finally { setSaving(false); }
  };
  useEffect(() => { if (!isVisible) return; sheetTablistRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, [activeId, isVisible]);
  useEffect(() => { if (isVisible && !form.id && sttMode === 'auto') sttInputRef.current?.focus(); }, [activeId, sheets.length, isVisible, form.id]);
  useEffect(() => { if (!isVisible || !highlightedId) return; const index = visibleRows.findIndex(row => row.id === highlightedId); if (index < 0) return; let frame = requestAnimationFrame(() => { rowVirtualizer.scrollToIndex(index, { align: 'center' }); frame = requestAnimationFrame(() => tableWrapRef.current?.querySelector<HTMLElement>('.signature-row-highlight')?.focus({ preventScroll: true })); }); return () => cancelAnimationFrame(frame); }, [highlightedId, visibleRows, isVisible, rowVirtualizer]);
  useEffect(() => { if (!isVisible) return; const onKeyDown = (event: KeyboardEvent) => { const target = event.target; const isEditing = target instanceof HTMLElement && (target.matches('input, textarea, select') || target.isContentEditable || target.closest('.translation-form') !== null); if (isSheetNavigationShortcut(event, isVisible, isEditing)) { const next = adjacentTabId(sheets.map(sheet => sheet.id), activeId, event.key === 'PageDown' ? 1 : -1); if (next) { event.preventDefault(); setActiveId(next); setForm(emptyRow()); } return; } if (!isRegisterSaveShortcut(event)) return; event.preventDefault(); saveButtonRef.current?.click(); }; window.addEventListener('keydown', onKeyDown); return () => window.removeEventListener('keydown', onKeyDown); }, [isVisible, sheets, activeId]);
  const createFile = async () => { if (saving) return; if (!validHeaders) { window.dispatchEvent(new CustomEvent('b6h-chat-context', { detail: { selector: 'signature', validationCode: 'signatureHeaderInvalid' } })); setError(t('signatureHeaderInvalid')); return; } const snapshot = JSON.stringify(sheets); setSaving(true); setMessage(t('registerSaving')); setError(''); try { const created = await api.newSignatureWorkbook(sheets); if (!created) { setMessage(''); return; } undo.clear(); setFile(created.file); setSourceMap(created.sourceMap); setSheets(current => current.map(sheet => ({ ...sheet, rows: sheet.rows.map(row => ({ ...row, workbookRow: created.rowLocators[row.id] ?? row.workbookRow })) }))); setDirty(JSON.stringify(sheetsRef.current) !== snapshot); setMessage(t('signatureSaved')); setError(''); } catch (reason) { setMessage(''); readError(reason); } finally { setSaving(false); } };
  const commitRow = (savedForm: SignatureRow) => { let savedId = savedForm.id; if (savedForm.id) updateRows(current => current.map(row => row.id === savedForm.id ? savedForm : row)); else { savedId = crypto.randomUUID(); updateRows(current => insertSignatureRow(current, { ...savedForm, id: savedId })); setNewEntryId(savedId); } setHighlightedId(savedId); setForm({ ...emptyRow(), date: savedForm.date }); setError(''); };
  const addRow = (event: React.FormEvent) => { event.preventDefault(); if (!active) return; const number = form.id ? form.number : sttMode === 'auto' ? nextAutoNumber(active) : form.number; if (!validStt(number)) { setError(t('signatureSttInvalid')); return; } if (![form.document, form.person, form.certifier].every(value => value.trim())) { setError(t('requiredFields')); return; } const canonicalNumber = formatSignatureNumber(number); const date = parseRegisterDate(form.date.includes('-') ? formatRegisterDate(form.date) : form.date); if (!date) { setError(t('signatureDateInvalid')); return; } if (!/^\d+$/.test(form.copies || '0') || (form.fee && !/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(form.fee))) { setError(t('translationIntegerInvalid')); return; } const duplicate = !form.id && (rows.some(row => Number(row.number) === Number(number)) || active.duplicateNumbers?.includes(Number(number)) === true); const savedForm = { ...form, date, person: normalizeSignaturePerson(form.person), document: uppercaseSignatureText(form.document), number: canonicalNumber, fee: form.fee.replaceAll(',', ''), ...(duplicate ? { duplicateConfirmed: true } : {}) }; if (duplicate) { setError(''); setDuplicatePending(savedForm); } else commitRow(savedForm); };
  const exportFile = async () => { if (!validHeaders) { window.dispatchEvent(new CustomEvent('b6h-chat-context', { detail: { selector: 'signature', validationCode: 'signatureHeaderInvalid' } })); setError(t('signatureHeaderInvalid')); return; } await api.exportSignatureWorkbook(sheets, language, labels); };
  return <>
    <section className="panel translation-panel signature-panel">
      <div className="translation-sheetbar">
        <div ref={sheetTablistRef} role="tablist" aria-label={t('signatureAuthentication')}>
          {sheets.map(sheet => <button type="button" role="tab" aria-selected={sheet.id === activeId} className={sheet.id === activeId ? 'active' : ''} key={sheet.id} onClick={() => { setActiveId(sheet.id); setForm(emptyRow()); }}>{sheet.name}</button>)}
        </div>
        <RegisterNotifications scope="signature" message={error} onDismiss={() => setError('')} language={language} />
        <button className="page-button" type="button" onClick={() => openSheetDialog('add')}>{t('sheetAdd')}</button>
        <button className="page-button" type="button" disabled={!active} onClick={() => openSheetDialog('rename')}>{t('sheetRename')}</button>
        <button className="page-button" type="button" disabled={sheets.length < 2} onClick={() => openSheetDialog('delete')}>{t('sheetDelete')}</button>
        <details ref={actionsMenuRef} className="signature-actions-menu">
          <summary aria-label={t('signatureActions')} title={t('signatureActions')}>&#8942;</summary>
          <div className="signature-actions-popup">
            <button type="button" onClick={() => runMenuAction(() => setForm(emptyRow()))}>{t('translationClear')}</button>
            <button ref={saveButtonRef} type="button" disabled={!dirty || !sheets.length || saving} onClick={() => runMenuAction(saveFile)}>{saving ? t('registerSaving') : t('translationSave')}</button>
            <button type="button" disabled={!sheets.length} onClick={() => runMenuAction(exportFile)}>{t('translationExport')}</button>
            <button type="button" onClick={() => runMenuAction(importFile)}>{t('translationImport')}</button>
            <button type="button" disabled={!sheets.length || saving} onClick={() => runMenuAction(createFile)}>{t('translationNewWorkbook')}</button>
            <button type="button" disabled={!file} onClick={() => runMenuAction(refreshFile)}>{t('translationRefresh')}</button>
            <button type="button" disabled={!undo.canUndo} onClick={() => runMenuAction(undoChange)}>{t('undo')}</button>
            <button type="button" onClick={() => runMenuAction(clearCache)}>{t('signatureClearCache')}</button>
            <button type="button" disabled={!active} onClick={() => { actionsMenuRef.current!.open = false; setFullViewQuery(''); setFullViewOpen(true); }}>{t('viewFullSizeData')}</button>
          </div>
        </details>
      </div>
      {sheets.length ? <form className="translation-form" autoComplete="off" onSubmit={addRow}>
        {form.id && <h2>{t('signatureEdit')}</h2>}
        <div className="signature-fields">
          <div className="signature-number-field">
            <div className="signature-number-header">
              <label htmlFor="signature-stt-input" className="signature-field-title">{label('field:number', 'signatureHeaderNumber')}<em className="signature-required">*</em></label>
              {!form.id && <div className="signature-stt-modes translation-stt-switch" role="group" aria-label={t('signatureSttMode')}>
              <button type="button" aria-pressed={sttMode === 'auto'} onClick={() => void changeSttMode('auto')}>{t('signatureSttAuto')}</button>
              <button type="button" aria-pressed={sttMode === 'manual'} onClick={() => void changeSttMode('manual')}>{t('signatureSttManual')}</button>
              </div>}
            </div>
            <input required id="signature-stt-input" name="signature-stt-no-autofill" autoComplete="off" ref={sttInputRef} inputMode="numeric" value={form.id ? formatSignatureNumber(form.number) : sttMode === 'auto' ? nextAutoNumber(active) : form.number} readOnly={Boolean(form.id) || sttMode === 'auto'} onChange={event => { if (/^\d*$/.test(event.target.value)) setForm(current => ({ ...current, number: event.target.value })); }} onBlur={() => setForm(current => ({ ...current, number: validStt(current.number) ? formatSignatureNumber(current.number) : current.number }))} />
          </div>
          <label><span className="signature-field-title">{label('field:date', 'signatureHeaderDate')}<em className="signature-required">*</em></span><span className="signature-date-control"><input required type="text" inputMode="numeric" placeholder="dd/mm/yyyy" value={form.date.includes('-') ? formatRegisterDate(form.date) : form.date} onChange={event => setForm(current => ({ ...current, date: event.target.value }))} /><button type="button" aria-label={t('signatureSelectDate')} title={t('signatureSelectDate')} onClick={() => datePickerRef.current?.showPicker?.()}><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M7.5 3.5v3M16.5 3.5v3M4 9h16M7.5 12.5h2m2.5 0h2m2.5 0h.1m-9.1 3h2m2.5 0h2"/></svg></button><input ref={datePickerRef} className="signature-native-date" type="date" value={form.date.includes('-') ? form.date : parseRegisterDate(form.date)} onChange={event => setForm(current => ({ ...current, date: formatRegisterDate(event.target.value) }))} /></span></label>
          <label className="signature-person"><span className="signature-field-title"><span>{label('field:person', 'signatureRequestor')}<em className="signature-required">*</em></span><span className="signature-label-icons"><span className="translation-info" title={label('header:signatureHeaderPerson', 'signatureHeaderPerson')} aria-label={label('header:signatureHeaderPerson', 'signatureHeaderPerson')}>i</span></span></span><textarea rows={3} required value={form.person} onChange={event => setForm({ ...form, person: event.target.value })} onBlur={event => setForm(current => ({ ...current, person: normalizeSignaturePerson(event.target.value) }))} /></label>
          <label className="signature-document"><span className="signature-field-title">{label('field:document', 'signatureDocument')}<em className="signature-required">*</em></span><span className="signature-document-control"><textarea required ref={documentInputRef} rows={3} value={form.document} role="combobox" aria-autocomplete="list" aria-expanded={documentSuggestionsOpen && documentSuggestions.length > 0} aria-controls="signature-document-suggestions" aria-activedescendant={activeDocumentSuggestion >= 0 ? `signature-document-option-${activeDocumentSuggestion}` : undefined} onFocus={() => setDocumentSuggestionsOpen(true)} onBlur={() => window.setTimeout(() => setDocumentSuggestionsOpen(false), 0)} onChange={event => { setForm({ ...form, document: event.target.value }); setDocumentSuggestionsOpen(true); setActiveDocumentSuggestion(-1); }} onKeyDown={event => { if (event.key === 'Escape') setDocumentSuggestionsOpen(false); else if (documentSuggestionsOpen && documentSuggestions.length && event.key === 'ArrowDown') { event.preventDefault(); setActiveDocumentSuggestion(index => Math.min(index + 1, documentSuggestions.length - 1)); } else if (documentSuggestionsOpen && documentSuggestions.length && event.key === 'ArrowUp') { event.preventDefault(); setActiveDocumentSuggestion(index => Math.max(index - 1, 0)); } else if (documentSuggestionsOpen && activeDocumentSuggestion >= 0 && event.key === 'Enter') { event.preventDefault(); chooseDocumentSuggestion(documentSuggestions[activeDocumentSuggestion]); } }} />{documentSuggestionsOpen && documentSuggestions.length > 0 && <div id="signature-document-suggestions" className="signature-document-suggestions" role="listbox" aria-label={t('signatureDocumentSuggestions')}>{documentSuggestions.map((value, index) => <div id={`signature-document-option-${index}`} key={value} role="option" aria-selected={activeDocumentSuggestion === index} className={activeDocumentSuggestion === index ? 'active' : ''} onMouseDown={event => event.preventDefault()} onClick={() => chooseDocumentSuggestion(value)}>{value}</div>)}</div>}</span></label>
          <label className="signature-certifier"><span className="signature-field-title">{label('field:certifier', 'signatureHeaderSigner')}<em className="signature-required">*</em></span><select required value={form.certifier} onChange={event => setForm({ ...form, certifier: event.target.value })}><option value="" />{[t('certifierHa'), t('certifierXuan'), ...(form.certifier && ![t('certifierHa'), t('certifierXuan')].includes(form.certifier) ? [form.certifier] : [])].map(name => <option key={name}>{name}</option>)}</select></label>
          <label className="signature-copies"><span className="signature-field-title">{label('field:copies', 'signatureCopiesInput')}</span><span className="signature-stepper"><button type="button" aria-label="Decrease copies" onClick={() => setForm({ ...form, copies: String(Math.max(0, Number(form.copies || 0) - 1)) })}>-</button><input inputMode="numeric" value={form.copies} onChange={event => /^\d*$/.test(event.target.value) && setForm({ ...form, copies: event.target.value })} /><button type="button" aria-label="Increase copies" onClick={() => setForm({ ...form, copies: String(Number(form.copies || 0) + 1) })}>+</button></span></label>
          <label className="signature-fee"><span className="signature-field-title">{label('field:fee', 'signatureFeeInput')}</span><span className="signature-money"><input inputMode="numeric" value={feeFocused ? form.fee.replaceAll(',', '') : money(form.fee)} onFocus={() => setFeeFocused(true)} onChange={event => canEnterSignatureFee(event.target.value) && setForm({ ...form, fee: event.target.value })} onBlur={() => setFeeFocused(false)} /><span>VND</span></span></label>
          <label className="signature-notes"><span className="signature-field-title">{label('field:notes', 'signatureNotesInput')}</span><textarea rows={3} value={form.notes} onChange={event => setForm({ ...form, notes: event.target.value })} /></label>
        </div>
        {customFields.length > 0 && <div className="signature-custom-fields">{customFields.map(field => <label key={field.key}><span className="signature-field-title">{field.label}</span><input maxLength={20000} value={String(form[field.key] ?? '')} onChange={event => setForm({ ...form, [field.key]: event.target.value })} /></label>)}</div>}
        <div className="translation-actions">
          <button className="primary-button" type="submit" disabled={!active}>{form.id ? t('translationUpdate') : t('signatureAdd')}</button>
          <input className="signature-record-search" type="search" value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') event.preventDefault(); }} placeholder={t('translationSearch')} aria-label={t('translationSearch')} />
          <span className="signature-record-count">{t('signatureRecordCount').replace('{visible}', String(visibleRows.length)).replace('{total}', String(rows.length))}</span>
          {message && <span role="status">{message}</span>}
        </div>
      </form> : <RegisterFolderDropTarget isVisible={isVisible && !file} t={t} onFolderDrop={importFile} onInvalidDrop={() => setError(t('registerDropOneFolder'))} onChooseFile={() => importFile()} />}
      {sheets.length ? <div ref={tableWrapRef} className="translation-table-wrap signature-table-wrap fixed-register-table-wrap"><table className="translation-table signature-table">
        <thead><tr>{registerColumns.map(({ header }, index) => <th key={`${index}-${header}`}>{header}</th>)}<th>{t('translationActions')}</th></tr></thead>
        <tbody>
          {topPadding > 0 && <tr className="virtual-table-spacer" aria-hidden="true"><td colSpan={tableColumnCount} style={{ height: topPadding }} /></tr>}
          {virtualRows.map(virtualRow => { const row = visibleRows[virtualRow.index]; const cell = (value: string) => <SearchText value={value} query={query} />; return <tr key={virtualRow.key} tabIndex={row.id === highlightedId ? -1 : undefined} className={`${row.id === newEntryId ? 'new-entry-row' : ''} ${row.id === highlightedId ? 'signature-row-highlight' : ''} ${duplicateNumbers.has(Number(row.number)) ? 'signature-duplicate-row' : ''}`} data-index={virtualRow.index} ref={rowVirtualizer.measureElement}><td>{cell(formatSignatureNumber(row.number))}</td><td>{cell(formatRegisterDate(row.date))}</td><td>{cell(row.person)}</td><td>{cell(row.document)}</td><td>{cell(row.certifier)}</td><td>{cell(row.copies)}</td><td>{cell(money(row.fee))}</td><td>{cell(row.notes)}</td>{customFields.map(field => <td key={field.key}>{cell(String(row[field.key] ?? ''))}</td>)}<td><button className="edit-location row-action-edit" type="button" onClick={() => { setForm({ ...row, date: formatRegisterDate(row.date), fee: money(row.fee) }); setHighlightedId(row.id); }}>{t('edit')}</button><button className="edit-location row-action-delete" type="button" onClick={async () => { try { if (await window.confirm(t('translationDeleteConfirm'))) updateRows(current => current.filter(item => item.id !== row.id)); } catch (reason) { readError(reason); } }}>{t('translationDelete')}</button></td></tr>; })}
          {bottomPadding > 0 && <tr className="virtual-table-spacer" aria-hidden="true"><td colSpan={tableColumnCount} style={{ height: bottomPadding }} /></tr>}
        </tbody>
      </table></div> : null}
    </section>
    {fullViewOpen && active && <FullSizeDataView title={t('viewFullSizeData')} search={fullViewQuery} searchLabel={t('translationSearch')} closeLabel={t('close')} onSearch={setFullViewQuery} onClose={() => setFullViewOpen(false)}><div ref={fullViewWrapRef} className="translation-table-wrap signature-table-wrap full-size-table-wrap"><table className="translation-table signature-table"><thead><tr>{registerColumns.map(({header},index)=><th key={`${index}-${header}`}>{header}</th>)}</tr></thead><tbody>{fullViewTopPadding>0&&<tr aria-hidden="true" className="virtual-table-spacer"><td colSpan={registerColumns.length} style={{height:fullViewTopPadding}}/></tr>}{fullViewVirtualRows.map(item=>{const row=fullViewRows[item.index],cell=(value:string)=><SearchText value={value} query={fullViewQuery}/>;return <tr key={item.key} data-index={item.index} ref={fullViewVirtualizer.measureElement}><td>{cell(formatSignatureNumber(row.number))}</td><td>{cell(formatRegisterDate(row.date))}</td><td>{cell(row.person)}</td><td>{cell(row.document)}</td><td>{cell(row.certifier)}</td><td>{cell(row.copies)}</td><td>{cell(money(row.fee))}</td><td>{cell(row.notes)}</td>{customFields.map(field=><td key={field.key}>{cell(String(row[field.key]??''))}</td>)}</tr>;})}{fullViewBottomPadding>0&&<tr aria-hidden="true" className="virtual-table-spacer"><td colSpan={registerColumns.length} style={{height:fullViewBottomPadding}}/></tr>}</tbody></table></div></FullSizeDataView>}
    {duplicatePending && <div className="report-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setDuplicatePending(null); }}><section className="report-dialog sheet-dialog" role="alertdialog" aria-modal="true" aria-labelledby="signature-duplicate-title"><header><div><h2 id="signature-duplicate-title">{t('signatureDuplicateConfirm')}</h2></div><button className="report-close-icon" type="button" aria-label={t('cancel')} onClick={() => setDuplicatePending(null)}>&#10005;</button></header><footer><button autoFocus className="page-button" type="button" onClick={() => setDuplicatePending(null)}>{t('cancel')}</button><button className="primary-button" type="button" onClick={() => { commitRow(duplicatePending); setDuplicatePending(null); }}>{t('confirm')}</button></footer></section></div>}
    {sheetDialog && <div className="report-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setSheetDialog(null); }}><section className="report-dialog sheet-dialog" role={sheetDialog.action === 'delete' ? 'alertdialog' : 'dialog'} aria-modal="true" aria-labelledby="signature-sheet-dialog-title"><header><div><h2 id="signature-sheet-dialog-title">{t(sheetDialog.action === 'add' ? 'sheetAdd' : sheetDialog.action === 'rename' ? 'sheetRename' : 'sheetDelete')}</h2><p>{sheetDialog.action === 'delete' ? t('sheetDeleteConfirm') : t('sheetNamePrompt')}</p></div><button className="report-close-icon" type="button" aria-label={t('close')} onClick={() => setSheetDialog(null)}>&#10005;</button></header><form onSubmit={submitSheetDialog}>{sheetDialog.action !== 'delete' && <label className="sheet-name-field"><span>{t('sheetNamePrompt')}</span><input autoFocus maxLength={31} value={sheetDialog.name} onChange={event => setSheetDialog({ ...sheetDialog, name: event.target.value })} /></label>}<footer><button className="page-button" type="button" onClick={() => setSheetDialog(null)}>{t('close')}</button><button className="primary-button" type="submit">{t(sheetDialog.action === 'add' ? 'sheetAdd' : sheetDialog.action === 'rename' ? 'sheetRename' : 'sheetDelete')}</button></footer></form></section></div>}
  </>;
}

export default memo(SignaturePage);


