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
import { Product } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addToCart } from '../store/slices/cartSlice';
import formatCurrency from '../utils/formatCurrency';
import { getMediaUrl } from '../utils/mediaUrl';

interface ProductReview {
  _id?: string;
  rating: number;
  comment: string;
  userName?: string;
  createdAt?: string;
}

const TabPanel: React.FC<{
  children?: React.ReactNode;
  value: number;
  index: number;
}> = ({ children, value, index }) => (
  <div role="tabpanel" hidden={value !== index}>
    {value === index && <Box sx={{ p: { xs: 2, sm: 3 } }}>{children}</Box>}
  </div>
);

const ProductDetail: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState<number>(0);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        const response = await axiosClient.get<Product>(`/api/products/${productId}`);
        setProduct(response.data);

        try {
          const reviewsResponse = await axiosClient.get<{ reviews?: ProductReview[] }>(
            `/api/products/${productId}/reviews`
          );
          setReviews(reviewsResponse.data.reviews || []);
        } catch {
          setReviews([]);
        }
      } catch {
        setError('Failed to load product details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchProductDetails();
    }
  }, [productId]);

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    if (value > 0 && value <= (product?.stock || 1)) {
      setQuantity(value);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!productId) return;

    try {
      setAddingToCart(true);
      await dispatch(addToCart({ productId, quantity }));
    } finally {
      setAddingToCart(false);
    }
  };

  const handleReviewSubmit = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!reviewRating || !productId) return;

    try {
      setSubmittingReview(true);
      const response = await axiosClient.post<{ review: ProductReview }>(
        `/api/products/${productId}/reviews`,
        { rating: reviewRating, comment: reviewText }
      );
      setReviews((prev) => [...prev, response.data.review]);
      setReviewText('');
      setReviewRating(0);
    } catch (err) {
      console.error('Error submitting review:', err);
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
        <Alert severity="error">{error || 'Product not found'}</Alert>
        <Button component={Link} to="/products" variant="contained" sx={{ mt: 3 }}>
          Back to Products
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <CardMedia
              component="img"
              image={getMediaUrl(product.image)}
              alt={product.name}
              sx={{
                height: { xs: 280, sm: 380, md: 460 },
                objectFit: 'cover'
              }}
            />
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Chip
              label={product.category}
              color="primary"
              size="small"
              sx={{ alignSelf: 'flex-start', mb: 2 }}
            />

            <Typography variant="h4" component="h1" fontWeight={700} gutterBottom>
              {product.name}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Rating value={product.rating || 0} precision={0.5} readOnly />
              <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                ({product.totalReviews || 0} reviews)
              </Typography>
            </Box>

            <Typography variant="h5" color="primary" sx={{ mb: 2, fontWeight: 700 }}>
              {formatCurrency(product.price)}
            </Typography>

            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              {product.description}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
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
              onClick={handleAddToCart}
              disabled={addingToCart || product.stock <= 0}
              sx={{ mt: 'auto', py: 1.5 }}
            >
              {addingToCart ? (
                <CircularProgress size={22} color="inherit" />
              ) : product.stock <= 0 ? (
                'Out of Stock'
              ) : (
                'Add to Cart'
              )}
            </Button>
          </Box>
        </Grid>
      </Grid>

      <Paper sx={{ mt: 5, borderRadius: 3 }} elevation={0} variant="outlined">
        <Tabs value={tabValue} onChange={(_e, v) => setTabValue(v)}>
          <Tab label="Description" />
          <Tab label={`Reviews (${reviews.length})`} />
        </Tabs>
        <Divider />

        <TabPanel value={tabValue} index={0}>
          <Typography variant="body1">{product.description}</Typography>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          {reviews.length === 0 ? (
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              No reviews yet. Be the first to review this product!
            </Typography>
          ) : (
            <List sx={{ mb: 3 }}>
              {reviews.map((rev, idx) => (
                <ListItem key={rev._id || idx} alignItems="flex-start">
                  <ListItemAvatar>
                    <Avatar>{(rev.userName || 'U')[0]}</Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={<Rating value={rev.rating} size="small" readOnly />}
                    secondary={rev.comment}
                  />
                </ListItem>
              ))}
            </List>
          )}

          {user && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Write a Review
              </Typography>
              <Rating
                value={reviewRating}
                onChange={(_e, val) => setReviewRating(val || 0)}
                sx={{ mb: 1.5 }}
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Your review"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                sx={{ mb: 2 }}
              />
              <Button
                variant="contained"
                onClick={handleReviewSubmit}
                disabled={submittingReview || reviewRating === 0}
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </Button>
            </Box>
          )}
        </TabPanel>
      </Paper>
    </Container>
  );
};

export default ProductDetail;
