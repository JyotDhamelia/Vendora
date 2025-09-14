import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import { Snackbar, Alert } from '@mui/material';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Setup axios instance with default config
const api = axios.create({
    baseURL: API_URL,
    timeout: 5000 // 5 second timeout
});

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(false);
    const { user } = useAuth();
    const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });

    const showNotification = useCallback((message, severity = 'success') => {
        setNotification({ open: true, message, severity });
    }, []);

    const handleCloseNotification = useCallback(() => {
        setNotification(prev => ({ ...prev, open: false }));
    }, []);

    const fetchCart = useCallback(async () => {
        if (!user) {
            setCart(null);
            return;
        }

        try {
            setLoading(true);
            const response = await api.get('/api/cart', {
                headers: { 'x-auth-token': user?.token }
            });
            setCart(response.data);
        } catch (error) {
            console.error('Error fetching cart:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    // Fetch cart when user changes
    useEffect(() => {
        fetchCart();
    }, [user, fetchCart]);

    const addToCart = useCallback(async (productId, quantity = 1) => {
        try {
            const response = await api.post(
                '/api/cart/add',
                { productId, quantity },
                { headers: { 'x-auth-token': user?.token } }
            );
            setCart(response.data);
            showNotification('Item added to cart successfully');
            return { success: true };
        } catch (error) {
            console.error('Error adding to cart:', error);
            showNotification(error.response?.data?.message || 'Error adding to cart', 'error');
            return {
                success: false,
                error: error.response?.data?.message || 'Error adding to cart'
            };
        }
    }, [user, showNotification]);

    const updateQuantity = useCallback(async (productId, quantity) => {
        try {
            const response = await api.put(
                `/api/cart/update/${productId}`,
                { quantity },
                { headers: { 'x-auth-token': user?.token } }
            );
            setCart(response.data);
            return { success: true };
        } catch (error) {
            console.error('Error updating quantity:', error);
            showNotification(error.response?.data?.message || 'Error updating quantity', 'error');
            return {
                success: false,
                error: error.response?.data?.message || 'Error updating quantity'
            };
        }
    }, [user, showNotification]);

    const removeItem = useCallback(async (productId) => {
        try {
            const response = await api.delete(
                `/api/cart/remove/${productId}`,
                { headers: { 'x-auth-token': user?.token } }
            );
            setCart(response.data);
            showNotification('Item removed from cart');
            return { success: true };
        } catch (error) {
            console.error('Error removing item:', error);
            showNotification(error.response?.data?.message || 'Error removing item', 'error');
            return {
                success: false,
                error: error.response?.data?.message || 'Error removing item'
            };
        }
    }, [user, showNotification]);

    const emptyCart = useCallback(async () => {
        try {
            const response = await api.delete(
                '/api/cart/empty',
                { headers: { 'x-auth-token': user?.token } }
            );
            setCart(response.data);
            showNotification('Cart emptied successfully');
            return { success: true };
        } catch (error) {
            console.error('Error emptying cart:', error);
            showNotification(error.response?.data?.message || 'Error emptying cart', 'error');
            return {
                success: false,
                error: error.response?.data?.message || 'Error emptying cart'
            };
        }
    }, [user, showNotification]);

    // Memoize context value to prevent unnecessary re-renders
    const contextValue = useMemo(() => ({
        cart,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        emptyCart
    }), [cart, loading, fetchCart, addToCart, updateQuantity, removeItem, emptyCart]);

    return (
        <CartContext.Provider value={contextValue}>
            {children}
            <Snackbar
                open={notification.open}
                autoHideDuration={3000}
                onClose={handleCloseNotification}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert onClose={handleCloseNotification} severity={notification.severity}>
                    {notification.message}
                </Alert>
            </Snackbar>
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}; 