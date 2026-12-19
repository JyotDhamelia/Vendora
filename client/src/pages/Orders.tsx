import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Alert, Box, Chip, Divider, Paper, Skeleton, Stack, Typography } from '@mui/material';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import { Order } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import formatCurrency from '../utils/formatCurrency';
import PageContainer from '../components/layout/PageContainer';
import PageHeader from '../components/layout/PageHeader';
import EmptyState from '../components/common/EmptyState';
import StatusBadge from '../components/common/StatusBadge';

const Orders: React.FC = () => {
  const navigate = useNavigate();

  const {
    data: orders = [],
    isLoading: loading,
    error: queryError
  } = useQuery({
    queryKey: ['orders', 'customer'],
    queryFn: async () => {
      const { data } = await axiosClient.get<Order[]>('/api/orders');
      return Array.isArray(data) ? data : [];
    },
    staleTime: 60 * 1000
  });

  const error =
    (queryError as { response?: { data?: { error?: string } } } | null)?.response?.data?.error ||
    (queryError ? 'Failed to load orders. Please try again later.' : '');

  if (loading) {
    return (
      <PageContainer maxWidth="lg">
        <Typography variant="h4" fontWeight={700} sx={{ mb: 3 }}>
          My Orders
        </Typography>
        <Stack spacing={2.5}>
          {[1, 2, 3].map((item) => (
            <Paper
              key={item}
              elevation={0}
              sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}
            >
              <Skeleton variant="text" width="35%" height={28} />
              <Skeleton variant="text" width="25%" height={20} sx={{ mb: 2 }} />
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
        title="My Orders"
        subtitle="Track your purchases, payment status, and delivery updates."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'My Orders' }]}
        maxWidth="lg"
      />
      <PageContainer maxWidth="lg" sx={{ py: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {orders.length === 0 ? (
          <EmptyState
            icon={ReceiptLongOutlinedIcon}
            title="No orders yet"
            description="You haven't placed any orders yet. Explore products from our vendors to get started."
            actionLabel="Start Shopping"
            onAction={() => navigate('/products')}
          />
        ) : (
          <Stack spacing={2.5}>
            {orders.map((order) => (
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
                    gap: 1.5,
                    mb: 2
                  }}
                >
                  <Box>
                    <Typography variant="subtitle1" fontWeight={700}>
                      Order #{String(order._id).slice(-8).toUpperCase()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Placed on{' '}
                      {new Date(
                        order.createdAt || order.orderDate || Date.now()
                      ).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
                    <StatusBadge status={order.status} />
                    <StatusBadge status={order.paymentStatus} />
                    <Chip
                      label={order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay'}
                      size="small"
                      variant="outlined"
                    />
                  </Box>
                </Box>

                <Divider sx={{ my: 1.5 }} />

                <Stack spacing={1.25} sx={{ my: 1.5 }}>
                  {(order.items || []).map((item, idx) => {
                    const productName =
                      typeof item.product === 'string'
                        ? 'Product'
                        : item.product?.name || 'Product';
                    return (
                      <Box
                        key={item._id || idx}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 2
                        }}
                      >
                        <Typography variant="body2">
                          {productName} × {item.quantity}
                        </Typography>
                        <Typography variant="body2" fontWeight={600} sx={{ whiteSpace: 'nowrap' }}>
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

export default Orders;
