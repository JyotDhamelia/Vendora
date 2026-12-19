import React, { useState } from 'react';
import {
  Container,
  Grid,
  Box,
  Typography,
  Button,
  Divider,
  Card,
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
  TextField,
  Skeleton,
  Stack
} from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined';
import ThumbDownOutlinedIcon from '@mui/icons-material/ThumbDownOutlined';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Product } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import { useAIStatus } from '../hooks/useAIStatus';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addToCart } from '../store/slices/cartSlice';
import formatCurrency from '../utils/formatCurrency';
import { getMediaUrl } from '../utils/mediaUrl';
import SmoothImage from '../components/common/SmoothImage';
import PageHeader from '../components/layout/PageHeader';
import { ProductDetailSkeleton } from '../components/common/PageSkeletons';

interface ProductReview {
  _id?: string;
  rating: number;
  comment: string;
  userName?: string;
  createdAt?: string;
}

interface ReviewSummaryData {
  summary: string;
  pros: string[];
  cons: string[];
  sentiment: 'positive' | 'mixed' | 'negative';
  reviewCount: number;
  generatedAt: string;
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
  const queryClient = useQueryClient();
  const user = useAppSelector((state) => state.auth.user);

  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState<number>(0);
  const [submittingReview, setSubmittingReview] = useState(false);
  const { status: aiStatus } = useAIStatus();

  const {
    data: product = null,
    isLoading: loading,
    isError: productError
  } = useQuery({
    queryKey: ['product', productId],
    queryFn: async () => (await axiosClient.get<Product>(`/api/products/${productId}`)).data,
    enabled: Boolean(productId),
    staleTime: 2 * 60 * 1000
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['product-reviews', productId],
    queryFn: async () => {
      try {
        const res = await axiosClient.get<{ reviews?: ProductReview[] }>(
          `/api/products/${productId}/reviews`
        );
        return res.data.reviews || [];
      } catch {
        return [];
      }
    },
    enabled: Boolean(productId),
    staleTime: 60 * 1000
  });

  const { data: reviewSummary = null, isLoading: summaryLoading } = useQuery({
    queryKey: ['product-review-summary', productId],
    queryFn: async () => {
      try {
        const res = await axiosClient.get<ReviewSummaryData>(
          `/api/products/${productId}/review-summary`
        );
        return res.status === 200 && res.data?.summary ? res.data : null;
      } catch {
        return null;
      }
    },
    enabled: Boolean(productId && aiStatus.reviewSummary),
    staleTime: 5 * 60 * 1000
  });

  const error = productError ? 'Failed to load product details. Please try again later.' : '';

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
      await axiosClient.post<{ review: ProductReview }>(`/api/products/${productId}/reviews`, {
        rating: reviewRating,
        comment: reviewText
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['product-reviews', productId] }),
        queryClient.invalidateQueries({ queryKey: ['product-review-summary', productId] }),
        queryClient.invalidateQueries({ queryKey: ['product', productId] })
      ]);
      setReviewText('');
      setReviewRating(0);
    } catch (err) {
      console.error('Error submitting review:', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <ProductDetailSkeleton />;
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
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh' }}>
      <PageHeader
        title={product.name}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Products', to: '/products' },
          { label: product.name }
        ]}
        maxWidth="lg"
      />
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 }, px: { xs: 2, sm: 3, md: 4 } }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
              <SmoothImage
                src={getMediaUrl(product.image)}
                alt={product.name}
                height={{ xs: 280, sm: 380, md: 460 }}
                loading="eager"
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
            {aiStatus.reviewSummary && summaryLoading && (
              <Paper variant="outlined" sx={{ p: 2.5, mb: 3, borderRadius: 2 }}>
                <Skeleton variant="text" width="35%" height={28} />
                <Skeleton variant="text" width="90%" />
                <Skeleton variant="text" width="75%" />
              </Paper>
            )}

            {aiStatus.reviewSummary && !summaryLoading && reviewSummary && (
              <Paper
                variant="outlined"
                sx={{ p: 2.5, mb: 3, borderRadius: 2, bgcolor: 'action.hover' }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  flexWrap="wrap"
                  gap={1}
                  sx={{ mb: 1.5 }}
                >
                  <Stack direction="row" alignItems="center" gap={1}>
                    <AutoAwesomeIcon fontSize="small" color="primary" />
                    <Typography variant="subtitle1" fontWeight={700}>
                      What customers say
                    </Typography>
                  </Stack>
                  <Chip
                    size="small"
                    label={
                      reviewSummary.sentiment.charAt(0).toUpperCase() +
                      reviewSummary.sentiment.slice(1)
                    }
                    color={
                      reviewSummary.sentiment === 'positive'
                        ? 'success'
                        : reviewSummary.sentiment === 'negative'
                          ? 'error'
                          : 'warning'
                    }
                  />
                </Stack>

                <Typography variant="body2" sx={{ mb: 2 }}>
                  {reviewSummary.summary}
                </Typography>

                <Grid container spacing={2} sx={{ mb: 1.5 }}>
                  {reviewSummary.pros.length > 0 && (
                    <Grid item xs={12} sm={6}>
                      <Stack direction="row" alignItems="center" gap={0.75} sx={{ mb: 0.5 }}>
                        <ThumbUpOutlinedIcon fontSize="small" color="success" />
                        <Typography variant="caption" fontWeight={700} color="success.main">
                          Pros
                        </Typography>
                      </Stack>
                      <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                        {reviewSummary.pros.map((pro, idx) => (
                          <Typography component="li" variant="body2" key={idx}>
                            {pro}
                          </Typography>
                        ))}
                      </Box>
                    </Grid>
                  )}
                  {reviewSummary.cons.length > 0 && (
                    <Grid item xs={12} sm={6}>
                      <Stack direction="row" alignItems="center" gap={0.75} sx={{ mb: 0.5 }}>
                        <ThumbDownOutlinedIcon fontSize="small" color="error" />
                        <Typography variant="caption" fontWeight={700} color="error.main">
                          Cons
                        </Typography>
                      </Stack>
                      <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                        {reviewSummary.cons.map((con, idx) => (
                          <Typography component="li" variant="body2" key={idx}>
                            {con}
                          </Typography>
                        ))}
                      </Box>
                    </Grid>
                  )}
                </Grid>

                <Typography variant="caption" color="text.secondary">
                  AI-generated from {reviewSummary.reviewCount} reviews
                </Typography>
              </Paper>
            )}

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
    </Box>
  );
};

export default ProductDetail;
