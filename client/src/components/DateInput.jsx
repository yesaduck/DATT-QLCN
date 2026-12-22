import { useRef } from 'react';
import { CalendarIcon } from './Icons';

/**
 * Ô chọn ngày có nút icon lịch kế bên để người dùng dễ bấm mở bộ chọn ngày.
 */
export default function DateInput({
  className = '',
  style,
  wrapperClassName = '',
  wrapperStyle,
  disabled = false,
  pickerTitle = 'Chọn ngày',
  ...rest
}) {
  const inputRef = useRef(null);
  const isAutoWidth = style?.width === 'auto';

  const handleOpenPicker = () => {
    const el = inputRef.current;
    if (!el || disabled) return;
    el.focus();
    if (typeof el.showPicker === 'function') {
      try {
        el.showPicker();
        return;
      } catch {
        // Fallback cho trình duyệt không hỗ trợ showPicker
      }
    }
    el.click();
  };

  return (
    <div
      className={`date-input-wrapper ${wrapperClassName}`}
      style={{ width: isAutoWidth ? 'auto' : '100%', ...wrapperStyle }}
    >
      <input
        ref={inputRef}
        type="date"
        className={`form-input date-input-field ${className}`}
        style={{ paddingRight: '2.35rem', ...style }}
        disabled={disabled}
        {...rest}
      />
      <button
        type="button"
        className="date-input-icon-btn"
        onClick={handleOpenPicker}
        disabled={disabled}
        title={pickerTitle}
        aria-label={pickerTitle}
      >
        <CalendarIcon size={16} />
      </button>
    </div>
  );
}
