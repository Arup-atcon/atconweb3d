import React from 'react';

export const StatusCell: React.FC<any> = ({ cellData }) => {
  if (!cellData) return null;

  const value = String(cellData).toLowerCase();
  
  let colorClass = 'pill'; // Default blue-ish
  
  if (['contacted', 'clean', 'hired', 'published'].includes(value)) {
    colorClass = 'pill pill--style-success';
  } else if (['archived', 'rejected', 'infected', 'draft'].includes(value)) {
    colorClass = 'pill pill--style-light';
  } else if (['reviewing', 'pending'].includes(value)) {
    // We can just use the default pill but maybe add a custom warning or primary style
    colorClass = 'pill';
  }

  // Use inline styles to ensure it looks good even if classes are overridden
  return (
    <div className={colorClass} style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '4px 10px',
      fontSize: '11px',
      fontWeight: 600,
      textTransform: 'uppercase',
      letterSpacing: '0.04em',
      borderRadius: '999px',
      whiteSpace: 'nowrap'
    }}>
      {cellData}
    </div>
  );
};
