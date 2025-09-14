import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    CardMedia,
    CardActionArea,
    Box,
    CircularProgress,
    Alert
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const Categories = () => {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`${API_URL}/api/categories`);
                setCategories(response.data);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching categories:', err);
                setError(err.response?.data?.message || 'Failed to load categories');
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    const handleCategoryClick = (categoryId) => {
        navigate(`/products?category=${categoryId}`);
    };

    if (loading) {
        return (
            <Container sx={{ py: 3, textAlign: 'center' }}>
                <CircularProgress size={40} />
                <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
                    Loading categories...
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
                    <Typography variant="h6" component="h1" sx={{ fontWeight: 600 }}>
                        Product Categories
                    </Typography>
                </Container>
            </Box>

            <Container maxWidth="lg" sx={{ py: 3 }}>
                {categories.length === 0 ? (
                    <Typography variant="body1" align="center" sx={{ py: 5, color: 'text.secondary' }}>
                        No categories available at the moment.
                    </Typography>
                ) : (
                    <Grid container spacing={2}>
                        {categories.map((category) => (
                            <Grid item xs={12} sm={6} md={4} lg={3} key={category._id}>
                                <Card
                                    elevation={1}
                                    sx={{
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        borderRadius: 1,
                                        transition: 'transform 0.2s',
                                        '&:hover': { transform: 'translateY(-4px)', boxShadow: 2 }
                                    }}
                                >
                                    <CardActionArea
                                        onClick={() => handleCategoryClick(category._id)}
                                        sx={{ height: '100%' }}
                                    >
                                        <CardMedia
                                            component="img"
                                            height={160}
                                            image={category.image}
                                            alt={category.name}
                                            sx={{ objectFit: 'cover' }}
                                        />
                                        <CardContent sx={{ py: 1.5, px: 2 }}>
                                            <Typography variant="subtitle1" component="div" sx={{ fontWeight: 600 }}>
                                                {category.name}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{
                                                fontSize: '0.8rem',
                                                height: 40,
                                                overflow: 'hidden',
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                            }}>
                                                {category.description}
                                            </Typography>
                                        </CardContent>
                                    </CardActionArea>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                )}
            </Container>
        </Box>
    );
};

export default Categories; 