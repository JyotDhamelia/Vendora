import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Container, Typography, Grid, Box, CircularProgress, Button, styled } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import BannerSlider from '../components/BannerSlider';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import { banners } from '../data/banners';
import { API_URL } from '../api/axiosClient';

// Cache object for API responses
const apiCache = {
    products: { data: null, timestamp: null, maxAge: 5 * 60 * 1000 }, // 5 minutes
    latestProducts: { data: null, timestamp: null, maxAge: 2 * 60 * 1000 }, // 2 minutes
    categories: { data: null, timestamp: null, maxAge: 10 * 60 * 1000 }, // 10 minutes
};

const SectionTitle = styled(Typography)(({ theme }) => ({
    fontWeight: 600,
    color: theme.palette.text.primary,
    textAlign: 'center',
    marginBottom: theme.spacing(3),
    fontSize: '1.75rem',
    position: 'relative',
    '&::after': {
        content: '""',
        position: 'absolute',
        bottom: '-8px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '60px',
        height: '2px',
        background: theme.palette.primary.main,
        borderRadius: '2px'
    }
}));

const SectionContainer = styled(Box)(({ theme }) => ({
    marginBottom: theme.spacing(5)
}));

const LoadingContainer = styled(Box)({
    display: 'flex',
    justifyContent: 'center',
    padding: 3
});

const Home = () => {
    const [products, setProducts] = useState([]);
    const [latestProducts, setLatestProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [latestLoading, setLatestLoading] = useState(true);
    const [categoryLoading, setCategoryLoading] = useState(true);
    const [error, setError] = useState(null);
    const [latestError, setLatestError] = useState(null);
    const [categoryError, setCategoryError] = useState(null);

    // Function to check and retrieve cache data
    const getFromCache = useCallback((cacheKey) => {
        const now = new Date().getTime();
        const cache = apiCache[cacheKey];

        if (cache.data && cache.timestamp && now - cache.timestamp < cache.maxAge) {
            return cache.data;
        }
        return null;
    }, []);

    // Function to update cache
    const updateCache = useCallback((cacheKey, data) => {
        apiCache[cacheKey].data = data;
        apiCache[cacheKey].timestamp = new Date().getTime();
    }, []);

    // Fetch categories
    const fetchCategories = useCallback(async () => {
        const cachedData = getFromCache('categories');
        if (cachedData) {
            setCategories(cachedData);
            setCategoryLoading(false);
            return;
        }

        try {
            setCategoryLoading(true);
            const response = await axios.get(`${API_URL}/api/categories`);
            updateCache('categories', response.data);
            setCategories(response.data);
        } catch (err) {
            console.error('Error fetching categories:', err);
            setCategoryError(err.message || 'Failed to load categories');
        } finally {
            setCategoryLoading(false);
        }
    }, [getFromCache, updateCache]);

    // Fetch products
    const fetchProducts = useCallback(async () => {
        const cachedData = getFromCache('products');
        if (cachedData) {
            setProducts(cachedData);
            setLoading(false);
            return;
        }

        try {
            const response = await axios.get(`${API_URL}/api/products`);
            updateCache('products', response.data);
            setProducts(response.data);
        } catch (err) {
            console.error('Error fetching products:', err);
            setError(err.message || 'Failed to load products');
        } finally {
            setLoading(false);
        }
    }, [getFromCache, updateCache]);

    // Fetch latest products
    const fetchLatestProducts = useCallback(async () => {
        const cachedData = getFromCache('latestProducts');
        if (cachedData) {
            setLatestProducts(cachedData);
            setLatestLoading(false);
            return;
        }

        try {
            setLatestLoading(true);
            const response = await axios.get(`${API_URL}/api/products/latest/products?limit=6`);
            updateCache('latestProducts', response.data);
            setLatestProducts(response.data);
        } catch (err) {
            console.error('Error fetching latest products:', err);
            setLatestError(err.message || 'Failed to load latest products');
        } finally {
            setLatestLoading(false);
        }
    }, [getFromCache, updateCache]);

    // Load data on component mount
    useEffect(() => {
        fetchProducts();
        fetchLatestProducts();
        fetchCategories();
    }, [fetchProducts, fetchLatestProducts, fetchCategories]);

    // Memoize featured products
    const featuredProducts = useMemo(() =>
        products.length ? products.slice(0, 8) : [],
        [products]
    );

    // Memoize featured categories
    const featuredCategories = useMemo(() =>
        categories.length ? categories.slice(0, 4) : [],
        [categories]
    );

    // Render product grid
    const renderProductGrid = (productList, isLoading, errorMsg) => {
        if (isLoading) {
            return (
                <LoadingContainer>
                    <CircularProgress size={30} />
                </LoadingContainer>
            );
        }

        if (errorMsg) {
            return (
                <Typography color="error" align="center" variant="body2">
                    {errorMsg}
                </Typography>
            );
        }

        if (!productList.length) {
            return (
                <Typography align="center" color="text.secondary" variant="body2">
                    No products available
                </Typography>
            );
        }

        return (
            <Grid container spacing={2}>
                {productList.map((product) => (
                    <Grid item xs={6} sm={4} md={3} key={product._id}>
                        <ProductCard product={product} />
                    </Grid>
                ))}
            </Grid>
        );
    };

    // Render category grid
    const renderCategoryGrid = () => {
        if (categoryLoading) {
            return (
                <LoadingContainer>
                    <CircularProgress size={30} />
                </LoadingContainer>
            );
        }

        if (categoryError) {
            return (
                <Typography color="error" align="center" variant="body2">
                    {categoryError}
                </Typography>
            );
        }

        if (!featuredCategories.length) {
            return (
                <Typography align="center" color="text.secondary" variant="body2">
                    No categories available
                </Typography>
            );
        }

        return (
            <Grid container spacing={2}>
                {featuredCategories.map((category) => (
                    <Grid item xs={6} sm={4} md={3} key={category._id}>
                        <CategoryCard category={category} />
                    </Grid>
                ))}
            </Grid>
        );
    };

    return (
        <Box sx={{ pb: 5 }}>
            <Box id="deals">
                <BannerSlider banners={banners} />
            </Box>

            <Container maxWidth="xl" sx={{ px: { xs: 1.5, sm: 3, md: 4 } }}>
                {/* Categories Section */}
                <SectionContainer id="categories">
                    <SectionTitle variant="h2">
                        Shop by Category
                    </SectionTitle>
                    {renderCategoryGrid()}
                    {categories.length > 0 && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                            <Button
                                variant="outlined"
                                component={RouterLink}
                                to="/categories"
                                size="small"
                            >
                                View All Categories
                            </Button>
                        </Box>
                    )}
                </SectionContainer>

                {/* Latest Products Section */}
                <SectionContainer id="latest-products">
                    <SectionTitle variant="h2">
                        New Arrivals
                    </SectionTitle>
                    {renderProductGrid(latestProducts, latestLoading, latestError)}
                    {latestProducts.length > 0 && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                            <Button
                                variant="outlined"
                                component={RouterLink}
                                to="/products"
                                size="small"
                            >
                                View All Products
                            </Button>
                        </Box>
                    )}
                </SectionContainer>

                {/* Featured Products Section */}
                <SectionContainer id="featured-products">
                    <SectionTitle variant="h2">
                        Featured Products
                    </SectionTitle>
                    {renderProductGrid(featuredProducts, loading, error)}
                </SectionContainer>
            </Container>
        </Box>
    );
};

export default Home; 