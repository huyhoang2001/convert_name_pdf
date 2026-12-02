import { useEffect, useId, type ReactNode } from 'react';

export default function FullSizeDataView({ title, search, searchLabel, closeLabel, onSearch, onClose, children }: { title: string; search: string; searchLabel: string; closeLabel: string; onSearch: (value: string) => void; onClose: () => void; children: ReactNode }) {
  const titleId = useId();
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);
  return <div className="report-backdrop full-size-data-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}><section className="report-dialog full-size-data-view" role="dialog" aria-modal="true" aria-labelledby={titleId}><header><div><h2 id={titleId}>{title}</h2></div><button className="report-close-icon" type="button" aria-label={closeLabel} onClick={onClose}>&#10005;</button></header><input autoFocus className="full-size-data-search" type="search" value={search} onChange={event => onSearch(event.target.value)} placeholder={searchLabel} aria-label={searchLabel}/>{children}</section></div>;
}
