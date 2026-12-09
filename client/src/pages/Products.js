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
import { API_URL } from '../api/axiosClient';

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

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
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

            <Container maxWidth="xl" sx={{ py: 3, px: { xs: 1.5, sm: 3, md: 4 } }}>
                {products.length === 0 ? (
                    <Alert severity="info" sx={{ my: 2 }}>
                        {category
                            ? `No products found in category "${category.name}". Please check back later or browse other categories.`
                            : 'No products found. Please check back later.'}
                    </Alert>
                ) : (
                    <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
                        {products.map((product) => (
                            <Grid item key={product._id} xs={6} sm={4} md={3}>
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