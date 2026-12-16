import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  Grid,
  Box,
  Typography,
  Button,
  IconButton,
  Rating,
  TextField,
  CircularProgress,
  Chip,
  Divider
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { Product } from '@vendora/shared';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addToCart } from '../store/slices/cartSlice';
import formatCurrency from '../utils/formatCurrency';
import { getMediaUrl } from '../utils/mediaUrl';
import useResponsive from '../hooks/useResponsive';

interface ProductQuickViewProps {
  open: boolean;
  onClose: () => void;
  product: Product | null;
}

const ProductQuickView: React.FC<ProductQuickViewProps> = ({ open, onClose, product }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { isMobile } = useResponsive();

  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  if (!product) return null;

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    if (value > 0 && value <= (product.stock || 1)) {
      setQuantity(value);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setLoading(true);
      await dispatch(addToCart({ productId: product._id, quantity }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      fullScreen={isMobile}
      PaperProps={{
        sx: {
          borderRadius: isMobile ? 0 : 3,
          maxHeight: isMobile ? '100vh' : '90vh',
          overflow: 'hidden'
        }
      }}
    >
      <Box sx={{ position: 'absolute', right: 12, top: 12, zIndex: 2 }}>
        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            bgcolor: 'rgba(255,255,255,0.85)',
            '&:hover': { bgcolor: 'rgba(255,255,255,1)' }
          }}
        >
          <CloseIcon />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 0, overflowY: 'auto' }}>
        <Grid container>
          <Grid item xs={12} md={6} sx={{ position: 'relative', bgcolor: '#F8FAFC' }}>
            <Box
              component="img"
              src={getMediaUrl(product.image)}
              alt={product.name}
              sx={{
                width: '100%',
                height: { xs: 260, sm: 320, md: 440 },
                objectFit: 'cover',
                display: 'block'
              }}
            />
            <Chip
              label={product.category}
              size="small"
              sx={{
                position: 'absolute',
                top: 16,
                left: 16,
                bgcolor: 'white',
                color: 'primary.main',
                fontWeight: 600
              }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Box
              sx={{
                p: { xs: 2.5, sm: 3.5 },
                height: '100%',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <Typography variant="h5" component="h2" fontWeight={700} gutterBottom sx={{ pr: 4 }}>
                {product.name}
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                <Rating value={product.rating || 0} precision={0.5} readOnly size="small" />
                <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                  ({product.totalReviews || 0} reviews)
                </Typography>
              </Box>

              <Typography variant="h6" color="primary" sx={{ mb: 2, fontWeight: 700 }}>
                {formatCurrency(product.price)}
              </Typography>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.6 }}>
                {product.description}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Typography variant="body2" sx={{ mr: 2 }}>
                  Quantity:
                </Typography>
                <TextField
                  type="number"
                  size="small"
                  value={quantity}
                  onChange={handleQuantityChange}
                  inputProps={{ min: 1, max: product.stock || 1 }}
                  sx={{ width: '80px' }}
                />
                <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                  {product.stock} available
                </Typography>
              </Box>

              <Box
                sx={{
                  mt: 'auto',
                  display: 'flex',
                  gap: 1.5,
                  flexDirection: { xs: 'column', sm: 'row' }
                }}
              >
                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  onClick={handleAddToCart}
                  disabled={loading || product.stock <= 0}
                >
                  {loading ? <CircularProgress size={22} color="inherit" /> : 'Add to Cart'}
                </Button>
                <Button
                  variant="outlined"
                  fullWidth
                  size="large"
                  onClick={() => {
                    onClose();
                    navigate(`/product/${product._id}`);
                  }}
                >
                  View Details
                </Button>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  );
};

export default ProductQuickView;
