import React from 'react';

const CLASS_MAP = {
  direct_join: 'status-badge status-badge--success',
  registration_required: 'status-badge status-badge--warning',
  registered: 'status-badge status-badge--success',
  already_registered: 'status-badge status-badge--info',
};

function StatusBadge({ value, label }) {
  return <span className={CLASS_MAP[value] || 'status-badge'}>{label || value}</span>;
}

export default StatusBadge;
