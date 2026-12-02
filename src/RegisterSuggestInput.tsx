import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';

type Option = { text: string; key: string };
type Group = { label?: string; items: Option[] };

export default function RegisterSuggestInput({ value, label, groups, multiline = false, onChange, onSelect, onBlur }: { value: string; label: string; groups: Group[]; multiline?: boolean; onChange: (value: string) => void; onSelect: (value: string) => void; onBlur?: () => void }) {
  const id = useId().replaceAll(':', '');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const options = groups.flatMap(group => group.items);
  const choose = (option: Option) => { onSelect(option.text); setOpen(false); setActive(-1); };
  const keyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape') { setOpen(false); setActive(-1); return; }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault(); setOpen(true);
      if (options.length) setActive(index => Math.max(0, Math.min(options.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1))));
      return;
    }
    if (event.key === 'Enter' || event.key === 'Tab') {
      if (active >= 0 && options[active]) choose(options[active]);
      else if (event.key === 'Enter') event.preventDefault();
    }
  };
  const inputProps = {
    value,
    role: 'combobox' as const,
    'aria-label': label,
    'aria-autocomplete': 'list' as const,
    'aria-expanded': open && options.length > 0,
    'aria-controls': `${id}-list`,
    'aria-activedescendant': open && active >= 0 ? `${id}-option-${active}` : undefined,
    onFocus: () => setOpen(true),
    onClick: () => setOpen(true),
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { onChange(event.target.value); if (!(event.nativeEvent as InputEvent).isComposing) { setOpen(true); setActive(-1); } },
    onCompositionEnd: (event: React.CompositionEvent<HTMLInputElement | HTMLTextAreaElement>) => { onChange(event.currentTarget.value); setOpen(true); },
    onKeyDown: keyDown,
    onBlur: () => { setOpen(false); onBlur?.(); },
  };
  return <div className="secured-suggest-wrap">
    {multiline ? <textarea {...inputProps} rows={3} /> : <input {...inputProps} type="text" />}
    {open && options.length > 0 && <div id={`${id}-list`} className="secured-suggestions" role="listbox" aria-label={label}>
      {groups.map((group, groupIndex) => <div key={`${group.label ?? 'group'}-${groupIndex}`}>
        {group.label && <div className="secured-suggestion-heading" role="presentation">{group.label}</div>}
        {group.items.map(option => { const index = options.indexOf(option); return <button key={`${option.key}-${index}`} id={`${id}-option-${index}`} type="button" tabIndex={-1} role="option" aria-selected={index === active} onMouseDown={event => event.preventDefault()} onClick={() => choose(option)}>{option.text}</button>; })}
      </div>)}
    </div>}
  </div>;
}
