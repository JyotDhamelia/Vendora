import React, { useState, useEffect } from 'react';
import {
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Box,
    Grid,
    Alert,
    CircularProgress,
    IconButton,
    Divider
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import StorefrontIcon from '@mui/icons-material/Storefront';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { API_URL } from '../api/axiosClient';
import { getMediaUrl } from '../utils/mediaUrl';

const EditShop = () => {
    const navigate = useNavigate();
    const { shopId } = useParams();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [fetchingShop, setFetchingShop] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [profilePicture, setProfilePicture] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phoneNumber: '',
        shopName: '',
        description: '',
        businessAddress: '',
        shopMobileNumber: '',
        socialMedia: [],
        termsAccepted: true
    });

    // Fetch shop data when component mounts
    useEffect(() => {
        const fetchShopData = async () => {
            if (!user || user.role !== 'vendor') {
                navigate('/');
                return;
            }

            try {
                setFetchingShop(true);
                const token = localStorage.getItem('token');
                if (!token) {
                    setError('Authentication token missing. Please log in again.');
                    navigate('/login');
                    return;
                }

                console.log('Fetching shop with ID:', shopId);
                console.log('Current user:', user);

                // Fetch shop data
                const response = await axios.get(`${API_URL}/api/shops/${shopId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                const shopData = response.data;
                console.log('Shop data received:', shopData);

                // Verify ownership
                const shopOwnerId = shopData.owner?.toString();
                const userIds = [
                    user.id?.toString(),
                    user._id?.toString(),
                    user.userId?.toString()
                ].filter(Boolean); // Remove undefined/null values

                console.log('Shop owner ID:', shopOwnerId);
                console.log('User IDs:', userIds);

                // Check if user is the owner
                const isOwner = userIds.some(id => id === shopOwnerId);
                if (!isOwner) {
                    console.error('Shop owner mismatch!', {
                        shopOwner: shopOwnerId,
                        userId: userIds
                    });
                    setError('You are not authorized to edit this shop');
                    setTimeout(() => navigate('/my-shop'), 2000);
                    return;
                }

                // Format social media links for the form
                const socialMediaLinks = shopData.socialMediaLinks && shopData.socialMediaLinks.length > 0
                    ? shopData.socialMediaLinks
                    : [{ platform: '', url: '' }];

                // Set form data with fetched shop data
                console.log('Setting form data with:', {
                    phoneNumber: shopData.phoneNumber,
                    shopMobileNumber: shopData.shopMobileNumber
                });

                setFormData({
                    fullName: shopData.fullName || user?.name || '',
                    email: shopData.email || user?.email || '',
                    phoneNumber: shopData.phoneNumber || '',
                    shopName: shopData.shopName || '',
                    description: shopData.description || '',
                    businessAddress: shopData.businessAddress || '',
                    // If shopMobileNumber doesn't exist, use phoneNumber as a fallback
                    shopMobileNumber: shopData.shopMobileNumber || shopData.phoneNumber || '',
                    socialMedia: socialMediaLinks,
                    termsAccepted: true
                });

                // Set preview URL for shop profile picture if exists
                if (shopData.profilePicture) {
                    setPreviewUrl(getMediaUrl(shopData.profilePicture));
                }

            } catch (err) {
                console.error('Error fetching shop data:', err);
                setError('Failed to load shop data. Please try again.');
            } finally {
                setFetchingShop(false);
            }
        };

        fetchShopData();
    }, [user, navigate, shopId]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                setError('Image size should be less than 5MB');
                return;
            }
            if (!file.type.startsWith('image/')) {
                setError('Please upload an image file');
                return;
            }
            setProfilePicture(file);
            setPreviewUrl(URL.createObjectURL(file));
            setError(''); // Clear any previous errors
        }
    };

    const handleChange = (e) => {
        const { name, value, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'termsAccepted' ? checked : value
        }));
    };

    const handleSocialMediaChange = (index, field, value) => {
        const newSocialMedia = [...formData.socialMedia];
        newSocialMedia[index][field] = value;
        setFormData(prev => ({ ...prev, socialMedia: newSocialMedia }));
    };

    const addSocialMedia = () => {
        if (formData.socialMedia.length < 3) {
            setFormData(prev => ({
                ...prev,
                socialMedia: [...prev.socialMedia, { platform: '', url: '' }]
            }));
        }
    };

    const removeSocialMedia = (index) => {
        setFormData(prev => ({
            ...prev,
            socialMedia: prev.socialMedia.filter((_, i) => i !== index)
        }));
    };

    const validateSocialMediaLinks = () => {
        // Check if all social media entries have both platform and URL
        for (let i = 0; i < formData.socialMedia.length; i++) {
            const { platform, url } = formData.socialMedia[i];
            if ((platform && !url) || (!platform && url)) {
                return false;
            }
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        // Validate required fields
        if (!formData.fullName || !formData.email || !formData.phoneNumber || !formData.shopName ||
            !formData.description || !formData.businessAddress || !formData.shopMobileNumber) {
            setError('Please fill in all required fields');
            setLoading(false);
            return;
        }

        // Validate description length
        if (formData.description.length < 10) {
            setError('Description must be at least 10 characters long');
            setLoading(false);
            return;
        }

        // Validate social media links
        if (!validateSocialMediaLinks()) {
            setError('Please provide both platform and URL for each social media link, or remove incomplete entries');
            setLoading(false);
            return;
        }

        // Validate phone number format
        const phoneRegex = /^\d{10}$/;
        if (!phoneRegex.test(formData.phoneNumber) || !phoneRegex.test(formData.shopMobileNumber)) {
            setError('Phone numbers must be exactly 10 digits');
            setLoading(false);
            return;
        }

        try {
            const formDataToSend = new FormData();

            // Add all form fields
            formDataToSend.append('fullName', formData.fullName);
            formDataToSend.append('email', formData.email);
            formDataToSend.append('phoneNumber', formData.phoneNumber);
            formDataToSend.append('shopName', formData.shopName);
            formDataToSend.append('description', formData.description);
            formDataToSend.append('businessAddress', formData.businessAddress);
            formDataToSend.append('shopMobileNumber', formData.shopMobileNumber);

            // Add social media data
            if (formData.socialMedia && formData.socialMedia.length > 0) {
                // Filter out social media entries with empty platforms
                const filteredSocialMedia = formData.socialMedia
                    .filter(link => link.platform && link.platform.trim() !== '')
                    .map(link => ({
                        platform: link.platform,
                        url: link.url || ''  // Ensure URL is never undefined
                    }));

                formDataToSend.append('socialMediaLinks', JSON.stringify(filteredSocialMedia));
            } else {
                // If there are no social media links, send an empty array
                formDataToSend.append('socialMediaLinks', JSON.stringify([]));
            }

            // Add profile picture only if a new one was selected
            if (profilePicture) {
                formDataToSend.append('profilePicture', profilePicture);
            }

            // Get the token and validate it exists
            const token = localStorage.getItem('token');
            if (!token) {
                setError('Authentication token not found. Please log in again.');
                setLoading(false);
                return;
            }

            // Make the API request with proper headers to update the shop
            const response = await axios.put(`${API_URL}/api/shops/${shopId}`, formDataToSend, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });

            console.log('Server Response:', response.data);

            setSuccess('Shop updated successfully! Redirecting...');
            setTimeout(() => {
                navigate('/my-shop');
            }, 2000);
        } catch (err) {
            console.error('Shop update error:', err);

            if (err.response) {
                // Server responded with an error status code
                console.error('Error response:', err.response.data);
                let errorMessage = 'Error updating shop. Please try again.';

                if (err.response.status === 401) {
                    errorMessage = 'Authentication failed. Please log in again.';
                } else if (err.response.status === 403) {
                    errorMessage = 'You are not authorized to update this shop. This might be an authentication issue.';
                    console.error('Authorization failure details:', err.response.data);
                } else if (err.response.status === 400) {
                    errorMessage = err.response.data.message || 'Validation failed. Please check your inputs.';
                    if (err.response.data.errors && err.response.data.errors.length > 0) {
                        errorMessage += ': ' + err.response.data.errors.join(', ');
                    }
                } else if (err.response.status === 500) {
                    errorMessage = 'Server error. Please try again later.';
                }

                setError(errorMessage);
            } else if (err.request) {
                // Request was made but no response
                console.error('No response received:', err.request);
                setError('No response from server. Please check your internet connection.');
            } else {
                // Error setting up the request
                console.error('Error setting up request:', err.message);
                setError('Error updating shop. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    if (fetchingShop) {
        return (
            <Container sx={{ py: 3, textAlign: 'center' }}>
                <CircularProgress size={40} />
                <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
                    Loading shop information...
                </Typography>
            </Container>
        );
    }

    return (
        <Box sx={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
            <Box sx={{ py: 2, backgroundColor: 'white', borderBottom: '1px solid #eaeaea' }}>
                <Container maxWidth="lg">
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Button
                            onClick={() => navigate('/my-shop')}
                            startIcon={<ArrowBackIcon />}
                            sx={{ mr: 2 }}
                            color="inherit"
                            size="small"
                        >
                            Back
                        </Button>
                        <Typography variant="h6" component="h1" sx={{ fontWeight: 600 }}>
                            Edit Shop
                        </Typography>
                    </Box>
                </Container>
            </Box>

            <Container maxWidth="md" sx={{ py: 3 }}>
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert severity="success" sx={{ mb: 2 }}>
                        {success}
                    </Alert>
                )}

                <Paper elevation={1} sx={{ p: 2, borderRadius: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2, gap: 2 }}>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="body1" color="text.secondary">
                                Update your shop information
                            </Typography>
                        </Box>
                        <Box
                            sx={{
                                width: 80,
                                height: 80,
                                borderRadius: 1,
                                overflow: 'hidden',
                                border: '1px solid',
                                borderColor: 'divider',
                                flexShrink: 0,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                bgcolor: previewUrl ? 'transparent' : 'rgba(0, 0, 0, 0.04)',
                                position: 'relative'
                            }}
                        >
                            {previewUrl ? (
                                <img
                                    src={previewUrl}
                                    alt="Shop Profile"
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover'
                                    }}
                                />
                            ) : (
                                <>
                                    <StorefrontIcon sx={{ fontSize: 24, color: 'primary.main', mb: 0.5 }} />
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: 'text.secondary',
                                            textAlign: 'center',
                                            px: 0.5
                                        }}
                                    >
                                        Shop Logo
                                    </Typography>
                                </>
                            )}
                        </Box>
                    </Box>

                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={2}>
                            {/* Vendor Information */}
                            <Grid item xs={12}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                                    Vendor Information
                                </Typography>
                                <Divider sx={{ mb: 1 }} />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Full Name"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    required
                                    disabled={loading}
                                    size="small"
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    disabled={loading}
                                    size="small"
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Phone Number"
                                    name="phoneNumber"
                                    value={formData.phoneNumber}
                                    onChange={handleChange}
                                    required
                                    disabled={loading}
                                    size="small"
                                    placeholder="10 digit number"
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Button
                                    component="label"
                                    variant="outlined"
                                    startIcon={<CloudUploadIcon />}
                                    fullWidth
                                    size="small"
                                    sx={{ height: '40px' }}
                                    disabled={loading}
                                >
                                    Change Logo
                                    <input
                                        type="file"
                                        hidden
                                        accept="image/*"
                                        onChange={handleImageChange}
                                    />
                                </Button>
                            </Grid>

                            {/* Shop Details */}
                            <Grid item xs={12} sx={{ mt: 1 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                                    Shop Details
                                </Typography>
                                <Divider sx={{ mb: 1 }} />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Shop Name"
                                    name="shopName"
                                    value={formData.shopName}
                                    onChange={handleChange}
                                    required
                                    disabled={loading}
                                    size="small"
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Shop Mobile Number"
                                    name="shopMobileNumber"
                                    value={formData.shopMobileNumber}
                                    onChange={handleChange}
                                    required
                                    disabled={loading}
                                    size="small"
                                    placeholder="10 digit number"
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Business Address"
                                    name="businessAddress"
                                    value={formData.businessAddress}
                                    onChange={handleChange}
                                    required
                                    disabled={loading}
                                    multiline
                                    rows={2}
                                    size="small"
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Shop Description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                    disabled={loading}
                                    multiline
                                    rows={3}
                                    size="small"
                                    helperText={`Minimum 10 characters (${formData.description.length}/10)`}
                                    error={formData.description.length > 0 && formData.description.length < 10}
                                />
                            </Grid>

                            {/* Social Media Links */}
                            <Grid item xs={12} sx={{ mt: 1 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                                    Social Media Links (Optional)
                                </Typography>
                                <Divider sx={{ mb: 1 }} />
                            </Grid>
                            {formData.socialMedia.map((social, index) => (
                                <Grid item xs={12} key={index} container spacing={1.5}>
                                    <Grid item xs={5}>
                                        <TextField
                                            fullWidth
                                            label="Platform"
                                            value={social.platform}
                                            onChange={(e) => handleSocialMediaChange(index, 'platform', e.target.value)}
                                            disabled={loading}
                                            size="small"
                                            placeholder="e.g. Facebook"
                                        />
                                    </Grid>
                                    <Grid item xs={6}>
                                        <TextField
                                            fullWidth
                                            label="URL"
                                            value={social.url}
                                            onChange={(e) => handleSocialMediaChange(index, 'url', e.target.value)}
                                            disabled={loading}
                                            size="small"
                                            placeholder="https://..."
                                        />
                                    </Grid>
                                    <Grid item xs={1} sx={{ display: 'flex', alignItems: 'center' }}>
                                        <IconButton
                                            onClick={() => removeSocialMedia(index)}
                                            disabled={loading || formData.socialMedia.length === 1}
                                            size="small"
                                        >
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </Grid>
                                </Grid>
                            ))}
                            {formData.socialMedia.length < 3 && (
                                <Grid item xs={12}>
                                    <Button
                                        startIcon={<AddIcon />}
                                        onClick={addSocialMedia}
                                        disabled={loading}
                                        size="small"
                                        sx={{ mt: 0.5 }}
                                    >
                                        Add Social Media
                                    </Button>
                                </Grid>
                            )}

                            {/* Submit Buttons */}
                            <Grid item xs={12} sx={{ mt: 1 }}>
                                <Divider sx={{ mb: 1.5 }} />
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                    <Button
                                        variant="outlined"
                                        onClick={() => navigate('/my-shop')}
                                        disabled={loading}
                                        size="small"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        color="primary"
                                        disabled={loading}
                                        size="small"
                                    >
                                        {loading ? <CircularProgress size={20} /> : 'Save Changes'}
                                    </Button>
                                </Box>
                            </Grid>
                        </Grid>
                    </form>
                </Paper>
            </Container>
        </Box>
    );
};

export default EditShop; 