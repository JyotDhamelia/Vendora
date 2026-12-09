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
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import formatCurrency from '../utils/formatCurrency';

const Cart = () => {
    const [open, setOpen] = useState(false);
    const [error, setError] = useState('');
    const { user } = useAuth();
    const { cart, loading, updateQuantity, removeItem, emptyCart } = useCart();
    const navigate = useNavigate();

    const handleUpdateQuantity = async (productId, newQuantity) => {
        const result = await updateQuantity(productId, newQuantity);
        if (!result.success) {
            setError(result.error);
        }
    };

    const handleRemoveItem = async (productId) => {
        const result = await removeItem(productId);
        if (!result.success) {
            setError(result.error);
        }
    };

    const handleEmptyCart = async () => {
        const result = await emptyCart();
        if (!result.success) {
            setError(result.error);
        }
    };

    const handleCheckout = () => {
        setOpen(false);
        navigate('/checkout');
    };

    const toggleDrawer = (newOpen) => {
        setOpen(newOpen);
        if (!newOpen) {
            setError('');
        }
    };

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
                <Badge
                    badgeContent={cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0}
                    color="secondary"
                    showZero={false}
                >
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
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6">Shopping Cart</Typography>
                        <IconButton onClick={() => toggleDrawer(false)}>
                            <CloseIcon />
                        </IconButton>
                    </Box>

                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                            <CircularProgress />
                        </Box>
                    ) : error ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                            <Typography color="error">{error}</Typography>
                            <Button
                                variant="contained"
                                onClick={() => setError('')}
                            >
                                Dismiss
                            </Button>
                        </Box>
                    ) : !cart?.items?.length ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                            <Typography>Your cart is empty</Typography>
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={() => {
                                    toggleDrawer(false);
                                    navigate('/');
                                }}
                            >
                                Continue Shopping
                            </Button>
                        </Box>
                    ) : (
                        <>
                            <List>
                                {cart.items.map((item) => (
                                    <React.Fragment key={item.product._id}>
                                        <ListItem>
                                            <Box sx={{ width: '100%' }}>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <ListItemText
                                                        primary={item.product.name}
                                                        secondary={formatCurrency(item.price)}
                                                    />
                                                    <IconButton
                                                        onClick={() => handleRemoveItem(item.product._id)}
                                                        size="small"
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </Box>
                                                <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleUpdateQuantity(item.product._id, item.quantity - 1)}
                                                    >
                                                        <RemoveIcon />
                                                    </IconButton>
                                                    <Typography sx={{ mx: 2 }}>{item.quantity}</Typography>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleUpdateQuantity(item.product._id, item.quantity + 1)}
                                                    >
                                                        <AddIcon />
                                                    </IconButton>
                                                </Box>
                                            </Box>
                                        </ListItem>
                                        <Divider />
                                    </React.Fragment>
                                ))}
                            </List>

                            <Box sx={{ mt: 2 }}>
                                <Typography variant="h6" align="right">
                                    Total: {formatCurrency(cart.total)}
                                </Typography>
                            </Box>

                            <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    fullWidth
                                    onClick={handleCheckout}
                                >
                                    Proceed to Checkout
                                </Button>
                                <Button
                                    variant="outlined"
                                    color="secondary"
                                    fullWidth
                                    onClick={handleEmptyCart}
                                >
                                    Empty Cart
                                </Button>
                            </Box>
                        </>
                    )}
                </Box>
            </Drawer>
        </>
    );
};

export default Cart; 