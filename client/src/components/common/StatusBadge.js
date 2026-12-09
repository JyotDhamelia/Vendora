import React from 'react';
import { Chip } from '@mui/material';

const STATUS_MAP = {
  pending: { label: 'Pending', color: 'warning' },
  processing: { label: 'Processing', color: 'info' },
  shipped: { label: 'Shipped', color: 'primary' },
  delivered: { label: 'Delivered', color: 'success' },
  completed: { label: 'Paid', color: 'success' },
  cancelled: { label: 'Cancelled', color: 'error' },
  failed: { label: 'Failed', color: 'error' },
  refunded: { label: 'Refunded', color: 'default' }
};

const StatusBadge = ({ status, size = 'small' }) => {
  const normalized = String(status || 'pending').toLowerCase();
  const config = STATUS_MAP[normalized] || { label: status || 'Unknown', color: 'default' };

  return (
    <Chip
      label={config.label}
      color={config.color}
      size={size}
      variant="filled"
    />
  );
};

export default StatusBadge;
