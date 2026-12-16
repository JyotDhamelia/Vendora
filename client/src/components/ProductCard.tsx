import React, { useState, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Box,
  Chip,
  CircularProgress,
  Skeleton
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Product } from '@vendora/shared';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addToCart } from '../store/slices/cartSlice';
import ProductQuickView from './ProductQuickView';
import formatCurrency from '../utils/formatCurrency';
import { getMediaUrl } from '../utils/mediaUrl';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [loading, setLoading] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const handleImageLoad = useCallback(() => {
    setImageLoaded(true);
  }, []);

  const handleCardClick = useCallback(() => {
    setQuickViewOpen(true);
  }, []);

  const handleCloseQuickView = useCallback(() => {
    setQuickViewOpen(false);
  }, []);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setLoading(true);
      await dispatch(addToCart({ productId: product._id, quantity: 1 }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Card
        onClick={handleCardClick}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-8px)',
            boxShadow: '0 8px 20px rgba(0,0,0,0.1)'
          },
          borderRadius: 2,
          overflow: 'hidden'
        }}
      >
        <Box sx={{ position: 'relative', pt: '100%' }}>
          {!imageLoaded && (
            <Skeleton
              variant="rectangular"
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%'
              }}
              animation="wave"
            />
          )}
          <CardMedia
            component="img"
            image={getMediaUrl(product.image)}
            alt={product.name}
            onLoad={handleImageLoad}
            onError={handleImageLoad}
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.3s ease',
              '&:hover': {
                transform: 'scale(1.05)'
              },
              display: imageLoaded ? 'block' : 'none'
            }}
          />
          <Chip
            label={product.category}
            size="small"
            sx={{
              position: 'absolute',
              top: 12,
              right: 12,
              backgroundColor: 'rgba(255,255,255,0.9)',
              fontWeight: 500,
              zIndex: 1
            }}
          />
        </Box>
        <CardContent
          sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: { xs: 1.5, sm: 2 } }}
        >
          <Typography
            gutterBottom
            variant="h6"
            component="h3"
            sx={{
              fontWeight: 600,
              fontSize: { xs: '0.95rem', sm: '1.05rem' },
              lineHeight: 1.35,
              mb: 0.75,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}
          >
            {product.name}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mb: 1.5,
              fontSize: { xs: '0.78rem', sm: '0.85rem' },
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}
          >
            {product.description}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'stretch', sm: 'center' },
              gap: 1,
              mt: 'auto'
            }}
          >
            <Typography
              variant="subtitle1"
              color="primary"
              sx={{
                fontWeight: 700,
                fontSize: { xs: '0.95rem', sm: '1.05rem' },
                whiteSpace: 'nowrap'
              }}
            >
              {formatCurrency(product.price)}
            </Typography>
            <Button
              variant="contained"
              size="small"
              onClick={handleAddToCart}
              disabled={loading}
              sx={{
                textTransform: 'none',
                borderRadius: 2,
                px: { xs: 1.25, sm: 2 },
                width: { xs: '100%', sm: 'auto' },
                minWidth: { sm: 100 },
                whiteSpace: 'nowrap'
              }}
            >
              {loading ? <CircularProgress size={20} color="inherit" /> : 'Add to Cart'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      <ProductQuickView open={quickViewOpen} onClose={handleCloseQuickView} product={product} />
    </>
  );
};

export default React.memo(ProductCard);
