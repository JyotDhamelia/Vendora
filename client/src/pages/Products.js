import React, { useState, useEffect } from 'react';
import {
    Container,
    Grid,
    Typography,
    Box,
    CircularProgress,
    Alert,
    Breadcrumbs,
    Link,
    Chip
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const Products = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [category, setCategory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Get category ID from URL query parameters
    const searchParams = new URLSearchParams(location.search);
    const categoryId = searchParams.get('category');

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                // If categoryId is provided, fetch products for that category
                const endpoint = categoryId
                    ? `${API_URL}/api/products?category=${categoryId}`
                    : `${API_URL}/api/products`;

                console.log(`Fetching products from: ${endpoint}`);
                const response = await axios.get(endpoint);
                console.log(`Received ${response.data.length} products from API`);

                // If we have a categoryId, fetch the category details
                if (categoryId) {
                    try {
                        const categoryResponse = await axios.get(`${API_URL}/api/categories/${categoryId}`);
                        setCategory(categoryResponse.data);
                        console.log(`Category details:`, categoryResponse.data);

                        // Double-check filtering (just in case server filtering didn't work)
                        if (response.data.length > 0 && categoryResponse.data) {
                            // Filter client-side by category name (case insensitive)
                            const categoryName = categoryResponse.data.name.toLowerCase();
                            const filteredProducts = response.data.filter(
                                product => product.category && product.category.toLowerCase() === categoryName
                            );
                            console.log(`Client-side filtered products: ${filteredProducts.length}`);
                            setProducts(filteredProducts);
                        } else {
                            setProducts(response.data);
                        }
                    } catch (categoryErr) {
                        console.error('Error fetching category details:', categoryErr);
                        setProducts(response.data);
                    }
                } else {
                    setCategory(null);
                    setProducts(response.data);
                }
            } catch (err) {
                console.error('Error fetching products:', err);
                setError('Failed to load products. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [categoryId]);

    const handleClearCategory = () => {
        navigate('/products');
    };

    if (loading) {
        return (
            <Container sx={{ py: 3, textAlign: 'center' }}>
                <CircularProgress size={40} />
                <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
                    Loading products...
                </Typography>
            </Container>
        );
    }

    if (error) {
        return (
            <Container maxWidth="lg" sx={{ py: 3 }}>
                <Alert severity="error">{error}</Alert>
            </Container>
        );
    }

    // For demonstration purposes, only show sample data if no category is selected and no products are returned from API
    const displayProducts = products.length > 0 ? products :
        // Only show sample products if there's no category filter
        !category ? [
            {
                _id: 1,
                name: 'Premium Leather Watch',
                price: 299.99,
                description: 'Elegant timepiece with genuine leather strap. Features a Swiss movement and water-resistant design for daily wear.',
                image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&q=80',
                category: 'Watches',
                stock: 15,
                rating: 4.7,
                totalReviews: 24
            },
            {
                _id: 2,
                name: 'Wireless Noise-Canceling Headphones',
                price: 199.99,
                description: 'Premium sound quality with active noise cancellation. Enjoy up to 30 hours of battery life and comfortable over-ear design.',
                image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80',
                category: 'Electronics',
                stock: 25,
                rating: 4.3,
                totalReviews: 42
            },
            {
                _id: 3,
                name: 'Modern Table Lamp',
                price: 89.99,
                description: 'Minimalist design with ambient lighting perfect for any room. Features touch controls and multiple brightness settings.',
                image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80',
                category: 'Home & Living',
                stock: 20,
                rating: 4.5,
                totalReviews: 18
            }
        ] : [];

    return (
        <Box sx={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
            <Box sx={{ py: 2, backgroundColor: 'white', borderBottom: '1px solid #eaeaea' }}>
                <Container maxWidth="lg">
                    <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 1 }}>
                        <Link
                            color="inherit"
                            onClick={() => navigate('/')}
                            sx={{ cursor: 'pointer', textDecoration: 'none' }}
                        >
                            Home
                        </Link>
                        <Link
                            color="inherit"
                            onClick={() => navigate('/categories')}
                            sx={{ cursor: 'pointer', textDecoration: 'none' }}
                        >
                            Categories
                        </Link>
                        {category && (
                            <Typography color="text.primary">{category.name}</Typography>
                        )}
                    </Breadcrumbs>

                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Typography variant="h6" component="h1" sx={{ fontWeight: 600 }}>
                            {category ? `${category.name} Products` : 'All Products'}
                        </Typography>

                        {category && (
                            <Chip
                                label={`Clear filter: ${category.name}`}
                                onClick={handleClearCategory}
                                onDelete={handleClearCategory}
                                sx={{ ml: 2 }}
                            />
                        )}
                    </Box>
                </Container>
            </Box>

            <Container maxWidth="lg" sx={{ py: 3 }}>
                {displayProducts.length === 0 ? (
                    <Alert severity="info" sx={{ my: 2 }}>
                        {category
                            ? `No products found in category "${category.name}". Please check back later or browse other categories.`
                            : 'No products found. Please check back later.'}
                    </Alert>
                ) : (
                    <Grid container spacing={2}>
                        {displayProducts.map((product) => (
                            <Grid item key={product._id} xs={12} sm={6} md={4} lg={3}>
                                <ProductCard product={product} />
                            </Grid>
                        ))}
                    </Grid>
                )}
            </Container>
        </Box>
    );
};

export default Products; 