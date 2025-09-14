import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Paper,
    Box,
    TextField,
    Button,
    Grid,
    MenuItem,
    InputAdornment,
    CircularProgress,
    Alert,
    Snackbar,
    IconButton,
    useTheme,
    useMediaQuery,
    Divider
} from '@mui/material';
import {
    PhotoCamera as PhotoCameraIcon,
    CloudUpload as CloudUploadIcon,
    CheckCircle as CheckCircleIcon,
    ArrowBack as ArrowBackIcon,
    Save as SaveIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const API_URL = 'http://localhost:5000';

// Sample categories - in a real app, these would be fetched from the API
const categories = [
    'Electronics',
    'Fashion',
    'Furniture',
    'Books',
    'Beauty',
    'Sports',
    'Toys',
    'Jewelry',
    'Home & Kitchen',
    'Automotive',
    'Garden',
    'Health'
];

const AddProduct = () => {
    const navigate = useNavigate();
    const { user, loading: authLoading } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: '',
        stock: '',
        image: null
    });
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [notification, setNotification] = useState({
        open: false,
        message: '',
        severity: 'success'
    });

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    useEffect(() => {
        // Wait for authentication to load before checking user role
        if (!authLoading) {
            // Redirect if not logged in or not a vendor
            if (!user) {
                navigate('/login');
            } else if (user.role !== 'vendor') {
                navigate('/');
                setNotification({
                    open: true,
                    message: 'Only vendors can add products',
                    severity: 'error'
                });
            }
        }

        // Clean up preview URL when component unmounts
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [user, authLoading, navigate, preview]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });

        // Clear validation error when user types
        if (errors[name]) {
            setErrors({
                ...errors,
                [name]: ''
            });
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Update form data with file
            setFormData({
                ...formData,
                image: file
            });

            // Create preview
            const objectUrl = URL.createObjectURL(file);
            setPreview(objectUrl);

            // Clear image error if exists
            if (errors.image) {
                setErrors({
                    ...errors,
                    image: ''
                });
            }
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) newErrors.name = 'Product name is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (formData.description.trim().length < 10) newErrors.description = 'Description must be at least 10 characters';

        if (!formData.price) {
            newErrors.price = 'Price is required';
        } else if (isNaN(formData.price) || parseFloat(formData.price) <= 0) {
            newErrors.price = 'Price must be a positive number';
        }

        if (!formData.category) newErrors.category = 'Category is required';

        if (!formData.stock) {
            newErrors.stock = 'Stock quantity is required';
        } else if (isNaN(formData.stock) || parseInt(formData.stock) < 0) {
            newErrors.stock = 'Stock must be a non-negative number';
        }

        if (!formData.image) newErrors.image = 'Product image is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const token = localStorage.getItem('token');

            // Create form data for file upload
            const productData = new FormData();
            productData.append('name', formData.name);
            productData.append('description', formData.description);
            productData.append('price', formData.price);
            productData.append('category', formData.category);
            productData.append('stock', formData.stock);
            productData.append('image', formData.image);

            // Send the request
            const response = await axios.post(
                `${API_URL}/api/products`,
                productData,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            setNotification({
                open: true,
                message: 'Product added successfully!',
                severity: 'success'
            });

            // Redirect to my products page after a short delay
            setTimeout(() => {
                navigate('/my-products');
            }, 1500);

        } catch (error) {
            console.error('Error adding product:', error);

            let errorMessage = 'Failed to add product. Please try again.';
            if (error.response && error.response.data && error.response.data.message) {
                errorMessage = error.response.data.message;
            }

            setNotification({
                open: true,
                message: errorMessage,
                severity: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleCloseNotification = () => {
        setNotification({
            ...notification,
            open: false
        });
    };

    const handleBackToProducts = () => {
        navigate('/my-products');
    };

    // Show loading state if auth is still loading
    if (authLoading) {
        return (
            <Container maxWidth="md" sx={{ py: 3, textAlign: 'center' }}>
                <CircularProgress size={40} />
                <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
                    Loading...
                </Typography>
            </Container>
        );
    }

    return (
        <Box sx={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
            <Box sx={{ py: 2, backgroundColor: 'white', borderBottom: '1px solid #eaeaea' }}>
                <Container maxWidth="lg">
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Button
                            onClick={handleBackToProducts}
                            startIcon={<ArrowBackIcon />}
                            sx={{ mr: 2 }}
                            color="inherit"
                            size="small"
                        >
                            Back
                        </Button>

                        <Typography variant="h6" component="h1" sx={{ fontWeight: 600 }}>
                            Add New Product
                        </Typography>
                    </Box>
                </Container>
            </Box>

            <Container maxWidth="lg" sx={{ py: 3 }}>
                <Paper elevation={1} sx={{ p: 3, borderRadius: 1 }}>
                    <Box component="form" onSubmit={handleSubmit} noValidate>
                        <Grid container spacing={3}>
                            {/* Left Column */}
                            <Grid item xs={12} md={8}>
                                <Grid container spacing={2}>
                                    <Grid item xs={12}>
                                        <TextField
                                            name="name"
                                            label="Product Name"
                                            fullWidth
                                            size="small"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            error={!!errors.name}
                                            helperText={errors.name}
                                            required
                                            variant="outlined"
                                            sx={{ mb: 2 }}
                                        />
                                    </Grid>

                                    <Grid item xs={12}>
                                        <TextField
                                            name="description"
                                            label="Product Description"
                                            fullWidth
                                            multiline
                                            rows={4}
                                            size="small"
                                            value={formData.description}
                                            onChange={handleInputChange}
                                            error={!!errors.description}
                                            helperText={errors.description}
                                            required
                                            variant="outlined"
                                            sx={{ mb: 2 }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={4}>
                                        <TextField
                                            name="price"
                                            label="Price"
                                            type="number"
                                            fullWidth
                                            size="small"
                                            value={formData.price}
                                            onChange={handleInputChange}
                                            error={!!errors.price}
                                            helperText={errors.price}
                                            InputProps={{
                                                startAdornment: <InputAdornment position="start">$</InputAdornment>
                                            }}
                                            required
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={4}>
                                        <TextField
                                            name="stock"
                                            label="Stock Quantity"
                                            type="number"
                                            fullWidth
                                            size="small"
                                            value={formData.stock}
                                            onChange={handleInputChange}
                                            error={!!errors.stock}
                                            helperText={errors.stock}
                                            required
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={4}>
                                        <TextField
                                            name="category"
                                            select
                                            label="Category"
                                            fullWidth
                                            size="small"
                                            value={formData.category}
                                            onChange={handleInputChange}
                                            error={!!errors.category}
                                            helperText={errors.category}
                                            required
                                        >
                                            {categories.map((option) => (
                                                <MenuItem key={option} value={option}>
                                                    {option}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Grid>
                                </Grid>
                            </Grid>

                            {/* Right Column - Image Upload */}
                            <Grid item xs={12} md={4}>
                                <Box
                                    sx={{
                                        border: theme => `1px dashed ${errors.image ? theme.palette.error.main : theme.palette.divider}`,
                                        borderRadius: 1,
                                        p: 2,
                                        height: '100%',
                                        minHeight: 200,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        position: 'relative',
                                        backgroundColor: '#fafafa'
                                    }}
                                >
                                    {!preview ? (
                                        <>
                                            <input
                                                accept="image/*"
                                                style={{ display: 'none' }}
                                                id="product-image-upload"
                                                type="file"
                                                onChange={handleImageChange}
                                            />
                                            <label htmlFor="product-image-upload">
                                                <Box sx={{ textAlign: 'center' }}>
                                                    <CloudUploadIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1, opacity: 0.7 }} />
                                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                        Upload Product Image
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                                                        JPG, JPEG or PNG format
                                                    </Typography>
                                                    <Button
                                                        variant="outlined"
                                                        component="span"
                                                        startIcon={<PhotoCameraIcon />}
                                                        size="small"
                                                    >
                                                        Choose File
                                                    </Button>
                                                </Box>
                                            </label>
                                        </>
                                    ) : (
                                        <Box sx={{ position: 'relative', width: '100%', textAlign: 'center' }}>
                                            <Box
                                                component="img"
                                                src={preview}
                                                alt="Product preview"
                                                sx={{
                                                    maxWidth: '100%',
                                                    height: 140,
                                                    objectFit: 'contain',
                                                    mb: 1,
                                                    borderRadius: 1
                                                }}
                                            />
                                            <input
                                                accept="image/*"
                                                style={{ display: 'none' }}
                                                id="product-image-change"
                                                type="file"
                                                onChange={handleImageChange}
                                            />
                                            <label htmlFor="product-image-change">
                                                <Button
                                                    variant="outlined"
                                                    component="span"
                                                    startIcon={<PhotoCameraIcon />}
                                                    size="small"
                                                >
                                                    Change Image
                                                </Button>
                                            </label>
                                        </Box>
                                    )}
                                    {errors.image && (
                                        <Typography color="error" variant="caption" sx={{ mt: 1 }}>
                                            {errors.image}
                                        </Typography>
                                    )}
                                </Box>
                            </Grid>
                        </Grid>

                        <Divider sx={{ my: 3 }} />

                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                            <Button
                                variant="outlined"
                                onClick={handleBackToProducts}
                                disabled={loading}
                                size="small"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="contained"
                                disabled={loading}
                                startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                                size="small"
                            >
                                {loading ? 'Saving...' : 'Save Product'}
                            </Button>
                        </Box>
                    </Box>
                </Paper>
            </Container>

            <Snackbar
                open={notification.open}
                autoHideDuration={5000}
                onClose={handleCloseNotification}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert
                    onClose={handleCloseNotification}
                    severity={notification.severity}
                    variant="filled"
                >
                    {notification.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default AddProduct; 