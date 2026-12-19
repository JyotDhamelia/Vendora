import React, { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  Grid,
  Rating,
  Button,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Avatar,
  TextField,
  Alert,
  Stack
} from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  Edit as EditIcon,
  Facebook as FacebookIcon,
  Twitter as TwitterIcon,
  Instagram as InstagramIcon,
  LinkedIn as LinkedInIcon,
  Person as PersonIcon,
  Comment as CommentIcon
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { Shop } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import { useAppSelector } from '../store/hooks';
import PageHeader from '../components/layout/PageHeader';
import { ShopDetailSkeleton } from '../components/common/PageSkeletons';
import { getMediaUrl } from '../utils/mediaUrl';

interface ShopReview {
  _id: string;
  rating: number;
  reviewText: string;
  userName: string;
  createdAt: string;
}

const ShopDetails: React.FC = () => {
  const { shopId } = useParams<{ shopId: string }>();
  const user = useAppSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [ratingValue, setRatingValue] = useState<number>(0);
  const [reviewText, setReviewText] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);
  const [ratingSuccess, setRatingSuccess] = useState('');
  const [ratingError, setRatingError] = useState('');

  const {
    data,
    isLoading: loading,
    isError
  } = useQuery({
    queryKey: ['shop-details', shopId],
    queryFn: async () => {
      const [shopRes, reviewsRes] = await Promise.all([
        axiosClient.get<Shop>(`/api/shops/${shopId}`),
        axiosClient.get<{ reviews?: ShopReview[] }>(`/api/shops/${shopId}/reviews`)
      ]);
      return {
        shop: shopRes.data,
        reviews: reviewsRes.data.reviews || []
      };
    },
    enabled: Boolean(shopId),
    staleTime: 2 * 60 * 1000
  });

  const shop = data?.shop || null;
  const reviews = data?.reviews || [];
  const error = isError ? 'Failed to load shop details.' : '';

  const ownerId = shop && (typeof shop.owner === 'string' ? shop.owner : shop.owner?._id);
  const isOwner = Boolean(user && ownerId && (ownerId === user._id || ownerId === user.id));

  const handleSubmitRating = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!ratingValue || !shopId) return;

    try {
      setSubmittingRating(true);
      setRatingError('');
      setRatingSuccess('');
      const response = await axiosClient.post<{
        message: string;
        shopRating: number;
        totalReviews: number;
      }>(`/api/shops/${shopId}/ratings`, {
        rating: ratingValue,
        reviewText
      });

      setRatingSuccess(response.data.message);
      setReviewText('');
      await queryClient.invalidateQueries({ queryKey: ['shop-details', shopId] });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to submit rating';
      setRatingError(msg);
    } finally {
      setSubmittingRating(false);
    }
  };

  const getSocialIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'facebook':
        return <FacebookIcon fontSize="small" />;
      case 'twitter':
        return <TwitterIcon fontSize="small" />;
      case 'instagram':
        return <InstagramIcon fontSize="small" />;
      case 'linkedin':
        return <LinkedInIcon fontSize="small" />;
      default:
        return undefined;
    }
  };

  if (loading) {
    return <ShopDetailSkeleton />;
  }

  if (error || !shop) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Alert severity="error">{error || 'Shop not found'}</Alert>
      </Container>
    );
  }

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh' }}>
      <PageHeader
        title={shop.shopName}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Shops', to: '/shops' },
          { label: shop.shopName }
        ]}
        maxWidth="lg"
        action={
          isOwner ? (
            <Button
              variant="contained"
              size="small"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/edit-shop/${shop._id}`)}
            >
              Edit Shop
            </Button>
          ) : undefined
        }
      />
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 }, px: { xs: 2, sm: 3, md: 4 } }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 4 },
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            mb: 4
          }}
        >
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, alignItems: 'center' }}>
            <Avatar
              sx={{ width: 88, height: 88, border: '1px solid', borderColor: 'divider' }}
              alt={shop.shopName}
              src={getMediaUrl(shop.profilePicture, '/shop-placeholder.jpg')}
            />

            <Box sx={{ flex: 1, minWidth: 220 }}>
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 2
                }}
              >
                <Typography variant="h4" component="h1" fontWeight={700}>
                  {shop.shopName}
                </Typography>
                {isOwner && (
                  <Button
                    variant="contained"
                    startIcon={<EditIcon />}
                    onClick={() => navigate(`/edit-shop/${shop._id}`)}
                  >
                    Edit Shop
                  </Button>
                )}
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                <Rating value={shop.rating || 0} precision={0.5} readOnly size="small" />
                <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                  ({shop.totalReviews || 0} ratings)
                </Typography>
              </Box>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                About
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {shop.description}
              </Typography>

              {shop.socialMediaLinks && shop.socialMediaLinks.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
                  {shop.socialMediaLinks.map((social, index) => (
                    <Chip
                      key={index}
                      icon={getSocialIcon(social.platform)}
                      label={social.platform}
                      component="a"
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      clickable
                      size="small"
                    />
                  ))}
                </Box>
              )}
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Contact Details
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <PhoneIcon fontSize="small" color="primary" />
                  </ListItemIcon>
                  <ListItemText primary={shop.phoneNumber} />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <EmailIcon fontSize="small" color="primary" />
                  </ListItemIcon>
                  <ListItemText primary={shop.email} />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <LocationIcon fontSize="small" color="primary" />
                  </ListItemIcon>
                  <ListItemText primary={shop.businessAddress} />
                </ListItem>
              </List>
            </Grid>
          </Grid>
        </Paper>

        <Grid container spacing={3}>
          <Grid item xs={12} md={7}>
            <Paper
              elevation={0}
              sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <CommentIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>
                  Written Reviews ({reviews.length})
                </Typography>
              </Box>
              {reviews.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No written reviews yet.
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {reviews.map((rev) => (
                    <Paper key={rev._id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          mb: 0.5
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <PersonIcon fontSize="small" color="action" />
                          <Typography variant="subtitle2" fontWeight={600}>
                            {rev.userName}
                          </Typography>
                        </Box>
                        <Rating value={rev.rating} size="small" readOnly />
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {rev.reviewText}
                      </Typography>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Paper>
          </Grid>

          {!isOwner && (
            <Grid item xs={12} md={5}>
              <Paper
                component="form"
                onSubmit={handleSubmitRating}
                elevation={0}
                sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}
              >
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Rate This Shop
                </Typography>
                {ratingSuccess && (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    {ratingSuccess}
                  </Alert>
                )}
                {ratingError && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {ratingError}
                  </Alert>
                )}
                <Rating
                  value={ratingValue}
                  onChange={(_e, val) => setRatingValue(val || 0)}
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Your review (optional)"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  sx={{ mb: 2 }}
                />
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={submittingRating || ratingValue === 0}
                >
                  {submittingRating ? 'Submitting...' : 'Submit Review'}
                </Button>
              </Paper>
            </Grid>
          )}
        </Grid>
      </Container>
    </Box>
  );
};

export default ShopDetails;
