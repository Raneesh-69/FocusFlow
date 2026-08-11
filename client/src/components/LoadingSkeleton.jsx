import React from 'react';

export const StatCardSkeleton = () => (
  <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div className="skeleton-shimmer" style={{ width: '80px', height: '14px' }} />
      <div className="skeleton-shimmer" style={{ width: '32px', height: '32px', borderRadius: '8px' }} />
    </div>
    <div className="skeleton-shimmer" style={{ width: '60px', height: '32px' }} />
    <div className="skeleton-shimmer" style={{ width: '120px', height: '12px' }} />
  </div>
);

export const RingSkeleton = () => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', padding: '24px' }}>
    <div className="skeleton-shimmer" style={{ width: '160px', height: '160px', borderRadius: '50%' }} />
    <div className="skeleton-shimmer" style={{ width: '100px', height: '16px' }} />
  </div>
);

export const ChartSkeleton = () => (
  <div className="glass-panel" style={{ padding: '24px', height: '320px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <div>
        <div className="skeleton-shimmer" style={{ width: '180px', height: '20px', marginBottom: '8px' }} />
        <div className="skeleton-shimmer" style={{ width: '240px', height: '14px' }} />
      </div>
      <div className="skeleton-shimmer" style={{ width: '80px', height: '24px', borderRadius: '12px' }} />
    </div>
    <div className="skeleton-shimmer" style={{ width: '100%', flex: 1, borderRadius: '12px' }} />
  </div>
);

export const TaskSkeleton = () => (
  <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
      <div className="skeleton-shimmer" style={{ width: '20px', height: '20px', borderRadius: '6px' }} />
      <div className="skeleton-shimmer" style={{ width: '60%', height: '16px' }} />
    </div>
    <div style={{ display: 'flex', gap: '10px' }}>
      <div className="skeleton-shimmer" style={{ width: '80px', height: '24px', borderRadius: '6px' }} />
      <div className="skeleton-shimmer" style={{ width: '60px', height: '24px', borderRadius: '6px' }} />
    </div>
  </div>
);

export const DashboardSkeleton = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '24px 0' }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
      <StatCardSkeleton />
      <StatCardSkeleton />
      <StatCardSkeleton />
      <StatCardSkeleton />
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
      <RingSkeleton />
      <ChartSkeleton />
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <TaskSkeleton />
      <TaskSkeleton />
      <TaskSkeleton />
    </div>
  </div>
);

export default DashboardSkeleton;
