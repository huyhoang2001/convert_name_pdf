import { createPortal } from 'react-dom';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

type Notification = { id: string; message: string; createdAt: number; read: boolean };
type Scope = 'signature' | 'translation' | 'secured';
const historyLimit = 100;

function loadHistory(scope: Scope): Notification[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(`register-notifications:${scope}`) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((item): item is Notification => item && typeof item.id === 'string' && typeof item.message === 'string' && typeof item.createdAt === 'number' && typeof item.read === 'boolean').slice(-historyLimit) : [];
  } catch { return []; }
}

export default function RegisterNotifications({ message, supplementalMessage, onDismiss, children, language, scope }: { message?: string; supplementalMessage?: string; onDismiss?: () => void; children?: ReactNode; language: 'EN' | 'VI'; scope: Scope }) {
  const [history, setHistory] = useState(() => loadHistory(scope));
  const historyRef = useRef(history);
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showNotifications, setShowNotifications] = useState(true);
  const [position, setPosition] = useState({ left: 12, top: 12, width: 380 });
  const rootRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const lastMessage = useRef('');
  const lastSupplement = useRef('');
  const dialogId = useId();
  const unread = history.some(item => !item.read);
  const hasNotification = Boolean(message || supplementalMessage || children);
  const title = language === 'VI' ? 'Thông báo' : 'Notifications';

  useEffect(() => {
    const additions = [message, supplementalMessage].filter((value, index) => value && value !== (index === 0 ? lastMessage.current : lastSupplement.current)) as string[];
    lastMessage.current = message ?? '';
    lastSupplement.current = supplementalMessage ?? '';
    if (!additions.length) return;
    const next = [...historyRef.current, ...additions.map(text => ({ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, message: text, createdAt: Date.now(), read: false }))].slice(-historyLimit);
    historyRef.current = next;
    setHistory(next);
    try { localStorage.setItem(`register-notifications:${scope}`, JSON.stringify(next)); } catch { /* Keep the in-session history if storage is unavailable. */ }
  }, [message, supplementalMessage, scope]);

  const saveHistory = (next: Notification[]) => {
    historyRef.current = next;
    setHistory(next);
    try { if (next.length) localStorage.setItem(`register-notifications:${scope}`, JSON.stringify(next)); else localStorage.removeItem(`register-notifications:${scope}`); } catch { /* Keep the in-session history if storage is unavailable. */ }
  };
  const updatePosition = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const workspaceLeft = buttonRef.current?.closest('.workspace')?.getBoundingClientRect().left ?? 0;
    const minLeft = Math.max(16, workspaceLeft + 16);
    const width = Math.max(0, Math.min(380, window.innerWidth - 32, window.innerWidth - minLeft - 16));
    const height = Math.min(popoverRef.current?.getBoundingClientRect().height ?? 240, window.innerHeight - 32);
    const below = rect.bottom + 8;
    const top = below + height <= window.innerHeight - 16 ? below : rect.top - height - 8 >= 16 ? rect.top - height - 8 : Math.max(16, Math.min(below, window.innerHeight - height - 16));
    setPosition({ left: Math.max(minLeft, Math.min(rect.right - width, window.innerWidth - width - 16)), top, width });
  };
  useEffect(() => {
    if (!open) return;
    updatePosition();
    const frame = requestAnimationFrame(() => popoverRef.current?.querySelector<HTMLElement>('button:not(:disabled), input:not(:disabled)')?.focus());
    const onPointerDown = (event: PointerEvent) => { if (!rootRef.current?.contains(event.target as Node) && !popoverRef.current?.contains(event.target as Node)) setOpen(false); };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); setExpanded(false); buttonRef.current?.focus(); } };
    window.addEventListener('resize', updatePosition); window.addEventListener('scroll', updatePosition, true); document.addEventListener('pointerdown', onPointerDown); document.addEventListener('keydown', onKeyDown);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', updatePosition); window.removeEventListener('scroll', updatePosition, true); document.removeEventListener('pointerdown', onPointerDown); document.removeEventListener('keydown', onKeyDown); };
  }, [open]);
  useEffect(() => {
    if (!expanded) return;
    const frame = requestAnimationFrame(() => centerRef.current?.querySelector<HTMLElement>('button:not(:disabled)')?.focus());
    const close = () => { setExpanded(false); buttonRef.current?.focus(); };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', onKeyDown); return () => { cancelAnimationFrame(frame); document.removeEventListener('keydown', onKeyDown); };
  }, [expanded]);

  const markAllRead = <button type="button" className="register-notification-mark" disabled={!unread} onClick={() => { saveHistory(history.map(item => ({ ...item, read: true }))); if (message) onDismiss?.(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>{language === 'VI' ? 'Đánh dấu đã đọc' : 'Mark all as read'}</button>;
  const deleteAll = <button type="button" className="register-notification-mark" disabled={!history.length} onClick={() => { if (window.confirm(language === 'VI' ? 'Xóa toàn bộ lịch sử thông báo?' : 'Delete all notification history?')) { saveHistory([]); if (message) onDismiss?.(); } }}>{language === 'VI' ? 'Xóa tất cả' : 'Delete all'}</button>;
  const notificationContent = settings
    ? <div className="register-notification-settings"><label><span>{language === 'VI' ? 'Hiện thông báo lỗi' : 'Show error notifications'}</span><input type="checkbox" checked={showNotifications} onChange={event => setShowNotifications(event.target.checked)}/></label><p>{language === 'VI' ? 'Thông báo lỗi của sổ đăng ký sẽ xuất hiện tại đây.' : 'Register error notifications appear here.'}</p></div>
    : history.length ? <div className="register-notification-list">{[...history].reverse().map(item => <article className={`register-notification-item${item.read ? ' is-read' : ''}`} key={item.id}><p className="register-notification-item__text">{item.message}</p><div className="register-notification-item__meta"><time dateTime={new Date(item.createdAt).toISOString()}>{new Date(item.createdAt).toLocaleString(language === 'VI' ? 'vi-VN' : 'en-US')}</time><span>{item.read ? (language === 'VI' ? 'Đã đọc' : 'Read') : (language === 'VI' ? 'Mới' : 'New')}</span></div></article>)}</div>
      : <p className="register-notification-empty">{language === 'VI' ? 'Bạn đã xem hết thông báo.' : 'You’re all caught up.'}</p>;
  const actions = <div className="register-notification-actions">{markAllRead}{deleteAll}</div>;
  const dialog = open && createPortal(<div ref={popoverRef} id={dialogId} className="register-notification-popover" role="dialog" aria-modal="false" aria-label={settings ? (language === 'VI' ? 'Cài đặt thông báo' : 'Notification settings') : title} style={{ left: position.left, top: position.top, width: position.width }}>
    <header><div><h2>{settings ? (language === 'VI' ? 'Cài đặt thông báo' : 'Notification settings') : title}</h2><span className="register-notification-count">{unread ? (language === 'VI' ? `${history.filter(item => !item.read).length} mới` : `${history.filter(item => !item.read).length} new`) : '0'}</span></div>{actions}</header>
    {notificationContent}
    <footer><button type="button" onClick={() => setSettings(value => !value)}>⚙ {language === 'VI' ? 'Cài đặt thông báo' : 'Notification settings'}</button><button type="button" onClick={() => { setSettings(false); setOpen(false); setExpanded(true); }}>{language === 'VI' ? 'Xem tất cả' : 'View all'} ›</button></footer>
  </div>, document.body);
  const centerDialog = expanded && createPortal(<div className="notification-center-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) { setExpanded(false); buttonRef.current?.focus(); } }}><section ref={centerRef} className="notification-center" role="dialog" aria-modal="true" aria-label={language === 'VI' ? 'Tất cả thông báo' : 'All notifications'}><header><h2>{language === 'VI' ? 'Tất cả thông báo' : 'All notifications'}</h2><button type="button" className="report-close-icon" aria-label={language === 'VI' ? 'Đóng' : 'Close'} onClick={() => { setExpanded(false); buttonRef.current?.focus(); }}>×</button></header><div className="notification-center__toolbar">{actions}</div><div className="notification-center__body">{notificationContent}</div><footer><button type="button" onClick={() => setSettings(value => !value)}>{language === 'VI' ? 'Cài đặt thông báo' : 'Notification settings'}</button></footer></section></div>, document.body);
  return <div ref={rootRef} className="register-notifications">
    <button ref={buttonRef} type="button" className="register-notification-trigger" aria-label={`${title}${unread ? `, ${history.filter(item => !item.read).length}` : ''}`} title={title} aria-haspopup="dialog" aria-expanded={open} aria-controls={dialogId} onClick={() => { setOpen(value => !value); setSettings(false); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>{showNotifications && unread && <span className="register-notification-ping" aria-hidden="true"/>}</button>
    {dialog}{centerDialog}
  </div>;
}
