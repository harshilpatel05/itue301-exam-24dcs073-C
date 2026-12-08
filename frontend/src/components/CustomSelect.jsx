import { useEffect, useRef, useState } from 'react';

const CustomSelect = ({ options = [], value, onChange, placeholder = 'Select...', style = {} }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selected = options.find((opt) => opt.value === value);
  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', ...style }}>
      <div
        className="sp-input"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          padding: '0 12px',
          borderColor: open ? 'var(--cobalt)' : 'var(--border)',
          boxShadow: open ? '0 0 0 2px var(--cobalt-soft)' : 'none',
        }}
      >
        <input
          ref={inputRef}
          type="text"
          value={open ? search : selected?.label || ''}
          placeholder={selected ? selected.label : placeholder}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            setSearch(e.target.value);
            if (!open) setOpen(true);
          }}
          style={{
            border: 'none',
            outline: 'none',
            width: '100%',
            padding: '10px 0',
            background: 'transparent',
            fontFamily: 'var(--font-sans)',
            fontSize: '0.9rem',
            color: 'var(--ink)',
          }}
        />
        <span
          onClick={() => setOpen((prev) => !prev)}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', flexShrink: 0 }}
        >
          {selected?.dotColor && (
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: selected.dotColor }} />
          )}
          <span className="sp-mono" style={{ fontSize: '0.7rem', color: 'var(--muted)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.18s ease' }}>
            ▼
          </span>
        </span>
      </div>

      {open && (
        <div
          className="sp-card"
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            right: 0,
            zIndex: 60,
            maxHeight: '220px',
            overflowY: 'auto',
            padding: '4px 0',
          }}
        >
          {filteredOptions.length === 0 ? (
            <div style={{ padding: '10px 12px', fontSize: '0.85rem', color: 'var(--muted)' }}>
              No matches found
            </div>
          ) : (
            filteredOptions.map((opt) => {
              const isSelected = opt.value === value;
              const isDisabled = Boolean(opt.disabled);
              return (
                <div
                  key={opt.value}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (isDisabled) return;
                    onChange(opt.value);
                    setOpen(false);
                    setSearch('');
                    inputRef.current?.blur();
                  }}
                  style={{
                    padding: '9px 12px',
                    fontSize: '0.88rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    cursor: isDisabled ? 'not-allowed' : 'pointer',
                    backgroundColor: isSelected ? 'var(--cobalt-soft)' : '#ffffff',
                    color: isDisabled ? 'var(--muted)' : isSelected ? 'var(--cobalt)' : 'var(--ink)',
                    fontWeight: isSelected ? 600 : 400,
                    transition: 'background-color 0.14s ease',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected && !isDisabled) e.currentTarget.style.backgroundColor = '#f4f4f5';
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected && !isDisabled) e.currentTarget.style.backgroundColor = '#ffffff';
                  }}
                >
                  <span style={{ opacity: isDisabled ? 0.55 : 1 }}>{opt.label}</span>
                  {opt.dotColor && (
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: opt.dotColor, flexShrink: 0 }} />
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default CustomSelect;
