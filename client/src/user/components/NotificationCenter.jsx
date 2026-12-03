import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import { BellIcon, ClockIcon, XIcon } from '../../components/Icons';

function formatCreatedAt(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}

export default function NotificationCenter() {
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [panelPosition, setPanelPosition] = useState(null);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);

  const loadNotifications = useCallback(async (quiet = false) => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications', {
        params: { tz_offset: new Date().getTimezoneOffset() },
      });
      const result = data.data;
      setItems(result.items);
      setUnreadCount(result.unreadCount);
      return result;
    } catch (error) {
      const message = error.response?.data?.message || 'Không thể tải thông báo. Vui lòng thử lại.';
      if (quiet) console.error(message, error);
      else toast.error(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updatePanelPosition = useCallback(() => {
    const bounds = buttonRef.current?.getBoundingClientRect();
    if (!bounds) return;

    const width = Math.min(360, window.innerWidth - 24);
    const left = Math.max(12, Math.min(bounds.left, window.innerWidth - width - 12));
    const estimatedHeight = Math.min(480, window.innerHeight * 0.7);
    const top = Math.max(12, Math.min(bounds.bottom + 8, window.innerHeight - estimatedHeight - 12));
    setPanelPosition({ left, top, width });
  }, []);

  useEffect(() => {
    loadNotifications(true);
    const refresh = () => {
      if (document.visibilityState === 'visible') loadNotifications(true);
    };
    const intervalId = window.setInterval(refresh, 60_000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refresh);
    };
  }, [loadNotifications]);

  useEffect(() => {
    if (!isOpen) return undefined;
    updatePanelPosition();

    const closeOnOutsideClick = (event) => {
      if (
        !buttonRef.current?.contains(event.target) &&
        !panelRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('resize', updatePanelPosition);
    window.addEventListener('scroll', updatePanelPosition, true);
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('resize', updatePanelPosition);
      window.removeEventListener('scroll', updatePanelPosition, true);
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen, updatePanelPosition]);

  const handleToggle = async () => {
    if (isOpen) {
      setIsOpen(false);
      return;
    }

    setIsOpen(true);
    const result = await loadNotifications();
    if (!result || result.unreadCount === 0) return;

    try {
      await api.patch('/notifications/read-all');
      const readAt = new Date().toISOString();
      setItems((currentItems) => currentItems.map((item) => (
        item.read_at ? item : { ...item, read_at: readAt }
      )));
      setUnreadCount(0);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Không thể cập nhật trạng thái thông báo.');
    }
  };

  const panel = isOpen && panelPosition ? createPortal(
    <section
      ref={panelRef}
      className="notification-popover"
      style={panelPosition}
      role="dialog"
      aria-label="Danh sách thông báo"
    >
      <header className="notification-popover-header">
        <div>
          <h2>Thông báo</h2>
          <p>{unreadCount > 0 ? `${unreadCount} thông báo chưa đọc` : 'Tất cả đã đọc'}</p>
        </div>
        <button
          type="button"
          className="notification-close-button"
          onClick={() => setIsOpen(false)}
          aria-label="Đóng thông báo"
        >
          <XIcon size={18} />
        </button>
      </header>

      {loading && items.length === 0 ? (
        <div className="notification-empty">Đang tải thông báo...</div>
      ) : items.length === 0 ? (
        <div className="notification-empty">
          <span className="notification-empty-icon"><BellIcon size={22} /></span>
          <strong>Chưa có thông báo</strong>
          <span>Nhắc hạn công việc sẽ xuất hiện tại đây.</span>
        </div>
      ) : (
        <ul className="notification-list">
          {items.map((item) => (
            <li
              key={item.id}
              className={`notification-item ${item.read_at ? '' : 'unread'}`}
            >
              <span className={`notification-item-icon ${item.type === 'task_overdue' ? 'overdue' : ''}`}>
                <ClockIcon size={17} />
              </span>
              <div className="notification-item-content">
                <strong>{item.title}</strong>
                <p>{item.message}</p>
                <time dateTime={item.createdAt}>{formatCreatedAt(item.createdAt)}</time>
              </div>
              {!item.read_at && <span className="notification-unread-dot" aria-label="Chưa đọc" />}
            </li>
          ))}
        </ul>
      )}

      <footer className="notification-popover-footer">
        Nhắc hạn trong 48 giờ trước hạn và một lần khi công việc quá hạn.
      </footer>
    </section>,
    document.body
  ) : null;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={`btn-icon notification-bell-button ${unreadCount > 0 ? 'has-unread' : ''}`}
        onClick={handleToggle}
        aria-label={unreadCount > 0 ? `Thông báo, ${unreadCount} chưa đọc` : 'Thông báo'}
        aria-expanded={isOpen}
        title="Thông báo"
      >
        <BellIcon size={20} className="notification-bell-icon" />
        <span className="notification-button-label">Thông báo</span>
        {unreadCount > 0 && (
          <span className="notification-count" aria-live="polite">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>
      {panel}
    </>
  );
}
