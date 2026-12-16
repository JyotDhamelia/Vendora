import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
  Grid,
  CircularProgress,
  Alert,
  Rating,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  TextField,
  IconButton,
  Tooltip,
  Snackbar,
  Menu,
  MenuItem,
  Card,
  InputAdornment,
  Avatar,
  Stack,
  Link,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  Edit as EditIcon,
  Store as StoreIcon,
  AddCircle as AddCircleIcon,
  Delete as DeleteIcon,
  Facebook as FacebookIcon,
  Twitter as TwitterIcon,
  Instagram as InstagramIcon,
  LinkedIn as LinkedInIcon,
  Add as AddIcon,
  Storefront as StorefrontIcon,
  Dashboard as DashboardIcon,
  Link as LinkIcon,
  RateReview as RateReviewIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { Shop, SocialMediaLink } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import { useAppSelector } from '../store/hooks';
import { getMediaUrl } from '../utils/mediaUrl';

interface ShopReview {
  _id: string;
  rating: number;
  reviewText: string;
  userName: string;
  createdAt: string;
}

const MyShop: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAppSelector((state) => state.auth);
  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({ open: false, message: '', severity: 'success' });
  const [reviews, setReviews] = useState<ShopReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [socialDialog, setSocialDialog] = useState<{
    open: boolean;
    type: 'add' | 'edit';
    platform: string;
    url: string;
    index: number;
  }>({ open: false, type: 'add', platform: '', url: '', index: -1 });
  const [socialMenuAnchor, setSocialMenuAnchor] = useState<HTMLElement | null>(null);

  const fetchShopReviews = useCallback(async (shopId: string) => {
    try {
      setLoadingReviews(true);
      const response = await axiosClient.get<{ reviews?: ShopReview[] }>(
        `/api/shops/${shopId}/reviews`
      );
      setReviews(response.data.reviews || []);
    } catch {
      setReviews([]);
    } finally {
      setLoadingReviews(false);
    }
  }, []);

  const fetchMyShop = useCallback(async () => {
    if (authLoading) return;
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'vendor') {
      setError('Only vendors can access this page');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await axiosClient.get<Shop>('/api/shops/my-shop');
      setShop(response.data);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 404) {
        setError("You haven't created a shop yet. Create one to start selling products!");
      } else {
        setError('Failed to load shop details. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!authLoading) {
      fetchMyShop();
    }
  }, [authLoading, fetchMyShop]);

  useEffect(() => {
    if (shop?._id) {
      fetchShopReviews(shop._id);
    }
  }, [shop?._id, fetchShopReviews]);

  const getSocialIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'facebook':
        return <FacebookIcon fontSize="small" color="primary" />;
      case 'twitter':
        return <TwitterIcon fontSize="small" color="info" />;
      case 'instagram':
        return <InstagramIcon fontSize="small" color="secondary" />;
      case 'linkedin':
        return <LinkedInIcon fontSize="small" color="primary" />;
      default:
        return <LinkIcon fontSize="small" />;
    }
  };

  const handleSaveSocial = async () => {
    if (!shop) return;
    const links: SocialMediaLink[] = [...(shop.socialMediaLinks || [])];
    if (socialDialog.type === 'add') {
      links.push({
        platform: socialDialog.platform.toLowerCase() as SocialMediaLink['platform'],
        url: socialDialog.url
      });
    } else if (socialDialog.index >= 0) {
      links[socialDialog.index] = {
        ...links[socialDialog.index],
        url: socialDialog.url
      };
    }

    try {
      const formData = new FormData();
      formData.append('shopName', shop.shopName);
      formData.append('description', shop.description);
      formData.append('businessAddress', shop.businessAddress);
      formData.append('phoneNumber', shop.phoneNumber);
      formData.append('email', shop.email);
      formData.append('socialMediaLinks', JSON.stringify(links));

      const response = await axiosClient.put<{ shop: Shop }>(`/api/shops/${shop._id}`, formData);
      setShop(response.data.shop);
      setSocialDialog((prev) => ({ ...prev, open: false }));
      setSnackbar({ open: true, message: 'Social links updated', severity: 'success' });
    } catch {
      setSnackbar({ open: true, message: 'Failed to update social links', severity: 'error' });
    }
  };

  const handleDeleteSocial = async (index: number) => {
    if (!shop) return;
    const links = (shop.socialMediaLinks || []).filter((_, i) => i !== index);
    try {
      const formData = new FormData();
      formData.append('shopName', shop.shopName);
      formData.append('description', shop.description);
      formData.append('businessAddress', shop.businessAddress);
      formData.append('phoneNumber', shop.phoneNumber);
      formData.append('email', shop.email);
      formData.append('socialMediaLinks', JSON.stringify(links));

      const response = await axiosClient.put<{ shop: Shop }>(`/api/shops/${shop._id}`, formData);
      setShop(response.data.shop);
      setSnackbar({ open: true, message: 'Social link removed', severity: 'success' });
    } catch {
      setSnackbar({ open: true, message: 'Failed to remove social link', severity: 'error' });
    }
  };

  if (loading || authLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 6, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error || !shop) {
    return (
      <Container maxWidth="md" sx={{ py: 6, textAlign: 'center' }}>
        <Paper
          elevation={0}
          sx={{ p: 4, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}
        >
          <StoreIcon sx={{ fontSize: 56, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            {error || 'Shop not found'}
          </Typography>
          {user?.role === 'vendor' && (
            <Button
              variant="contained"
              startIcon={<AddCircleIcon />}
              onClick={() => navigate('/create-shop')}
              sx={{ mt: 2 }}
            >
              Create Your Shop
            </Button>
          )}
        </Paper>
      </Container>
    );
  }

  return (
    <Box sx={{ backgroundColor: '#f8f9fa', minHeight: '100vh', py: 3 }}>
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
            mb: 3
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <DashboardIcon color="primary" />
            <Typography variant="h5" fontWeight={700}>
              Vendor Dashboard
            </Typography>
          </Box>
          <Stack direction="row" spacing={1.5} flexWrap="wrap">
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/edit-shop/${shop._id}`)}
            >
              Edit Shop
            </Button>
            <Button
              variant="outlined"
              startIcon={<StorefrontIcon />}
              onClick={() => navigate('/my-products')}
            >
              My Products
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/add-product')}
            >
              Add Product
            </Button>
          </Stack>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Paper
              elevation={0}
              sx={{
                borderRadius: 3,
                overflow: 'hidden',
                border: '1px solid',
                borderColor: 'divider'
              }}
            >
              <Box
                sx={{
                  bgcolor: 'primary.main',
                  p: 3,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}
              >
                <Avatar
                  sx={{ width: 88, height: 88, mb: 1.5, border: '3px solid white' }}
                  alt={shop.shopName}
                  src={getMediaUrl(shop.profilePicture, '/shop-placeholder.jpg')}
                />
                <Typography
                  variant="h6"
                  sx={{ color: 'white', fontWeight: 700, textAlign: 'center' }}
                >
                  {shop.shopName}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                  <Rating value={shop.rating || 0} precision={0.5} readOnly size="small" />
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)', ml: 1 }}>
                    ({shop.totalReviews || 0} reviews)
                  </Typography>
                </Box>
              </Box>

              <List dense sx={{ p: 1.5 }}>
                <ListItem>
                  <ListItemIcon>
                    <PhoneIcon fontSize="small" color="primary" />
                  </ListItemIcon>
                  <ListItemText primary="Phone" secondary={shop.phoneNumber} />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <EmailIcon fontSize="small" color="primary" />
                  </ListItemIcon>
                  <ListItemText primary="Email" secondary={shop.email} />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <LocationIcon fontSize="small" color="primary" />
                  </ListItemIcon>
                  <ListItemText primary="Address" secondary={shop.businessAddress} />
                </ListItem>
              </List>
            </Paper>
          </Grid>

          <Grid item xs={12} md={8}>
            <Stack spacing={3}>
              <Card sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  About Shop
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {shop.description}
                </Typography>
              </Card>

              <Card sx={{ p: 3 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 2
                  }}
                >
                  <Typography variant="h6" fontWeight={700}>
                    Social Media Links
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={(e) => setSocialMenuAnchor(e.currentTarget)}
                  >
                    Add Social
                  </Button>
                </Box>

                <Menu
                  anchorEl={socialMenuAnchor}
                  open={Boolean(socialMenuAnchor)}
                  onClose={() => setSocialMenuAnchor(null)}
                >
                  {['facebook', 'twitter', 'instagram', 'linkedin'].map((platform) => (
                    <MenuItem
                      key={platform}
                      onClick={() => {
                        setSocialMenuAnchor(null);
                        setSocialDialog({ open: true, type: 'add', platform, url: '', index: -1 });
                      }}
                    >
                      <ListItemIcon>{getSocialIcon(platform)}</ListItemIcon>
                      {platform.charAt(0).toUpperCase() + platform.slice(1)}
                    </MenuItem>
                  ))}
                </Menu>

                {!shop.socialMediaLinks || shop.socialMediaLinks.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No social media links added yet.
                  </Typography>
                ) : (
                  <Stack spacing={1}>
                    {shop.socialMediaLinks.map((social, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {getSocialIcon(social.platform)}
                          <Link
                            href={social.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="body2"
                          >
                            {social.platform}: {social.url}
                          </Link>
                        </Box>
                        <Box>
                          <Tooltip title="Edit">
                            <IconButton
                              size="small"
                              onClick={() =>
                                setSocialDialog({
                                  open: true,
                                  type: 'edit',
                                  platform: social.platform,
                                  url: social.url,
                                  index: idx
                                })
                              }
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDeleteSocial(idx)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                    ))}
                  </Stack>
                )}
              </Card>

              <Card sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <RateReviewIcon color="primary" />
                  <Typography variant="h6" fontWeight={700}>
                    Customer Reviews ({reviews.length})
                  </Typography>
                </Box>
                {loadingReviews ? (
                  <CircularProgress size={24} />
                ) : reviews.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No customer reviews yet.
                  </Typography>
                ) : (
                  <Stack spacing={2}>
                    {reviews.map((rev) => (
                      <Paper key={rev._id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Typography variant="subtitle2" fontWeight={600}>
                            {rev.userName}
                          </Typography>
                          <Rating value={rev.rating} size="small" readOnly />
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          {rev.reviewText}
                        </Typography>
                      </Paper>
                    ))}
                  </Stack>
                )}
              </Card>
            </Stack>
          </Grid>
        </Grid>
      </Container>

      <Dialog
        open={socialDialog.open}
        onClose={() => setSocialDialog((prev) => ({ ...prev, open: false }))}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {socialDialog.type === 'add'
            ? `Add ${socialDialog.platform} Link`
            : `Edit ${socialDialog.platform} Link`}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="URL"
            type="url"
            fullWidth
            value={socialDialog.url}
            onChange={(e) => setSocialDialog((prev) => ({ ...prev, url: e.target.value }))}
            placeholder={`https://${socialDialog.platform}.com/your-profile`}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  {getSocialIcon(socialDialog.platform)}
                </InputAdornment>
              )
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSocialDialog((prev) => ({ ...prev, open: false }))}>
            Cancel
          </Button>
          <Button
            onClick={handleSaveSocial}
            variant="contained"
            disabled={!socialDialog.url.trim()}
          >
            {socialDialog.type === 'add' ? 'Add' : 'Update'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default MyShop;
