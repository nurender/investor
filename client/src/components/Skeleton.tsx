const Skeleton = ({ width, height, borderRadius = '0.5rem', className = '' }) => {
  return (
    <div 
      className={`skeleton ${className}`}
      style={{ 
        width: width || '100%', 
        height: height || '1rem', 
        borderRadius 
      }}
    />
  );
};

export const CardSkeleton = () => (
  <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
    <div className="flex justify-between">
      <Skeleton width="60px" height="20px" />
      <Skeleton width="80px" height="14px" />
    </div>
    <Skeleton width="80%" height="24px" />
    <div className="flex justify-between items-center pt-4" style={{ borderTop: '1px solid var(--border-light)' }}>
      <Skeleton width="100px" height="16px" />
      <Skeleton width="40px" height="16px" />
    </div>
  </div>
);

export const TableRowSkeleton = () => (
  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
    <td style={{ padding: '0.875rem 1.5rem' }}>
      <div className="flex items-center gap-6">
        <Skeleton width="40px" height="40px" borderRadius="10px" />
        <div className="flex flex-col gap-2">
          <Skeleton width="120px" height="18px" />
          <Skeleton width="180px" height="12px" />
        </div>
      </div>
    </td>
    <td style={{ padding: '0.875rem 1.5rem' }}><Skeleton width="80px" height="24px" borderRadius="20px" /></td>
    <td style={{ padding: '0.875rem 1.5rem' }}><Skeleton width="60px" height="18px" /></td>
    <td style={{ padding: '0.875rem 1.5rem' }}><Skeleton width="100px" height="18px" /></td>
    <td style={{ padding: '0.875rem 1.5rem' }}><Skeleton width="100px" height="28px" borderRadius="6px" /></td>
  </tr>
);

export const StatCardSkeleton = () => (
  <div className="card" style={{ padding: '1.25rem' }}>
    <div className="flex justify-between mb-4">
      <Skeleton width="40px" height="40px" borderRadius="12px" />
      <Skeleton width="50px" height="18px" borderRadius="20px" />
    </div>
    <Skeleton width="100px" height="12px" className="mb-2" />
    <Skeleton width="140px" height="32px" />
  </div>
);

export default Skeleton;
