const DELAYS = [0, 0.1, 0.2, 0.1, 0.2, 0.3, 0.2, 0.3, 0.4];

const MatrixLoader = ({ label = 'Loading...' }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px', padding: '48px 16px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 10px)', gap: '4px', perspective: '120px' }}>
        {DELAYS.map((delay, idx) => (
          <span
            key={idx}
            className="sp-matrix-cell"
            style={{
              backgroundColor: idx % 2 === 0 ? 'var(--cobalt)' : 'var(--ink)',
              animationDelay: `${delay}s`,
            }}
          />
        ))}
      </div>
      {label && <span className="sp-mono" style={{ color: 'var(--muted)' }}>{label}</span>}
    </div>
  );
};

export default MatrixLoader;
