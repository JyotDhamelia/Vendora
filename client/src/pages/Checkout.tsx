import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Container,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import { Order } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchCart } from '../store/slices/cartSlice';
import formatCurrency from '../utils/formatCurrency';

const loadRazorpayScript = (): Promise<boolean> => {
  if (window.Razorpay) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const Checkout: React.FC = () => {
  const dispatch = useAppDispatch();
  const cart = useAppSelector((state) => state.cart.cart);
  const user = useAppSelector((state) => state.auth.user);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    address: '',
    city: '',
    state: '',
    zip: '',
    paymentMethod: 'razorpay'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart || !cart.items.length) return;

    setLoading(true);
    setError('');

    try {
      const shippingAddress = `${formData.address}, ${formData.city}, ${formData.state} ${formData.zip}`;
      const orderItems = cart.items.map((item) => ({
        product: typeof item.product === 'string' ? item.product : item.product._id,
        quantity: item.quantity,
        price: item.price
      }));

      const { data: createdOrder } = await axiosClient.post<Order>('/api/orders', {
        items: orderItems,
        shippingAddress,
        paymentMethod: formData.paymentMethod,
        totalAmount: cart.total
      });

      if (formData.paymentMethod === 'cod') {
        await dispatch(fetchCart());
        navigate('/orders');
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        setError('Unable to load Razorpay checkout. Please check your connection and try again.');
        setLoading(false);
        return;
      }

      const { data: razorpayData } = await axiosClient.post<{
        orderId: string;
        amount: number;
        currency: string;
        keyId?: string;
      }>('/api/payment/create-order', {
        amount: cart.total,
        currency: 'INR',
        orderId: createdOrder._id
      });

      const options: Record<string, unknown> = {
        key: razorpayData.keyId || process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: razorpayData.amount,
        currency: razorpayData.currency,
        name: 'Vendora',
        description: `Order #${createdOrder._id}`,
        order_id: razorpayData.orderId,
        prefill: {
          name: formData.name,
          email: formData.email
        },
        handler: async (response: Record<string, unknown>) => {
          try {
            await axiosClient.post('/api/payment/verify', {
              ...response,
              orderId: createdOrder._id
            });
            await dispatch(fetchCart());
            navigate('/orders');
          } catch (verifyErr: unknown) {
            const msg =
              (verifyErr as { response?: { data?: { error?: string } } })?.response?.data?.error ||
              'Payment verification failed.';
            setError(msg);
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          }
        },
        theme: {
          color: '#4F46E5'
        }
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on('payment.failed', (response) => {
        setError(response.error?.description || 'Payment failed. Please try again.');
        setLoading(false);
      });
      razorpayInstance.open();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Failed to process order. Please try again.';
      setError(msg);
      setLoading(false);
    }
  };

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <Container maxWidth="sm" sx={{ py: { xs: 6, md: 10 }, textAlign: 'center' }}>
        <Paper
          elevation={0}
          sx={{ p: { xs: 3, sm: 5 }, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}
        >
          <ShoppingBagOutlinedIcon sx={{ fontSize: 56, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h5" fontWeight={700} gutterBottom>
            Your cart is empty
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Add items to your cart before proceeding to checkout.
          </Typography>
          <Button variant="contained" size="large" onClick={() => navigate('/products')}>
            Browse Products
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Checkout
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Complete your shipping details and choose a payment method.
      </Typography>

      <Grid container spacing={{ xs: 3, md: 4 }} alignItems="flex-start">
        <Grid item xs={12} md={7} lg={8}>
          <Paper
            component="form"
            onSubmit={handleSubmit}
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 4 },
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2.5 }}>
              Shipping Information
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Full Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="email"
                  label="Email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Street Address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="City"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="State"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="PIN / ZIP Code"
                  name="zip"
                  value={formData.zip}
                  onChange={handleChange}
                  required
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3.5 }} />

            <Typography variant="h6" fontWeight={600} sx={{ mb: 1.5 }}>
              Payment Method
            </Typography>
            <FormControl component="fieldset" fullWidth>
              <RadioGroup
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
              >
                <Paper
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    mb: 1.5,
                    borderRadius: 2,
                    borderColor: formData.paymentMethod === 'razorpay' ? 'primary.main' : 'divider'
                  }}
                >
                  <FormControlLabel
                    value="razorpay"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                          Razorpay
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          UPI, Credit/Debit Cards, NetBanking & Wallets
                        </Typography>
                      </Box>
                    }
                  />
                </Paper>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    borderColor: formData.paymentMethod === 'cod' ? 'primary.main' : 'divider'
                  }}
                >
                  <FormControlLabel
                    value="cod"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                          Cash on Delivery
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Pay with cash or UPI when your order arrives
                        </Typography>
                      </Box>
                    }
                  />
                </Paper>
              </RadioGroup>
            </FormControl>

            {error && (
              <Alert severity="error" sx={{ mt: 2.5 }}>
                {error}
              </Alert>
            )}

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={loading}
              startIcon={<LockOutlinedIcon />}
              sx={{ mt: 3, py: 1.4, fontWeight: 600 }}
            >
              {loading
                ? 'Processing...'
                : formData.paymentMethod === 'razorpay'
                  ? `Pay ${formatCurrency(cart.total)} with Razorpay`
                  : `Place Order (${formatCurrency(cart.total)})`}
            </Button>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5} lg={4}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 3 },
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              position: { md: 'sticky' },
              top: { md: 88 }
            }}
          >
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Order Summary
            </Typography>

            <Stack spacing={1.5} sx={{ mb: 2.5 }}>
              {cart.items.map((item) => {
                const key =
                  item._id || (typeof item.product === 'string' ? item.product : item.product._id);
                return (
                  <Box key={key} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      {item.name} × {item.quantity}
                    </Typography>
                    <Typography variant="body2" fontWeight={600} sx={{ whiteSpace: 'nowrap' }}>
                      {formatCurrency(item.price * item.quantity)}
                    </Typography>
                  </Box>
                );
              })}
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle1" fontWeight={700}>
                Total
              </Typography>
              <Typography variant="h6" fontWeight={700} color="primary.main">
                {formatCurrency(cart.total)}
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Checkout;
