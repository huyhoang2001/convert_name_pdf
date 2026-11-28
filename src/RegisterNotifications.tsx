import { createPortal } from 'react-dom';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

export default function RegisterNotifications({ message, onDismiss, children, language }: { message?: string; onDismiss?: () => void; children?: ReactNode; language: 'EN' | 'VI' }) {
  const hasNotification = Boolean(message || children);
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showNotifications, setShowNotifications] = useState(true);
  const [unread, setUnread] = useState(hasNotification);
  const [position, setPosition] = useState({ left: 12, top: 12, width: 380 });
  const rootRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dialogId = useId();
  const title = language === 'VI' ? 'Thông báo' : 'Notifications';
  useEffect(() => { if (hasNotification) setUnread(true); }, [hasNotification]);
  const updatePosition = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const workspaceLeft = buttonRef.current?.closest('.workspace')?.getBoundingClientRect().left ?? 0;
    const minLeft = Math.max(16, workspaceLeft + 16);
    const width = Math.max(0, Math.min(380, window.innerWidth - 32, window.innerWidth - minLeft - 16));
    const height = Math.min(popoverRef.current?.getBoundingClientRect().height ?? 240, window.innerHeight - 32);
    const belowTop = rect.bottom + 8;
    const aboveTop = rect.top - height - 8;
    const top = belowTop + height <= window.innerHeight - 16
      ? belowTop
      : aboveTop >= 16
        ? aboveTop
        : Math.max(16, Math.min(belowTop, window.innerHeight - height - 16));
    const left = Math.max(minLeft, Math.min(rect.right - width, window.innerWidth - width - 16));
    setPosition({ left, top, width });
  };
  useEffect(() => {
    if (!open) return;
    updatePosition();
    const frame = requestAnimationFrame(() => popoverRef.current?.querySelector<HTMLElement>('button:not(:disabled), input:not(:disabled)')?.focus());
    const onPointerDown = (event: PointerEvent) => { if (!rootRef.current?.contains(event.target as Node) && !popoverRef.current?.contains(event.target as Node)) setOpen(false); };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); setExpanded(false); buttonRef.current?.focus(); } };
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', updatePosition); window.removeEventListener('scroll', updatePosition, true); document.removeEventListener('pointerdown', onPointerDown); document.removeEventListener('keydown', onKeyDown); };
  }, [open]);
  useEffect(() => {
    if (!expanded) return;
    const frame = requestAnimationFrame(() => centerRef.current?.querySelector<HTMLElement>('button:not(:disabled)')?.focus());
    const close = () => { setExpanded(false); buttonRef.current?.focus(); };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', onKeyDown);
    return () => { cancelAnimationFrame(frame); document.removeEventListener('keydown', onKeyDown); };
  }, [expanded]);
  const notificationContent = settings
    ? <div className="register-notification-settings"><label><span>{language === 'VI' ? 'Hiện thông báo lỗi' : 'Show error notifications'}</span><input type="checkbox" checked={showNotifications} onChange={event => setShowNotifications(event.target.checked)}/></label><p>{language === 'VI' ? 'Thông báo lỗi của sổ đăng ký sẽ xuất hiện tại đây.' : 'Register error notifications appear here.'}</p></div>
    : hasNotification ? <div className="register-notification-list">{message && <p className="error" role="alert">{message}{onDismiss && <button type="button" aria-label={language === 'VI' ? 'Đóng thông báo' : 'Dismiss notification'} onClick={onDismiss}>×</button>}</p>}{children}</div>
      : <p className="register-notification-empty">{language === 'VI' ? 'Bạn đã xem hết thông báo.' : 'You’re all caught up.'}</p>;
  const markAllRead = <button type="button" className="register-notification-mark" disabled={!unread} onClick={() => { setUnread(false); if (message) onDismiss?.(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>{language === 'VI' ? 'Đánh dấu đã đọc' : 'Mark all as read'}</button>;
  const dialog = open && createPortal(<div ref={popoverRef} id={dialogId} className="register-notification-popover" role="dialog" aria-modal="false" aria-label={settings ? (language === 'VI' ? 'Cài đặt thông báo' : 'Notification settings') : title} style={{ left: position.left, top: position.top, width: position.width }}>
    <header><div><h2>{settings ? (language === 'VI' ? 'Cài đặt thông báo' : 'Notification settings') : title}</h2><span className="register-notification-count">{hasNotification && showNotifications && unread ? (language === 'VI' ? '1 mới' : '1 new') : (language === 'VI' ? '0 mới' : '0 new')}</span></div>{markAllRead}</header>
    {notificationContent}
    <footer><button type="button" onClick={() => setSettings(value => !value)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 13.5l-2-1.5 2-1.5.4-1.4-1-2.3 2.1-1.2 1.9 1.3 1.5-.4L10 4h4l1.1 2.5 1.5.4 1.9-1.3 2.1 1.2-1 2.3.4 1.4 2 1.5-2 1.5-.4 1.4 1 2.3-2.1 1.2-1.9-1.3-1.5.4L14 20h-4l-1.1-2.5-1.5-.4-1.9 1.3-2.1-1.2-1-2.3Z"/></svg>{language === 'VI' ? 'Cài đặt thông báo' : 'Notification settings'}</button><button type="button" onClick={() => { setSettings(false); setOpen(false); setExpanded(true); }}>{language === 'VI' ? 'Xem tất cả' : 'View all'}<span aria-hidden="true">›</span></button></footer>
  </div>, document.body);
  const centerDialog = expanded && createPortal(<div className="notification-center-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) { setExpanded(false); buttonRef.current?.focus(); } }}><section ref={centerRef} className="notification-center" role="dialog" aria-modal="true" aria-label={language === 'VI' ? 'Tất cả thông báo' : 'All notifications'}><header><h2>{language === 'VI' ? 'Tất cả thông báo' : 'All notifications'}</h2><button type="button" className="report-close-icon" aria-label={language === 'VI' ? 'Đóng' : 'Close'} onClick={() => { setExpanded(false); buttonRef.current?.focus(); }}>×</button></header><div className="notification-center__toolbar">{markAllRead}</div><div className="notification-center__body">{notificationContent}</div><footer><button type="button" onClick={() => setSettings(value => !value)}>{language === 'VI' ? 'Cài đặt thông báo' : 'Notification settings'}</button></footer></section></div>, document.body);
  return <div ref={rootRef} className="register-notifications">
    <button ref={buttonRef} type="button" className="register-notification-trigger" aria-label={`${title}${hasNotification && showNotifications && unread ? ', 1' : ''}`} title={title} aria-haspopup="dialog" aria-expanded={open} aria-controls={dialogId} onClick={() => { setOpen(value => !value); setSettings(false); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>{hasNotification && showNotifications && unread && <span className="register-notification-ping" aria-hidden="true"/>}</button>
    {dialog}
    {centerDialog}
  </div>;
}
