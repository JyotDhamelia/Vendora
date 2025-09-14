import React, { useState, useEffect } from 'react';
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
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    CircularProgress,
    Alert,
    IconButton,
    Card,
    CardContent,
    CardHeader,
    Stack,
    useTheme
} from '@mui/material';
import {
    Phone as PhoneIcon,
    Email as EmailIcon,
    LocationOn as LocationIcon,
    Edit as EditIcon,
    Save as SaveIcon,
    Cancel as CancelIcon,
    Facebook as FacebookIcon,
    Twitter as TwitterIcon,
    Instagram as InstagramIcon,
    LinkedIn as LinkedInIcon,
    Star as StarIcon,
    StarBorder as StarBorderIcon,
    Person as PersonIcon,
    Comment as CommentIcon,
    Store as StoreIcon,
    Add as AddIcon,
    CloudUpload as CloudUploadIcon
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { format, isValid, parseISO } from 'date-fns';

const API_URL = 'http://localhost:5000';

const ShopDetails = () => {
    const { shopId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const theme = useTheme();

    const [shop, setShop] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [userRating, setUserRating] = useState(0);
    const [reviewText, setReviewText] = useState('');
    const [reviews, setReviews] = useState([]);
    const [isEditing, setIsEditing] = useState(false);
    const [ratingSubmitted, setRatingSubmitted] = useState(false);
    const [isEditingReview, setIsEditingReview] = useState(false);
    const [editedShop, setEditedShop] = useState(null);
    const [profilePicture, setProfilePicture] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [editError, setEditError] = useState('');
    const [editSuccess, setEditSuccess] = useState('');

    // Determine if the current user is the shop owner
    const isOwner = user && shop && user.userId === shop.owner;

    // Fetch shop details on component mount
    useEffect(() => {
        const fetchShopDetails = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`${API_URL}/api/shops/${shopId}`);
                setShop(response.data);

                // Fetch reviews for this shop
                const reviewsResponse = await axios.get(`${API_URL}/api/shops/${shopId}/reviews`);
                setReviews(reviewsResponse.data.reviews || []);

                // Check if user has already rated this shop
                if (user && !isOwner) {
                    const ratingResponse = await axios.get(`${API_URL}/api/shops/${shopId}/ratings`, {
                        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                    });
                    if (ratingResponse.data.userRating) {
                        setUserRating(ratingResponse.data.userRating.rating);
                        setReviewText(ratingResponse.data.userRating.reviewText || '');
                        setRatingSubmitted(true);
                    }
                }
            } catch (err) {
                console.error('Error fetching shop details:', err);
                setError('Failed to load shop details. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        if (shopId) {
            fetchShopDetails();
        }
    }, [shopId, user, isOwner]);

    // Handle shop edit
    const handleEditToggle = () => {
        if (isEditing) {
            setIsEditing(false);
            setEditError('');
            setEditSuccess('');
        } else {
            setEditedShop({ ...shop });
            setPreviewUrl(shop.profilePicture ? `${API_URL}${shop.profilePicture}` : '');
            setIsEditing(true);
        }
    };

    const handleShopEditChange = (e) => {
        const { name, value } = e.target;
        setEditedShop(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSocialMediaChange = (index, field, value) => {
        const newSocialMedia = [...editedShop.socialMediaLinks];

        if (field === 'platform') {
            newSocialMedia[index] = {
                ...newSocialMedia[index],
                platform: value
            };
        } else if (field === 'url') {
            newSocialMedia[index] = {
                ...newSocialMedia[index],
                url: value
            };
        }

        setEditedShop(prev => ({
            ...prev,
            socialMediaLinks: newSocialMedia
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                setEditError('Image size should be less than 5MB');
                return;
            }
            if (!file.type.startsWith('image/')) {
                setEditError('Please upload an image file');
                return;
            }
            setProfilePicture(file);
            setPreviewUrl(URL.createObjectURL(file));
            setEditError(''); // Clear any previous errors
        }
    };

    const handleSaveEdit = async () => {
        try {
            setEditError('');
            setEditSuccess('');

            // Validate shop data
            if (!editedShop.shopName || !editedShop.description || !editedShop.businessAddress ||
                !editedShop.phoneNumber || !editedShop.email) {
                setEditError('Please fill in all required fields');
                return;
            }

            // Validate description length
            if (editedShop.description.length < 10) {
                setEditError('Description must be at least 10 characters long');
                return;
            }

            // Validate phone number
            const phoneRegex = /^\d{10}$/;
            if (!phoneRegex.test(editedShop.phoneNumber)) {
                setEditError('Phone number must be exactly 10 digits');
                return;
            }

            const formData = new FormData();
            formData.append('shopName', editedShop.shopName);
            formData.append('description', editedShop.description);
            formData.append('businessAddress', editedShop.businessAddress);
            formData.append('phoneNumber', editedShop.phoneNumber);
            formData.append('email', editedShop.email);

            if (editedShop.socialMediaLinks && editedShop.socialMediaLinks.length > 0) {
                formData.append('socialMediaLinks', JSON.stringify(editedShop.socialMediaLinks));
            }

            if (profilePicture) {
                formData.append('profilePicture', profilePicture);
            }

            const token = localStorage.getItem('token');
            const response = await axios.put(`${API_URL}/api/shops/${shopId}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });

            setShop(response.data.shop);
            setEditSuccess('Shop updated successfully!');

            // Exit edit mode after a short delay to show success message
            setTimeout(() => {
                setIsEditing(false);
                setEditSuccess('');
            }, 2000);

        } catch (err) {
            console.error('Error updating shop:', err);
            setEditError(err.response?.data?.message || 'Failed to update shop. Please try again.');
        }
    };

    // Handle editing user's review
    const handleEditReviewToggle = () => {
        setIsEditingReview(!isEditingReview);
    };

    // Handle rating submission
    const handleRatingSubmit = async () => {
        if (isOwner || !user) return; // Prevent owner from rating their own shop
        if (userRating < 1) {
            setError('Please select a rating before submitting');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('Authentication token not found. Please log in again.');
                return;
            }

            console.log('Submitting rating:', { shopId, rating: userRating, reviewText, token: token ? 'Present' : 'Missing' });

            const response = await axios.post(
                `${API_URL}/api/shops/${shopId}/ratings`,
                {
                    rating: userRating,
                    reviewText: reviewText
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            console.log('Rating submission response:', response.data);

            // Reload shop data to get updated ratings
            const shopResponse = await axios.get(`${API_URL}/api/shops/${shopId}`);
            setShop(shopResponse.data);

            // Reload reviews
            const reviewsResponse = await axios.get(`${API_URL}/api/shops/${shopId}/reviews`);
            setReviews(reviewsResponse.data.reviews || []);

            setRatingSubmitted(true);
            setIsEditingReview(false);
            setError('');

        } catch (err) {
            console.error('Error submitting rating:', err);
            let errorMessage = 'Failed to submit rating. Please try again.';

            if (err.response) {
                console.error('Error response data:', err.response.data);
                console.error('Error response status:', err.response.status);

                if (err.response.data && err.response.data.message) {
                    errorMessage = err.response.data.message;
                } else if (err.response.status === 401) {
                    errorMessage = 'Please log in to submit a review.';
                } else if (err.response.status === 403) {
                    errorMessage = 'You are not authorized to review this shop.';
                }
            } else if (err.request) {
                console.error('No response received:', err.request);
                errorMessage = 'No response from server. Please check your connection.';
            } else {
                console.error('Error details:', err.message);
            }

            setError(errorMessage);
        }
    };

    // Helper function to render social media icons
    const getSocialIcon = (platform) => {
        switch (platform.toLowerCase()) {
            case 'facebook':
                return <FacebookIcon />;
            case 'twitter':
                return <TwitterIcon />;
            case 'instagram':
                return <InstagramIcon />;
            case 'linkedin':
                return <LinkedInIcon />;
            default:
                return null;
        }
    };

    // Helper function to safely format dates
    const formatDate = (dateString) => {
        if (!dateString) return '';

        const date = parseISO(dateString);
        if (!isValid(date)) return 'Invalid date';

        return format(date, 'MMM d, yyyy');
    };

    if (loading) {
        return (
            <Container maxWidth="md" sx={{ py: 5, textAlign: 'center' }}>
                <CircularProgress />
                <Typography variant="body1" sx={{ mt: 2 }}>
                    Loading shop details...
                </Typography>
            </Container>
        );
    }

    if (error) {
        return (
            <Container maxWidth="md" sx={{ py: 5 }}>
                <Alert severity="error">{error}</Alert>
                <Button
                    variant="contained"
                    sx={{ mt: 2 }}
                    onClick={() => navigate(-1)}
                >
                    Go Back
                </Button>
            </Container>
        );
    }

    if (!shop) {
        return (
            <Container maxWidth="md" sx={{ py: 5 }}>
                <Alert severity="info">Shop not found.</Alert>
                <Button
                    variant="contained"
                    sx={{ mt: 2 }}
                    onClick={() => navigate('/')}
                >
                    Return to Home
                </Button>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 3 }}>
            <Paper elevation={1} sx={{ p: 2, borderRadius: 1, mb: 3 }}>
                {/* Shop Header */}
                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                    <Avatar
                        sx={{
                            width: 80,
                            height: 80,
                            border: '1px solid',
                            borderColor: 'divider',
                            boxShadow: 1
                        }}
                        alt={shop.shopName}
                        src={shop.profilePicture ? `${API_URL}${shop.profilePicture}` : '/shop-placeholder.jpg'}
                    />

                    <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="h5" component="h1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                                {shop.shopName}
                            </Typography>
                            {isOwner && (
                                <Button
                                    variant="contained"
                                    startIcon={<EditIcon />}
                                    onClick={handleEditToggle}
                                    color={isEditing ? "error" : "primary"}
                                    size="small"
                                >
                                    {isEditing ? 'Cancel Edit' : 'Edit Shop'}
                                </Button>
                            )}
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                            <Rating
                                value={shop.rating}
                                precision={0.5}
                                readOnly
                                size="small"
                                emptyIcon={<StarBorderIcon sx={{ color: 'rgba(255, 180, 0, 0.4)' }} />}
                            />
                            <Typography variant="body2" sx={{ ml: 0.5, color: 'text.secondary' }}>
                                ({shop.totalReviews} reviews)
                            </Typography>
                        </Box>

                        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                            Established {new Date(shop.createdAt).toLocaleDateString()}
                        </Typography>
                    </Box>
                </Box>

                <Divider sx={{ mb: 2 }} />

                {/* Main Content */}
                <Grid container spacing={2}>
                    {/* Shop Description */}
                    <Grid item xs={12} md={8}>
                        <Paper elevation={0} sx={{ p: 2, borderRadius: 1, mb: 2, border: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="subtitle1" gutterBottom sx={{
                                fontWeight: 600,
                                color: 'primary.main',
                                borderBottom: '1px solid',
                                borderColor: 'divider',
                                pb: 0.75,
                                fontSize: '0.95rem'
                            }}>
                                About This Shop
                            </Typography>
                            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.5, fontSize: '0.85rem' }}>
                                {shop.description}
                            </Typography>
                        </Paper>

                        {/* Reviews Section */}
                        <Paper elevation={0} sx={{ borderRadius: 1, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                            <Box
                                sx={{
                                    bgcolor: 'primary.main',
                                    color: 'white',
                                    p: 1.5,
                                    display: 'flex',
                                    alignItems: 'center'
                                }}
                            >
                                <CommentIcon sx={{ mr: 0.75, fontSize: '0.9rem' }} />
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                                    Customer Reviews
                                </Typography>
                            </Box>


                            {!isOwner && user && (
                                <Box sx={{ p: 1.5, bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider' }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                        {ratingSubmitted ? (
                                            <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.9rem' }}>
                                                Your Review
                                            </Typography>
                                        ) : (
                                            <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.9rem' }}>
                                                {isEditingReview ? 'Write Your Review' : 'Customer Reviews'}
                                            </Typography>
                                        )}

                                        {ratingSubmitted ? (
                                            <Button
                                                size="small"
                                                startIcon={isEditingReview ? <CancelIcon fontSize="small" /> : <EditIcon fontSize="small" />}
                                                color={isEditingReview ? "error" : "primary"}
                                                onClick={handleEditReviewToggle}
                                            >
                                                {isEditingReview ? 'Cancel' : 'Edit'}
                                            </Button>
                                        ) : (
                                            !isEditingReview && (
                                                <Button
                                                    size="small"
                                                    startIcon={<AddIcon fontSize="small" />}
                                                    color="primary"
                                                    onClick={handleEditReviewToggle}
                                                    variant="contained"
                                                >
                                                    Write Review
                                                </Button>
                                            )
                                        )}
                                    </Box>


                                    {ratingSubmitted && !isEditingReview ? (
                                        <Box sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            borderRadius: 1,
                                            bgcolor: 'background.default',
                                            p: 1.5
                                        }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                <Rating value={userRating} readOnly size="small" />
                                                <Typography variant="body2" sx={{ ml: 0.5, fontWeight: 500, fontSize: '0.8rem' }}>
                                                    Your rating
                                                </Typography>
                                            </Box>
                                            {reviewText && (
                                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.8rem' }}>
                                                    "{reviewText}"
                                                </Typography>
                                            )}
                                        </Box>
                                    ) : isEditingReview ? (

                                        <>
                                            <Box sx={{ mb: 1.5 }}>
                                                <Typography variant="body2" gutterBottom sx={{ fontSize: '0.8rem' }}>
                                                    Rating:
                                                </Typography>
                                                <Rating
                                                    name="user-rating"
                                                    value={userRating}
                                                    onChange={(event, newValue) => setUserRating(newValue)}
                                                    size="medium"
                                                />
                                            </Box>
                                            <TextField
                                                fullWidth
                                                label="Your Review (Optional)"
                                                multiline
                                                rows={2}
                                                value={reviewText}
                                                onChange={(e) => setReviewText(e.target.value)}
                                                variant="outlined"
                                                placeholder="Share your experience with this shop..."
                                                sx={{ mb: 1.5 }}
                                                size="small"
                                            />
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                onClick={handleRatingSubmit}
                                                disabled={userRating < 1}
                                                size="small"
                                            >
                                                {ratingSubmitted ? 'Update Review' : 'Submit Review'}
                                            </Button>
                                        </>
                                    ) : null}
                                </Box>
                            )}


                            <Box sx={{ p: 2 }}>
                                {reviews && reviews.length > 0 ? (
                                    <Stack spacing={1.5}>
                                        {reviews.map((review, index) => (
                                            <Card key={index} variant="outlined" sx={{ borderRadius: 1 }}>
                                                <CardHeader
                                                    avatar={
                                                        <Avatar sx={{ bgcolor: theme.palette.primary.main, width: 32, height: 32 }}>
                                                            <PersonIcon fontSize="small" />
                                                        </Avatar>
                                                    }
                                                    title={
                                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                            <Typography variant="subtitle2" sx={{ fontSize: '0.85rem' }}>
                                                                {review.userName}
                                                            </Typography>
                                                            {user && review.user === user.userId && (
                                                                <Chip
                                                                    size="small"
                                                                    label="Your Review"
                                                                    color="primary"
                                                                    variant="outlined"
                                                                    sx={{ ml: 1, height: 18, fontSize: '0.65rem' }}
                                                                />
                                                            )}
                                                        </Box>
                                                    }
                                                    subheader={
                                                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.25 }}>
                                                                <Rating value={review.rating} readOnly size="small" />
                                                                <Typography variant="caption" sx={{ ml: 0.5, color: 'text.secondary', fontSize: '0.7rem' }}>
                                                                    {formatDate(review.createdAt)}
                                                                </Typography>
                                                            </Box>
                                                            {review.createdAt && review.updatedAt &&
                                                                new Date(review.createdAt).getTime() !== new Date(review.updatedAt).getTime() && (
                                                                    <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', mt: 0.25, fontSize: '0.7rem' }}>
                                                                        Edited on {formatDate(review.updatedAt)}
                                                                    </Typography>
                                                                )}
                                                        </Box>
                                                    }
                                                    sx={{ py: 1, px: 1.5 }}
                                                />
                                                <CardContent sx={{ pt: 0, pb: 1, px: 1.5 }}>
                                                    <Typography variant="body2" color="text.primary" sx={{ fontSize: '0.8rem' }}>
                                                        {review.reviewText}
                                                    </Typography>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </Stack>
                                ) : (
                                    <Box sx={{ py: 2, textAlign: 'center' }}>
                                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                                            No reviews yet. Be the first to review this shop!
                                        </Typography>
                                    </Box>
                                )}
                            </Box>
                        </Paper>
                    </Grid>


                    <Grid item xs={12} md={4}>
                        <Paper elevation={0} sx={{ p: 2, borderRadius: 1, mb: 2, border: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="subtitle1" gutterBottom sx={{
                                fontWeight: 600,
                                color: 'primary.main',
                                borderBottom: '1px solid',
                                borderColor: 'divider',
                                pb: 0.75,
                                fontSize: '0.95rem'
                            }}>
                                Contact Information
                            </Typography>
                            <List dense>
                                <ListItem sx={{ py: 0.75 }}>
                                    <ListItemIcon>
                                        <PhoneIcon color="primary" fontSize="small" />
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={<Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8rem' }}>Phone</Typography>}
                                        secondary={<Typography variant="caption" sx={{ fontSize: '0.8rem' }}>{shop.phoneNumber}</Typography>}
                                    />
                                </ListItem>
                                <ListItem sx={{ py: 0.75 }}>
                                    <ListItemIcon>
                                        <EmailIcon color="primary" fontSize="small" />
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={<Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8rem' }}>Email</Typography>}
                                        secondary={<Typography variant="caption" sx={{ fontSize: '0.8rem' }}>{shop.email}</Typography>}
                                    />
                                </ListItem>
                                <ListItem sx={{ py: 0.75 }}>
                                    <ListItemIcon>
                                        <LocationIcon color="primary" fontSize="small" />
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={<Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8rem' }}>Address</Typography>}
                                        secondary={<Typography variant="caption" sx={{ fontSize: '0.8rem' }}>{shop.businessAddress}</Typography>}
                                    />
                                </ListItem>
                            </List>
                        </Paper>

                        {/* Social Media Links */}
                        {shop.socialMediaLinks && shop.socialMediaLinks.length > 0 && (
                            <Paper elevation={0} sx={{ p: 2, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                                <Typography variant="subtitle1" gutterBottom sx={{
                                    fontWeight: 600,
                                    color: 'primary.main',
                                    borderBottom: '1px solid',
                                    borderColor: 'divider',
                                    pb: 0.75,
                                    fontSize: '0.95rem'
                                }}>
                                    Connect With Us
                                </Typography>
                                <Grid container spacing={1} sx={{ mt: 0.5 }}>
                                    {shop.socialMediaLinks.map((social, index) => (
                                        <Grid item key={index}>
                                            <Chip
                                                icon={getSocialIcon(social.platform)}
                                                label={social.platform}
                                                component="a"
                                                href={social.url}
                                                target="_blank"
                                                clickable
                                                color="primary"
                                                size="small"
                                                sx={{
                                                    height: '28px',
                                                    m: 0.25,
                                                    '& .MuiChip-label': { fontSize: '0.75rem' },
                                                    '&:hover': {
                                                        boxShadow: 1,
                                                        bgcolor: 'rgba(0, 0, 0, 0.05)'
                                                    }
                                                }}
                                            />
                                        </Grid>
                                    ))}
                                </Grid>
                            </Paper>
                        )}
                    </Grid>
                </Grid>
            </Paper>

            {/* Edit Form */}
            {isEditing && editedShop && (
                <Paper elevation={1} sx={{ p: 2, mb: 3, borderRadius: 1 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'primary.main' }}>
                        Edit Shop Details
                    </Typography>

                    {editError && (
                        <Alert severity="error" sx={{ mb: 2, py: 0.5 }}>
                            {editError}
                        </Alert>
                    )}

                    {editSuccess && (
                        <Alert severity="success" sx={{ mb: 2, py: 0.5 }}>
                            {editSuccess}
                        </Alert>
                    )}

                    <Grid container spacing={1.5}>
                        {/* Shop Profile Picture */}
                        <Grid item xs={12} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Avatar
                                src={previewUrl}
                                alt={editedShop.shopName}
                                sx={{ width: 70, height: 70, mr: 2 }}
                            />
                            <Button
                                variant="outlined"
                                component="label"
                                size="small"
                                startIcon={<CloudUploadIcon />}
                            >
                                Change Picture
                                <input
                                    type="file"
                                    hidden
                                    accept="image/*"
                                    onChange={handleImageChange}
                                />
                            </Button>
                        </Grid>

                        {/* Shop Name */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Shop Name"
                                name="shopName"
                                value={editedShop.shopName}
                                onChange={handleShopEditChange}
                                required
                                size="small"
                            />
                        </Grid>

                        {/* Phone Number */}
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Phone Number"
                                name="phoneNumber"
                                value={editedShop.phoneNumber}
                                onChange={handleShopEditChange}
                                required
                                size="small"
                            />
                        </Grid>

                        {/* Email */}
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Email"
                                name="email"
                                type="email"
                                value={editedShop.email}
                                onChange={handleShopEditChange}
                                required
                                size="small"
                            />
                        </Grid>

                        {/* Business Address */}
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Business Address"
                                name="businessAddress"
                                value={editedShop.businessAddress}
                                onChange={handleShopEditChange}
                                multiline
                                rows={2}
                                required
                                size="small"
                            />
                        </Grid>

                        {/* Description */}
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Shop Description"
                                name="description"
                                value={editedShop.description}
                                onChange={handleShopEditChange}
                                multiline
                                rows={3}
                                required
                                size="small"
                                helperText={`Minimum 10 characters (${editedShop.description.length}/10)`}
                                error={editedShop.description.length > 0 && editedShop.description.length < 10}
                            />
                        </Grid>

                        {/* Social Media Links */}
                        <Grid item xs={12}>
                            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                                Social Media Links
                            </Typography>

                            {editedShop.socialMediaLinks && editedShop.socialMediaLinks.map((social, index) => (
                                <Grid container spacing={1.5} key={index} sx={{ mb: 1.5 }}>
                                    <Grid item xs={12} sm={5}>
                                        <TextField
                                            fullWidth
                                            label="Platform"
                                            value={social.platform}
                                            onChange={(e) => handleSocialMediaChange(index, 'platform', e.target.value)}
                                            size="small"
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={7}>
                                        <TextField
                                            fullWidth
                                            label="URL"
                                            value={social.url}
                                            onChange={(e) => handleSocialMediaChange(index, 'url', e.target.value)}
                                            size="small"
                                        />
                                    </Grid>
                                </Grid>
                            ))}
                        </Grid>

                        {/* Action Buttons */}
                        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 1 }}>
                            <Button
                                variant="outlined"
                                color="error"
                                startIcon={<CancelIcon />}
                                onClick={handleEditToggle}
                                size="small"
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={<SaveIcon />}
                                onClick={handleSaveEdit}
                                size="small"
                            >
                                Save Changes
                            </Button>
                        </Grid>
                    </Grid>
                </Paper>
            )}
        </Container>
    );
};

export default ShopDetails; 