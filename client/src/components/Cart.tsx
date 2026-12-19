import React, { useState } from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Typography,
  Box,
  Button,
  Divider,
  Badge,
  CircularProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
  ShoppingCart as CartIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { emptyCart, removeItem, updateQuantity } from '../store/slices/cartSlice';
import formatCurrency from '../utils/formatCurrency';

const Cart: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { cart, loading } = useAppSelector((state) => state.cart);
  const navigate = useNavigate();

  const handleUpdateQuantity = async (productId: string, newQuantity: number) => {
    const result = await dispatch(updateQuantity({ productId, quantity: newQuantity }));
    if (updateQuantity.rejected.match(result)) {
      setError(result.payload || 'Error updating quantity');
    }
  };

  const handleRemoveItem = async (productId: string) => {
    const result = await dispatch(removeItem(productId));
    if (removeItem.rejected.match(result)) {
      setError(result.payload || 'Error removing item');
    }
  };

  const handleEmptyCart = async () => {
    const result = await dispatch(emptyCart());
    if (emptyCart.rejected.match(result)) {
      setError(result.payload || 'Error emptying cart');
    }
  };

  const handleCheckout = () => {
    setOpen(false);
    navigate('/checkout');
  };

  const toggleDrawer = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      setError('');
    }
  };

  const totalItems = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <>
      <IconButton
        color="inherit"
        onClick={() => toggleDrawer(true)}
        disabled={!user}
        sx={{
          '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 0.1)'
          }
        }}
      >
        <Badge badgeContent={totalItems} color="secondary" showZero={false}>
          <CartIcon />
        </Badge>
      </IconButton>

      <Drawer
        anchor="right"
        open={open}
        onClose={() => toggleDrawer(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 400 }, maxWidth: '100%' } }}
      >
        <Box sx={{ width: '100%', p: { xs: 2, sm: 2.5 } }}>
          <Box
            sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}
          >
            <Typography variant="h6">Shopping Cart</Typography>
            <IconButton onClick={() => toggleDrawer(false)}>
              <CloseIcon />
            </IconButton>
          </Box>

          <Divider />

          {error && (
            <Typography color="error" sx={{ my: 1 }}>
              {error}
            </Typography>
          )}

          {loading && (!cart || !cart.items || cart.items.length === 0) ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
              <CircularProgress />
            </Box>
          ) : !cart || !cart.items || cart.items.length === 0 ? (
            <Box sx={{ textAlign: 'center', my: 4 }}>
              <Typography color="text.secondary">Your cart is empty</Typography>
            </Box>
          ) : (
            <Box sx={{ opacity: loading ? 0.65 : 1, transition: 'opacity 0.15s ease' }}>
              <List>
                {cart.items.map((item) => {
                  const productId =
                    typeof item.product === 'string' ? item.product : item.product?._id;
                  return (
                    <ListItem
                      key={productId}
                      secondaryAction={
                        <IconButton
                          edge="end"
                          disabled={loading}
                          onClick={() => handleRemoveItem(productId)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      }
                    >
                      <ListItemText
                        primary={item.name}
                        secondary={
                          <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                            <IconButton
                              size="small"
                              disabled={loading}
                              onClick={() => handleUpdateQuantity(productId, item.quantity - 1)}
                            >
                              <RemoveIcon />
                            </IconButton>
                            <Typography sx={{ mx: 1 }}>{item.quantity}</Typography>
                            <IconButton
                              size="small"
                              disabled={loading}
                              onClick={() => handleUpdateQuantity(productId, item.quantity + 1)}
                            >
                              <AddIcon />
                            </IconButton>
                            <Typography sx={{ ml: 2 }}>{formatCurrency(item.subtotal)}</Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  );
                })}
              </List>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ mb: 2 }}>
                <Typography variant="h6" align="right">
                  Total: {formatCurrency(cart.total)}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  color="error"
                  fullWidth
                  disabled={loading}
                  onClick={handleEmptyCart}
                >
                  Empty Cart
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  disabled={loading}
                  onClick={handleCheckout}
                >
                  Checkout
                </Button>
              </Box>
            </Box>
          )}
        </Box>
      </Drawer>
    </>
  );
};

export default Cart;
