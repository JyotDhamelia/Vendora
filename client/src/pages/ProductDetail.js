import React, { useState, useEffect } from 'react';
import {
    Container,
    Grid,
    Box,
    Typography,
    Button,
    Divider,
    Card,
    CardMedia,
    Chip,
    Rating,
    Paper,
    List,
    ListItem,
    ListItemText,
    ListItemAvatar,
    Avatar,
    Tab,
    Tabs,
    CircularProgress,
    Alert,
    TextField
} from '@mui/material';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import formatCurrency from '../utils/formatCurrency';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// TabPanel component for tab content
const TabPanel = (props) => {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`product-tabpanel-${index}`}
            aria-labelledby={`product-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{ p: 3 }}>
                    {children}
                </Box>
            )}
        </div>
    );
};

// Format image URL correctly
const getImageUrl = (imagePath) => {
    if (!imagePath) return '';
    // If image path already has http or https, return as is
    if (imagePath.startsWith('http')) return imagePath;
    // If image path starts with /, assume it's a relative path to our API
    return `${API_URL}${imagePath}`;
};

const ProductDetail = () => {
    const { productId } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { user } = useAuth();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [addingToCart, setAddingToCart] = useState(false);
    const [tabValue, setTabValue] = useState(0);
    const [reviewText, setReviewText] = useState('');
    const [reviewRating, setReviewRating] = useState(0);
    const [reviews, setReviews] = useState([]);
    const [submittingReview, setSubmittingReview] = useState(false);

    useEffect(() => {
        const fetchProductDetails = async () => {
            try {
                setLoading(true);
                // Fetch product details
                const response = await axios.get(`${API_URL}/api/products/${productId}`);
                setProduct(response.data);

                // Fetch product reviews
                const reviewsResponse = await axios.get(`${API_URL}/api/products/${productId}/reviews`);
                setReviews(reviewsResponse.data.reviews || []);
            } catch (err) {
                console.error('Error fetching product details:', err);
                setError('Failed to load product details. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        if (productId) {
            fetchProductDetails();
        }
    }, [productId]);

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
            setAddingToCart(true);
            await addToCart(productId, quantity);
        } catch (error) {
            console.error('Error adding to cart:', error);
        } finally {
            setAddingToCart(false);
        }
    };

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const handleReviewSubmit = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

        if (reviewRating === 0) {
            return; // Don't submit if no rating
        }

        try {
            setSubmittingReview(true);
            const response = await axios.post(
                `${API_URL}/api/products/${productId}/reviews`,
                {
                    rating: reviewRating,
                    comment: reviewText
                },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            // Update reviews list
            setReviews([...reviews, response.data.review]);

            // Reset form
            setReviewText('');
            setReviewRating(0);
        } catch (error) {
            console.error('Error submitting review:', error);
        } finally {
            setSubmittingReview(false);
        }
    };

    if (loading) {
        return (
            <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
                <CircularProgress />
                <Typography variant="body1" sx={{ mt: 2 }}>
                    Loading product details...
                </Typography>
            </Container>
        );
    }

    if (error || !product) {
        return (
            <Container maxWidth="lg" sx={{ py: 8 }}>
                <Alert severity="error">
                    {error || 'Product not found'}
                </Alert>
                <Button
                    component={Link}
                    to="/products"
                    variant="contained"
                    sx={{ mt: 3 }}
                >
                    Back to Products
                </Button>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Grid container spacing={4}>
                {/* Product Image */}
                <Grid item xs={12} md={6}>
                    <Card sx={{ borderRadius: 2, overflow: 'hidden', boxShadow: 3 }}>
                        <CardMedia
                            component="img"
                            height="500"
                            image={getImageUrl(product.image)}
                            alt={product.name}
                            sx={{ objectFit: 'cover' }}
                        />
                    </Card>
                </Grid>

                {/* Product Info */}
                <Grid item xs={12} md={6}>
                    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Chip
                            label={product.category}
                            color="primary"
                            size="small"
                            sx={{ alignSelf: 'flex-start', mb: 2 }}
                        />

                        <Typography variant="h4" component="h1" gutterBottom>
                            {product.name}
                        </Typography>

                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                            <Rating value={product.rating || 0} precision={0.5} readOnly />
                            <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                                ({product.totalReviews || 0} reviews)
                            </Typography>
                        </Box>

                        <Typography variant="h5" color="primary" sx={{ mb: 2, fontWeight: 600 }}>
                            {formatCurrency(product.price)}
                        </Typography>

                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                            <Typography variant="body2" sx={{ mr: 2 }}>
                                Quantity:
                            </Typography>
                            <TextField
                                type="number"
                                size="small"
                                value={quantity}
                                onChange={handleQuantityChange}
                                inputProps={{ min: 1, max: product.stock }}
                                sx={{ width: '80px' }}
                            />
                            <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                                {product.stock} available
                            </Typography>
                        </Box>

                        <Button
                            variant="contained"
                            size="large"
                            fullWidth
                            onClick={handleAddToCart}
                            disabled={addingToCart || product.stock <= 0}
                            sx={{ mb: 3 }}
                        >
                            {addingToCart
                                ? <CircularProgress size={24} color="inherit" />
                                : product.stock <= 0
                                    ? 'Out of Stock'
                                    : 'Add to Cart'}
                        </Button>

                        {/* Tab navigation */}
                        <Paper sx={{ mt: 'auto', borderRadius: 2 }}>
                            <Tabs
                                value={tabValue}
                                onChange={handleTabChange}
                                variant="fullWidth"
                            >
                                <Tab label="Information" />
                                <Tab label="Reviews" />
                            </Tabs>

                            {/* Information tab */}
                            <TabPanel value={tabValue} index={0}>
                                <Typography variant="h6" gutterBottom>
                                    Description
                                </Typography>
                                <Typography variant="body1" paragraph>
                                    {product.description}
                                </Typography>

                                <Divider sx={{ my: 2 }} />

                                <Grid container spacing={2}>
                                    <Grid item xs={6}>
                                        <Typography variant="subtitle2">Category</Typography>
                                        <Typography variant="body2">{product.category}</Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography variant="subtitle2">Shop</Typography>
                                        <Typography
                                            variant="body2"
                                            component={Link}
                                            to={`/shop/${product.shop?._id}`}
                                            sx={{ color: 'primary.main', textDecoration: 'none' }}
                                        >
                                            {product.shop?.name}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </TabPanel>

                            {/* Reviews tab */}
                            <TabPanel value={tabValue} index={1}>
                                <Typography variant="h6" gutterBottom>
                                    Customer Reviews
                                </Typography>

                                {/* Submit review section */}
                                {user && (
                                    <Box sx={{ mb: 4, p: 2, bgcolor: 'background.paper', borderRadius: 2 }}>
                                        <Typography variant="subtitle1" gutterBottom>
                                            Write a Review
                                        </Typography>
                                        <Rating
                                            name="rating"
                                            value={reviewRating}
                                            onChange={(e, newValue) => setReviewRating(newValue)}
                                            size="large"
                                            sx={{ mb: 2 }}
                                        />
                                        <TextField
                                            fullWidth
                                            multiline
                                            rows={4}
                                            variant="outlined"
                                            placeholder="Share your thoughts about this product"
                                            value={reviewText}
                                            onChange={(e) => setReviewText(e.target.value)}
                                            sx={{ mb: 2 }}
                                        />
                                        <Button
                                            variant="contained"
                                            onClick={handleReviewSubmit}
                                            disabled={reviewRating === 0 || submittingReview}
                                        >
                                            {submittingReview ? 'Submitting...' : 'Submit Review'}
                                        </Button>
                                    </Box>
                                )}

                                {/* Reviews list */}
                                {reviews.length > 0 ? (
                                    <List>
                                        {reviews.map((review, index) => (
                                            <React.Fragment key={review._id || index}>
                                                <ListItem alignItems="flex-start">
                                                    <ListItemAvatar>
                                                        <Avatar alt={review.user?.name || 'User'} src={review.user?.avatar}>
                                                            {(review.user?.name || 'U')[0]}
                                                        </Avatar>
                                                    </ListItemAvatar>
                                                    <ListItemText
                                                        primary={
                                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                                <Typography variant="subtitle1">
                                                                    {review.user?.name || 'Anonymous User'}
                                                                </Typography>
                                                                <Typography variant="body2" color="text.secondary">
                                                                    {new Date(review.createdAt).toLocaleDateString()}
                                                                </Typography>
                                                            </Box>
                                                        }
                                                        secondary={
                                                            <>
                                                                <Rating value={review.rating} readOnly size="small" />
                                                                <Typography variant="body2" color="text.primary" sx={{ mt: 1 }}>
                                                                    {review.comment}
                                                                </Typography>
                                                            </>
                                                        }
                                                    />
                                                </ListItem>
                                                {index < reviews.length - 1 && <Divider variant="inset" component="li" />}
                                            </React.Fragment>
                                        ))}
                                    </List>
                                ) : (
                                    <Box sx={{ textAlign: 'center', py: 4 }}>
                                        <Typography variant="body1" color="text.secondary">
                                            No reviews yet. Be the first to review this product!
                                        </Typography>
                                    </Box>
                                )}
                            </TabPanel>
                        </Paper>
                    </Box>
                </Grid>
            </Grid>
        </Container>
    );
};

export default ProductDetail; 