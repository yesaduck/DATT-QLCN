import { useRef } from 'react';

/**
 * Ô nhập mã OTP 6 chữ số tách biệt, hỗ trợ gõ liên tiếp, Backspace và dán (Ctrl+V).
 */
export default function OtpInput({ value = '', onChange, disabled = false, autoFocus = false }) {
  const inputsRef = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const updateValue = (nextDigits) => {
    onChange(nextDigits.join('').slice(0, 6));
  };

  const handleChange = (idx, e) => {
    const raw = e.target.value.replace(/\D/g, '');
    if (!raw) {
      const next = [...digits];
      next[idx] = '';
      updateValue(next);
      return;
    }

    // Nếu người dùng dán hoặc gõ nhiều số vào 1 ô
    if (raw.length > 1) {
      const pasted = raw.slice(0, 6).split('');
      const next = Array.from({ length: 6 }, (_, i) => pasted[i] || digits[i] || '');
      updateValue(next);
      const focusIdx = Math.min(idx + raw.length, 5);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[idx] = raw;
    updateValue(next);
    if (idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace') {
      if (!digits[idx] && idx > 0) {
        const next = [...digits];
        next[idx - 1] = '';
        updateValue(next);
        inputsRef.current[idx - 1]?.focus();
        e.preventDefault();
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
      e.preventDefault();
    } else if (e.key === 'ArrowRight' && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
      e.preventDefault();
    }
  };

  const handlePaste = (e) => {
    const pasted = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = Array.from({ length: 6 }, (_, i) => pasted[i] || '');
    updateValue(next);
    const focusIdx = Math.min(pasted.length, 5);
    inputsRef.current[focusIdx]?.focus();
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
        gap: '0.5rem',
        width: '100%',
      }}
      onPaste={handlePaste}
    >
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={idx === 0 ? 'one-time-code' : 'off'}
          maxLength={6}
          value={digit}
          disabled={disabled}
          autoFocus={autoFocus && idx === 0}
          aria-label={`Chữ số OTP thứ ${idx + 1}`}
          onChange={(e) => handleChange(idx, e)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onFocus={(e) => e.target.select()}
          style={{
            width: '100%',
            height: '46px',
            textAlign: 'center',
            fontSize: '1.2rem',
            fontWeight: 700,
            borderRadius: '10px',
            border: digit ? '1.5px solid var(--primary)' : '1.5px solid var(--border)',
            background: digit ? 'rgba(79, 70, 229, 0.04)' : 'var(--bg-elevated, #ffffff)',
            color: 'var(--text-primary)',
            outline: 'none',
            transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
          }}
        />
      ))}
    </div>
  );
}
