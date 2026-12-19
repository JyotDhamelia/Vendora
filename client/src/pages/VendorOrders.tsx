import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Box,
  Chip,
  Divider,
  FormControl,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Stack,
  Typography
} from '@mui/material';
import InventoryOutlinedIcon from '@mui/icons-material/InventoryOutlined';
import { Order, OrderStatus } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import formatCurrency from '../utils/formatCurrency';
import PageContainer from '../components/layout/PageContainer';
import PageHeader from '../components/layout/PageHeader';
import EmptyState from '../components/common/EmptyState';
import StatusBadge from '../components/common/StatusBadge';
import VendorAnalyticsPanel from '../components/VendorAnalyticsPanel';

const STATUS_FILTERS = [
  'all',
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled'
] as const;
const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled'
];

const VendorOrders: React.FC = () => {
  const queryClient = useQueryClient();
  const [statusError, setStatusError] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const {
    data: orders = [],
    isLoading: loading,
    error: queryError
  } = useQuery({
    queryKey: ['orders', 'vendor'],
    queryFn: async () => {
      const { data } = await axiosClient.get<Order[]>('/api/orders/vendor');
      return Array.isArray(data) ? data : [];
    },
    staleTime: 60 * 1000
  });

  const error =
    statusError ||
    (queryError as { response?: { data?: { error?: string } } } | null)?.response?.data?.error ||
    (queryError ? 'Failed to load orders. Please try again later.' : '');

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      setStatusError('');
      await axiosClient.put(`/api/orders/${orderId}/status`, { status: newStatus });
      queryClient.setQueryData<Order[]>(['orders', 'vendor'], (prev: Order[] | undefined) =>
        (prev || []).map((order: Order) =>
          order._id === orderId ? { ...order, status: newStatus } : order
        )
      );
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Failed to update order status.';
      setStatusError(msg);
    }
  };

  const filteredOrders =
    statusFilter === 'all'
      ? orders
      : orders.filter((order) => (order.status || '').toLowerCase() === statusFilter);

  if (loading) {
    return (
      <PageContainer maxWidth="lg">
        <Typography variant="h4" fontWeight={700} sx={{ mb: 3 }}>
          Vendor Orders
        </Typography>
        <Stack spacing={2.5}>
          {[1, 2, 3].map((item) => (
            <Paper
              key={item}
              elevation={0}
              sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}
            >
              <Skeleton variant="text" width="35%" height={28} />
              <Skeleton variant="rounded" height={72} />
            </Paper>
          ))}
        </Stack>
      </PageContainer>
    );
  }

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh' }}>
      <PageHeader
        title="Vendor Orders"
        subtitle="Manage incoming orders and update fulfillment status."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'My Shop', to: '/my-shop' },
          { label: 'Vendor Orders' }
        ]}
        maxWidth="lg"
      />
      <PageContainer maxWidth="lg" sx={{ py: 3 }}>
        <VendorAnalyticsPanel />

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
          {STATUS_FILTERS.map((status) => (
            <Chip
              key={status}
              label={status.charAt(0).toUpperCase() + status.slice(1)}
              color={statusFilter === status ? 'primary' : 'default'}
              variant={statusFilter === status ? 'filled' : 'outlined'}
              onClick={() => setStatusFilter(status)}
            />
          ))}
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {filteredOrders.length === 0 ? (
          <EmptyState
            icon={InventoryOutlinedIcon}
            title="No orders found"
            description={
              statusFilter === 'all'
                ? 'There are no orders to display yet.'
                : `No orders currently have status "${statusFilter}".`
            }
          />
        ) : (
          <Stack spacing={2.5}>
            {filteredOrders.map((order) => (
              <Paper
                key={order._id}
                elevation={0}
                sx={{
                  p: { xs: 2, sm: 3 },
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: 'divider'
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    gap: 2,
                    mb: 2
                  }}
                >
                  <Box>
                    <Typography variant="subtitle1" fontWeight={700}>
                      Order #{String(order._id).slice(-8).toUpperCase()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(
                        order.createdAt || order.orderDate || Date.now()
                      ).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
                    <StatusBadge status={order.status} />
                    <StatusBadge status={order.paymentStatus} />
                    <FormControl size="small" sx={{ minWidth: 140 }}>
                      <Select
                        value={order.status || 'pending'}
                        onChange={(e) =>
                          handleStatusChange(order._id, e.target.value as OrderStatus)
                        }
                      >
                        {ORDER_STATUSES.map((s) => (
                          <MenuItem key={s} value={s}>
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>
                </Box>

                <Divider sx={{ my: 1.5 }} />

                <Stack spacing={1} sx={{ my: 1.5 }}>
                  {(order.items || []).map((item, idx) => {
                    const productName =
                      typeof item.product === 'string'
                        ? 'Product'
                        : item.product?.name || 'Product';
                    return (
                      <Box
                        key={item._id || idx}
                        sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}
                      >
                        <Typography variant="body2">
                          {productName} × {item.quantity}
                        </Typography>
                        <Typography variant="body2" fontWeight={600}>
                          {formatCurrency(item.price * item.quantity)}
                        </Typography>
                      </Box>
                    );
                  })}
                </Stack>

                <Divider sx={{ my: 1.5 }} />

                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1
                  }}
                >
                  <Typography variant="caption" color="text.secondary">
                    Ship to: {order.shippingAddress}
                  </Typography>
                  <Typography variant="subtitle1" fontWeight={700} color="primary.main">
                    Total: {formatCurrency(order.totalAmount)}
                  </Typography>
                </Box>
              </Paper>
            ))}
          </Stack>
        )}
      </PageContainer>
    </Box>
  );
};

export default VendorOrders;
