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
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import formatCurrency from '../utils/formatCurrency';
import { API_URL } from '../api/axiosClient';
import useResponsive from '../hooks/useResponsive';

const ProductQuickView = ({ open, onClose, product }) => {
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { user } = useAuth();
    const { isMobile } = useResponsive();

    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(false);

    if (!product) return null;

    // Format image URL correctly
    const getImageUrl = (imagePath) => {
        if (!imagePath) return '';
        // If image path already has http or https, return as is
        if (imagePath.startsWith('http')) return imagePath;
        // If image path starts with /, assume it's a relative path to our API
        return `${API_URL}${imagePath}`;
    };

    const handleQuantityChange = (e) => {
        const value = parseInt(e.target.value);
        if (value > 0 && value <= (product?.stock || 1)) {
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
            await addToCart(product._id, quantity);
            // Optional: Show success message or close dialog after adding to cart
        } catch (error) {
            console.error('Error adding to cart:', error);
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
                <IconButton onClick={onClose} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.85)', '&:hover': { bgcolor: 'rgba(255,255,255,1)' } }}>
                    <CloseIcon />
                </IconButton>
            </Box>

            <DialogContent sx={{ p: 0, overflowY: 'auto' }}>
                <Grid container>
                    {/* Product Image - Left Side */}
                    <Grid item xs={12} md={6} sx={{ position: 'relative', bgcolor: '#F8FAFC' }}>
                        <Box
                            component="img"
                            src={getImageUrl(product.image)}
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

                    {/* Product Details - Right Side */}
                    <Grid item xs={12} md={6}>
                        <Box sx={{ p: { xs: 2.5, sm: 3.5 }, height: '100%', display: 'flex', flexDirection: 'column' }}>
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

                            <Box sx={{ mt: 'auto', display: 'flex', gap: 1.5, flexDirection: { xs: 'column', sm: 'row' } }}>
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