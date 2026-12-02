import { memo, useEffect, useMemo, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { formatRegisterDate } from './registerDate.mjs';
import { duplicateSecuredNumbers, foldSecuredText } from './securedText.mjs';
import type { SecuredRow } from './securedTypes';

type Props = { rows: SecuredRow[]; headers: { key: string; title: string }[]; custom: { id: string; title: string }[]; active: boolean; query: string; highlightedId: string; newEntryId: string; viewOnly?: boolean; fullSize?: boolean; t: (key: string) => string; onEdit: (row: SecuredRow) => void; onDelete: (row: SecuredRow) => void };
const shown = (row: SecuredRow, key: string) => String(row[key] ?? '');
const fee = (value: string) => /^\d+$/.test(value) && value ? Number(value).toLocaleString('en-US') : value;
function SearchText({ value, query }: { value: string; query: string }) {
  const needle = foldSecuredText(query);
  if (!needle) return <>{value}</>;
  let folded = '', offset = 0;
  const positions: [number, number][] = [];
  for (const character of value) {
    const start = offset; offset += character.length;
    const part = character.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('vi').replace(/đ/g, 'd');
    for (let index = 0; index < part.length; index++) {
      if (/\s/.test(part[index]) && (!folded || folded.endsWith(' '))) { if (folded) positions[positions.length - 1][1] = offset; continue; }
      folded += part[index]; positions.push([start, offset]);
    }
  }
  const index = folded.indexOf(needle);
  if (index < 0) return <>{value}</>;
  const start = positions[index][0], end = positions[index+needle.length-1][1];
  return <>{value.slice(0,start)}<mark className="signature-search-match">{value.slice(start,end)}</mark>{value.slice(end)}</>;
}
function SecuredRegisterTable({ rows, headers, custom, active, query, highlightedId, newEntryId, viewOnly = false, fullSize = false, t, onEdit, onDelete }: Props) {
  const filtered = useMemo(() => rows.map((row,index)=>({row,index})).filter(({row}) => !query || headers.some(({key}) => foldSecuredText(shown(row,key)).includes(foldSecuredText(query))) || custom.some(({id}) => foldSecuredText(shown(row,`custom:${id}`)).includes(foldSecuredText(query)))), [rows,query,headers,custom]);
  const ref = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({ count: filtered.length, getScrollElement: () => ref.current, estimateSize: () => 64, overscan: 10, getItemKey: index => filtered[index].row.id, enabled: active });
  const virtualRows = virtualizer.getVirtualItems(), top = virtualRows[0]?.start ?? 0, bottom = Math.max(0, virtualizer.getTotalSize() - (virtualRows.at(-1)?.end ?? 0));
  const columns = headers.length + custom.length + (viewOnly ? 0 : 1);
  const duplicates = duplicateSecuredNumbers(rows);
  const highlightedIndex = filtered.findIndex(item => item.row.id === highlightedId);
  const scrollRef = useRef(ref);
  scrollRef.current = ref;
  useEffect(() => { if (!active || highlightedIndex < 0) return; const frame = requestAnimationFrame(() => { virtualizer.scrollToIndex(highlightedIndex,{align:'center'}); requestAnimationFrame(() => scrollRef.current.current?.querySelector<HTMLElement>('.signature-row-highlight')?.focus({preventScroll:true})); }); return () => cancelAnimationFrame(frame); },[active,highlightedIndex,virtualizer]);
  const valueFor = (row: SecuredRow, key: string) => key === 'date' ? formatRegisterDate(row.date) : ['fee','remuneration'].includes(key) ? fee(String(row[key] ?? '')) : shown(row,key);
  return <div ref={ref} className={`translation-table-wrap secured-table-wrap${fullSize?' secured-table-wrap-full':''}`}><table className="translation-table secured-table"><thead><tr>{headers.map(({key,title})=><th key={key}>{title}</th>)}{custom.map(field=><th key={field.id}>{field.title}</th>)}{!viewOnly&&<th>{t('translationActions')}</th>}</tr></thead><tbody>
    {top>0&&<tr className="virtual-table-spacer" aria-hidden="true"><td colSpan={columns} style={{height:top}}/></tr>}
    {virtualRows.map(item=>{const {row,index}=filtered[item.index];return <tr key={item.key} tabIndex={row.id===highlightedId?-1:undefined} className={`${row.id===highlightedId?'signature-row-highlight':''} ${row.id===newEntryId?'new-entry-row':''} ${duplicates.has(Number(row.number))?'signature-duplicate-row':''}`} data-index={item.index} ref={virtualizer.measureElement}>
      {headers.map(({key})=><td className={`secured-column-${key}`} key={key}><SearchText value={valueFor(row,key)} query={query}/></td>)}{custom.map(field=><td key={field.id}><SearchText value={shown(row,`custom:${field.id}`)} query={query}/></td>)}
      {!viewOnly&&<td><button className="edit-location row-action-edit" type="button" onClick={()=>onEdit(row)}>{t('edit')}</button><button className="edit-location row-action-delete" type="button" onClick={()=>onDelete(row)}>{t('translationDelete')}</button></td>}
    </tr>;})}
    {bottom>0&&<tr className="virtual-table-spacer" aria-hidden="true"><td colSpan={columns} style={{height:bottom}}/></tr>}
  </tbody></table></div>;
}
export default memo(SecuredRegisterTable);
