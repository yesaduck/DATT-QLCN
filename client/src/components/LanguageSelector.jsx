import { useState, useRef, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import { LANGUAGES, translate, useTranslation } from '../config/i18n';
import { prewarmLanguage } from './GlobalTranslator';

function normalizeText(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export default function LanguageSelector({ showDescription = true }) {
  const { lang, setLang, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [syncingLang, setSyncingLang] = useState(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const currentLang = useMemo(
    () => LANGUAGES.find((item) => item.code === lang) || LANGUAGES[0],
    [lang]
  );

  const filteredLanguages = useMemo(() => {
    const q = normalizeText(query);
    if (!q) return LANGUAGES;
    return LANGUAGES.filter((item) => {
      const haystack = normalizeText(
        `${item.nativeName} ${item.englishName} ${item.code} ${item.badge} ${item.keywords || ''}`
      );
      return haystack.includes(q);
    });
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(timer);
    }
    setQuery('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const handleSelect = async (code) => {
    setOpen(false);
    setQuery('');
    if (code === lang || syncingLang) return;
    if (code !== 'vi') {
      setSyncingLang(code);
      try {
        await prewarmLanguage(code, 4500);
      } finally {
        setSyncingLang(null);
      }
    }
    const next = setLang(code);
    toast.success(translate('settings.language.updated', next));
  };

  const handleKeyDown = (e) => {
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredLanguages.length ? (prev + 1) % filteredLanguages.length : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredLanguages.length
          ? (prev - 1 + filteredLanguages.length) % filteredLanguages.length
          : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredLanguages[activeIndex] || filteredLanguages[0];
      if (target) handleSelect(target.code);
    }
  };

  return (
    <div style={{ marginBottom: '2rem', position: 'relative' }} ref={containerRef}>
      <label
        className="form-label"
        style={{ marginBottom: showDescription ? '0.25rem' : '0.75rem', display: 'block' }}
      >
        {t('settings.language.label')}
      </label>
      {showDescription && (
        <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '0 0 0.75rem' }}>
          {t('settings.language.desc')}
        </p>
      )}

      {/* Trigger Dropdown Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        aria-expanded={open}
        aria-haspopup="listbox"
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          padding: '0.7rem 0.9rem',
          borderRadius: 12,
          border: open ? '1.5px solid var(--primary)' : '1px solid var(--border)',
          background: 'var(--bg-elevated)',
          boxShadow: open ? '0 0 0 3px var(--primary-light)' : 'none',
          cursor: 'pointer',
          transition: 'all 0.16s ease',
          textAlign: 'left',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', minWidth: 0, flex: 1 }}>
          <span
            style={{
              width: 32,
              height: 24,
              borderRadius: 6,
              background: 'var(--primary)',
              color: '#ffffff',
              fontSize: '0.7rem',
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              letterSpacing: '0.03em',
            }}
          >
            {currentLang.badge}
          </span>
          <div data-no-translate="true" style={{ minWidth: 0, flex: 1, display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
              {currentLang.nativeName}
            </span>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              ({currentLang.englishName})
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
          {syncingLang && (
            <span
              style={{
                width: 14,
                height: 14,
                border: '2px solid var(--primary-light)',
                borderTopColor: 'var(--primary)',
                borderRadius: '50%',
                animation: 'spin 0.6s linear infinite',
                display: 'inline-block',
              }}
            />
          )}
          <span
            style={{
              fontSize: '0.7rem',
              fontWeight: 600,
              padding: '0.16rem 0.5rem',
              borderRadius: 999,
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              color: 'var(--text-muted)',
            }}
          >
            {syncingLang ? `${syncingLang.toUpperCase()}...` : LANGUAGES.length}
          </span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              color: 'var(--text-secondary)',
              transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.16s ease',
            }}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </button>

      {/* Dropdown Panel with Search Input + Full Scrollable List */}
      {open && (
        <div
          role="listbox"
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            right: 0,
            zIndex: 60,
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 14,
            boxShadow: '0 14px 36px rgba(15, 23, 42, 0.14)',
            overflow: 'hidden',
          }}
        >
          {/* Search Bar */}
          <div
            style={{
              padding: '0.6rem 0.7rem',
              borderBottom: '1px solid var(--border)',
              background: 'var(--bg-elevated)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ color: 'var(--text-muted)', flexShrink: 0 }}
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('settings.language.searchPlaceholder')}
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                background: 'transparent',
                color: 'var(--text-primary)',
                fontSize: '0.84rem',
                padding: '0.2rem 0',
              }}
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                style={{
                  border: 'none',
                  background: 'var(--bg-card)',
                  color: 'var(--text-muted)',
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  fontSize: '0.72rem',
                  flexShrink: 0,
                }}
                title="Clear"
              >
                ✕
              </button>
            )}
          </div>

          {/* Language Options List */}
          <div data-no-translate="true" style={{ maxHeight: 270, overflowY: 'auto', padding: '0.35rem' }}>
            {filteredLanguages.length === 0 ? (
              <div
                data-no-translate="false"
                style={{
                  padding: '1.1rem 0.75rem',
                  textAlign: 'center',
                  fontSize: '0.82rem',
                  color: 'var(--text-muted)',
                }}
              >
                {t('settings.language.noResults')}
              </div>
            ) : (
              filteredLanguages.map((item, idx) => {
                const isSelected = lang === item.code;
                const isHighlighted = idx === activeIndex;
                return (
                  <button
                    key={item.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelect(item.code)}
                    style={{
                      width: '100%',
                      border: 'none',
                      borderRadius: 10,
                      padding: '0.58rem 0.7rem',
                      background: isSelected
                        ? 'var(--primary-light)'
                        : isHighlighted
                          ? 'var(--bg-elevated)'
                          : 'transparent',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.68rem',
                      textAlign: 'left',
                      transition: 'background 0.12s ease',
                      marginBottom: 2,
                    }}
                  >
                    <span
                      style={{
                        width: 30,
                        height: 22,
                        borderRadius: 5,
                        background: isSelected ? 'var(--primary)' : 'var(--bg-elevated)',
                        color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                        border: isSelected ? 'none' : '1px solid var(--border)',
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {item.badge}
                    </span>
                    <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'baseline', gap: '0.45rem' }}>
                      <span
                        style={{
                          fontWeight: isSelected ? 700 : 600,
                          fontSize: '0.86rem',
                          color: isSelected ? 'var(--primary)' : 'var(--text-primary)',
                        }}
                      >
                        {item.nativeName}
                      </span>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        {item.englishName}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        color: 'var(--text-muted)',
                        textTransform: 'uppercase',
                        marginRight: isSelected ? '0.2rem' : 0,
                      }}
                    >
                      {item.code}
                    </span>
                    {isSelected && (
                      <span style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '0.85rem' }}>
                        ✓
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
