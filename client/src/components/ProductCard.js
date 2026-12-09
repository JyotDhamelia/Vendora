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
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductQuickView from './ProductQuickView';
import formatCurrency from '../utils/formatCurrency';
import { API_URL } from '../api/axiosClient';

const ProductCard = ({ product }) => {
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [quickViewOpen, setQuickViewOpen] = useState(false);

    // Format image URL correctly
    const getImageUrl = (imagePath) => {
        if (!imagePath) return '';
        // If image path already has http or https, return as is
        if (imagePath.startsWith('http')) return imagePath;
        // If image path starts with /, assume it's a relative path to our API
        return `${API_URL}${imagePath}`;
    };

    const handleAddToCart = useCallback(async (e) => {
        e.stopPropagation();
        if (!user) {
            navigate('/login');
            return;
        }
        setLoading(true);
        try {
            await addToCart(product._id, 1);
        } finally {
            setLoading(false);
        }
    }, [addToCart, navigate, product._id, user]);

    const handleCardClick = useCallback(() => {
        setQuickViewOpen(true);
    }, []);

    const handleCloseQuickView = () => {
        setQuickViewOpen(false);
    };

    const handleImageLoad = () => {
        setImageLoaded(true);
    };

    // Extract formatted price for memoization
    const formattedPrice = formatCurrency(product.price);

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
                        image={getImageUrl(product.image)}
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
                <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: { xs: 1.5, sm: 2 } }}>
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
                            {formattedPrice}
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
                            {loading ? (
                                <CircularProgress size={20} color="inherit" />
                            ) : (
                                'Add to Cart'
                            )}
                        </Button>
                    </Box>
                </CardContent>
            </Card>

            {/* Quick View Popup */}
            <ProductQuickView
                open={quickViewOpen}
                onClose={handleCloseQuickView}
                product={product}
            />
        </>
    );
};

export default React.memo(ProductCard); 