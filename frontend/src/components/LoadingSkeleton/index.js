import React from 'react';
import './index.css';

const SkeletonBox = ({ width, height, className = '' }) => (
  <div 
    className={`skeleton-box ${className}`}
    style={{ width, height }}
  />
);

const SkeletonRow = ({ columns = 6 }) => (
  <tr className="skeleton-row">
    {Array.from({ length: columns }).map((_, index) => (
      <td key={index}>
        <SkeletonBox width="80%" height="16px" />
      </td>
    ))}
  </tr>
);

const SkeletonCard = () => (
  <div className="skeleton-card">
    <div className="flex items-center space-x-3 mb-2">
      <SkeletonBox width="24px" height="24px" className="rounded" />
      <SkeletonBox width="60%" height="16px" />
    </div>
    <SkeletonBox width="40%" height="14px" className="mb-1" />
    <SkeletonBox width="30%" height="14px" />
  </div>
);

const LoadingSkeleton = ({ type = 'table', rows = 5, columns = 6 }) => {
  if (type === 'table') {
    return (
      <div className="skeleton-table">
        <table className="w-full">
          <thead>
            <tr>
              {Array.from({ length: columns }).map((_, index) => (
                <th key={index}>
                  <SkeletonBox width="70%" height="14px" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, index) => (
              <SkeletonRow key={index} columns={columns} />
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (type === 'cards') {
    return (
      <div className="grid gap-4">
        {Array.from({ length: rows }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }

  if (type === 'tree') {
    return (
      <div className="space-y-2">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="flex items-center space-x-2">
            <SkeletonBox width="16px" height="16px" />
            <SkeletonBox width={`${60 + Math.random() * 40}%`} height="14px" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="skeleton-default">
      <SkeletonBox width="100%" height="200px" />
    </div>
  );
};

export default LoadingSkeleton;