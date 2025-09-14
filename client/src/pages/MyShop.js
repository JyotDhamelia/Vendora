import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    Paper,
    Button,
    Grid,
    CircularProgress,
    Alert,
    CardMedia,
    Divider,
    Rating,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Chip,
    TextField,
    IconButton,
    Tooltip,
    Snackbar,
    Menu,
    MenuItem,
    FormHelperText,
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
    Save as SaveIcon,
    Cancel as CancelIcon,
    Store as StoreIcon,
    AddCircle as AddCircleIcon,
    MoreVert as MoreVertIcon,
    Delete as DeleteIcon,
    Facebook as FacebookIcon,
    Twitter as TwitterIcon,
    Instagram as InstagramIcon,
    LinkedIn as LinkedInIcon,
    Add as AddIcon,
    CheckCircle as CheckCircleIcon,
    Storefront as StorefrontIcon,
    Dashboard as DashboardIcon,
    Link as LinkIcon,
    RateReview as RateReviewIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const API_URL = 'http://localhost:5000';

// Custom field component for inline editing
const EditableField = ({
    label,
    value,
    onSave,
    icon,
    multiline = false,
    type = 'text',
    validation = null,
    rows = 1
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(value);
    const [error, setError] = useState('');

    const handleEdit = () => {
        setEditValue(value);
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
        setError('');
    };

    const handleSave = () => {
        // Validate if validation function provided
        if (validation) {
            const validationError = validation(editValue);
            if (validationError) {
                setError(validationError);
                return;
            }
        }

        onSave(editValue);
        setIsEditing(false);
        setError('');
    };

    const handleChange = (e) => {
        setEditValue(e.target.value);
        if (validation) {
            const validationError = validation(e.target.value);
            setError(validationError || '');
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !multiline) {
            handleSave();
        } else if (e.key === 'Escape') {
            handleCancel();
        }
    };

    return (
        <Box sx={{ mb: 2, position: 'relative' }}>
            {isEditing ? (
                <Box>
                    <TextField
                        fullWidth
                        variant="outlined"
                        label={label}
                        value={editValue}
                        onChange={handleChange}
                        onKeyDown={handleKeyDown}
                        error={!!error}
                        helperText={error}
                        multiline={multiline}
                        rows={rows}
                        type={type}
                        autoFocus
                        InputProps={{
                            startAdornment: icon && (
                                <InputAdornment position="start">
                                    {icon}
                                </InputAdornment>
                            ),
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton onClick={handleSave} color="primary" disabled={!!error}>
                                        <CheckCircleIcon />
                                    </IconButton>
                                    <IconButton onClick={handleCancel} color="error">
                                        <CancelIcon />
                                    </IconButton>
                                </InputAdornment>
                            )
                        }}
                        sx={{ mb: 1 }}
                    />
                </Box>
            ) : (
                <Box sx={{
                    p: 2,
                    borderRadius: 1,
                    position: 'relative',
                    transition: 'all 0.2s',
                    '&:hover': {
                        bgcolor: 'rgba(0, 0, 0, 0.03)'
                    }
                }}>
                    <Grid container alignItems="flex-start">
                        {icon && (
                            <Grid item sx={{ mr: 1.5, color: 'text.secondary', mt: multiline ? 0.5 : 0 }}>
                                {icon}
                            </Grid>
                        )}
                        <Grid item xs>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                {label}
                            </Typography>
                            <Typography variant={multiline ? "body1" : "h6"} component="div" sx={{ whiteSpace: multiline ? 'pre-wrap' : 'normal' }}>
                                {value || <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>Not provided</Typography>}
                            </Typography>
                        </Grid>
                        <Grid item>
                            <Tooltip title={`Edit ${label.toLowerCase()}`}>
                                <IconButton
                                    onClick={handleEdit}
                                    size="small"
                                    sx={{
                                        opacity: 0.7,
                                        '&:hover': { opacity: 1 }
                                    }}
                                >
                                    <EditIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </Grid>
                    </Grid>
                </Box>
            )}
        </Box>
    );
};

const MyShop = () => {
    const navigate = useNavigate();
    const { user, loading: authLoading } = useAuth();
    const [shop, setShop] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [reviews, setReviews] = useState([]);
    const [loadingReviews, setLoadingReviews] = useState(false);

    // Social media management
    const [socialMediaAnchorEl, setSocialMediaAnchorEl] = useState(null);

    // Dialog management
    const [socialDialog, setSocialDialog] = useState({
        open: false,
        type: 'add', // 'add' or 'edit'
        platform: '',
        url: '',
        index: -1
    });

    useEffect(() => {
        // Wait for authentication to load before checking user role
        if (!authLoading) {
            fetchMyShop();
        }
    }, [user, authLoading]);

    useEffect(() => {
        // Fetch reviews when shop data is loaded
        if (shop && shop._id) {
            fetchShopReviews(shop._id);
        }
    }, [shop]);

    const fetchMyShop = async () => {
        // Don't proceed if auth is still loading or user is not available/not a vendor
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
            const token = localStorage.getItem('token');

            // First, try to get the vendor's shop
            const response = await axios.get(`${API_URL}/api/shops/my-shop`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setShop(response.data);
        } catch (err) {
            console.error('Error fetching shop:', err);

            // If 404, it means the vendor doesn't have a shop yet
            if (err.response && err.response.status === 404) {
                setError('You haven\'t created a shop yet. Create one to start selling products!');
            } else {
                setError('Failed to load shop details. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleCreateShop = () => {
        navigate('/create-shop');
    };

    const handleEditShop = () => {
        if (!shop || !shop._id) {
            setSnackbar({
                open: true,
                message: 'Shop information is missing',
                severity: 'error'
            });
            return;
        }

        // Navigate directly to edit page - the authentication is handled in EditShop component
        navigate(`/edit-shop/${shop._id}`);
    };

    const handleAddProduct = () => {
        navigate('/add-product');
    };

    // Validation functions
    const validateRequired = (value) => {
        return value.trim() === '' ? 'This field is required' : '';
    };

    const validateDescription = (value) => {
        return value.trim().length < 10 ? 'Description must be at least 10 characters' : '';
    };

    const validatePhone = (value) => {
        return !/^\d{10}$/.test(value) ? 'Phone number must be exactly 10 digits' : '';
    };

    const validateEmail = (value) => {
        return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? 'Invalid email format' : '';
    };

    // Update field handlers
    const updateField = async (field, value) => {
        try {
            setLoading(true);

            const formData = new FormData();
            formData.append(field, value);

            const token = localStorage.getItem('token');
            const response = await axios.put(`${API_URL}/api/shops/${shop._id}`, formData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            setShop(response.data.shop);
            setSnackbar({
                open: true,
                message: 'Updated successfully',
                severity: 'success'
            });

        } catch (err) {
            console.error(`Error updating ${field}:`, err);
            setSnackbar({
                open: true,
                message: err.response?.data?.message || 'Update failed',
                severity: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    // Handle social media operations
    const handleSocialMediaMenuOpen = (event) => {
        setSocialMediaAnchorEl(event.currentTarget);
    };

    const handleSocialMediaMenuClose = () => {
        setSocialMediaAnchorEl(null);
    };

    const handleAddSocialMedia = (platform) => {
        // Convert platform name to lowercase for consistency with the enum values in the schema
        const normalizedPlatform = platform.toLowerCase();

        // Close the platform selection menu
        handleSocialMediaMenuClose();

        // Open dialog for URL input
        setSocialDialog({
            open: true,
            type: 'add',
            platform: normalizedPlatform,
            url: `https://${normalizedPlatform}.com/`,
            index: -1
        });
    };

    const handleEditSocialMedia = (index) => {
        const socialLink = shop.socialMediaLinks[index];
        if (!socialLink) return;

        setSocialDialog({
            open: true,
            type: 'edit',
            platform: socialLink.platform,
            url: socialLink.url || `https://${socialLink.platform}.com/`,
            index: index
        });
    };

    const handleSocialDialogClose = () => {
        setSocialDialog({
            ...socialDialog,
            open: false
        });
    };

    const handleSocialDialogUrlChange = (e) => {
        setSocialDialog({
            ...socialDialog,
            url: e.target.value
        });
    };

    const handleSocialDialogSubmit = async () => {
        try {
            setLoading(true);

            let updatedSocialMediaLinks = [];
            const { type, platform, url, index } = socialDialog;

            if (type === 'add') {
                // Add new social media link
                const newSocialMedia = {
                    platform,
                    url: url.trim()
                };

                updatedSocialMediaLinks = [...(shop.socialMediaLinks || []), newSocialMedia];
            } else {
                // Edit existing social media link
                updatedSocialMediaLinks = [...shop.socialMediaLinks];
                updatedSocialMediaLinks[index] = {
                    ...updatedSocialMediaLinks[index],
                    url: url.trim()
                };
            }

            const formData = new FormData();
            formData.append('socialMediaLinks', JSON.stringify(updatedSocialMediaLinks));

            const token = localStorage.getItem('token');
            const response = await axios.put(`${API_URL}/api/shops/${shop._id}`, formData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            setShop(response.data.shop);

            const message = type === 'add'
                ? `Added ${platform} successfully`
                : `Updated ${platform} URL successfully`;

            setSnackbar({
                open: true,
                message,
                severity: 'success'
            });

            // Close the dialog
            handleSocialDialogClose();

        } catch (err) {
            console.error(`Error ${socialDialog.type === 'add' ? 'adding' : 'editing'} social media:`, err);
            setSnackbar({
                open: true,
                message: err.response?.data?.message || `Failed to ${socialDialog.type === 'add' ? 'add' : 'update'} social media`,
                severity: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    // Helper function to render social media icons
    const getSocialIcon = (platform) => {
        // Safety check for undefined or null platform
        if (!platform) return null;

        // Normalize to lowercase for consistent comparison
        const normalizedPlatform = platform.toLowerCase();

        switch (normalizedPlatform) {
            case 'facebook':
                return <FacebookIcon />;
            case 'twitter':
                return <TwitterIcon />;
            case 'instagram':
                return <InstagramIcon />;
            case 'linkedin':
                return <LinkedInIcon />;
            default:
                // Default icon for unsupported platforms
                return <LinkIcon />;
        }
    };

    const handleRemoveSocialMedia = async (index) => {
        try {
            setLoading(true);

            const updatedSocialMediaLinks = shop.socialMediaLinks.filter((_, i) => i !== index);

            const formData = new FormData();
            formData.append('socialMediaLinks', JSON.stringify(updatedSocialMediaLinks));

            const token = localStorage.getItem('token');
            const response = await axios.put(`${API_URL}/api/shops/${shop._id}`, formData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            setShop(response.data.shop);
            setSnackbar({
                open: true,
                message: 'Social media removed successfully',
                severity: 'success'
            });

        } catch (err) {
            console.error('Error removing social media:', err);
            setSnackbar({
                open: true,
                message: err.response?.data?.message || 'Failed to remove social media',
                severity: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    // Add function to fetch shop reviews
    const fetchShopReviews = async (shopId) => {
        try {
            setLoadingReviews(true);
            const response = await axios.get(`${API_URL}/api/shops/${shopId}/reviews`);
            setReviews(response.data.reviews || []);
        } catch (err) {
            console.error('Error fetching shop reviews:', err);
            setSnackbar({
                open: true,
                message: 'Failed to load shop reviews',
                severity: 'error'
            });
        } finally {
            setLoadingReviews(false);
        }
    };

    // Show loading state if auth is still loading
    if (authLoading || loading) {
        return (
            <Container sx={{ py: 3, textAlign: 'center' }}>
                <CircularProgress size={40} />
                <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
                    Loading shop details...
                </Typography>
            </Container>
        );
    }

    // Only redirect if auth is complete and user is not a vendor
    if (!user) {
        // This should not render, as we navigate away in fetchMyShop
        return (
            <Container maxWidth="md" sx={{ py: 3 }}>
                <Alert severity="error">
                    Please log in to access your shop.
                </Alert>
                <Button
                    variant="contained"
                    sx={{ mt: 2 }}
                    onClick={() => navigate('/login')}
                    size="small"
                >
                    Login
                </Button>
            </Container>
        );
    }

    if (user.role !== 'vendor') {
        return (
            <Container maxWidth="md" sx={{ py: 3 }}>
                <Alert severity="error">
                    This page is only accessible to vendors. Please register as a vendor to create a shop.
                </Alert>
                <Button
                    variant="contained"
                    sx={{ mt: 2 }}
                    onClick={() => navigate('/')}
                    size="small"
                >
                    Return to Home
                </Button>
            </Container>
        );
    }

    if (error && !shop) {
        return (
            <Container maxWidth="md" sx={{ py: 3 }}>
                <Alert severity="info">{error}</Alert>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<StoreIcon />}
                    sx={{ mt: 2 }}
                    onClick={handleCreateShop}
                    size="small"
                >
                    Create Your Shop
                </Button>
            </Container>
        );
    }

    if (error && shop) {
        return (
            <Container maxWidth="md" sx={{ py: 3 }}>
                <Alert severity="info">{error}</Alert>
                <Alert
                    severity="warning"
                    sx={{ mt: 2 }}
                >
                    You already have a shop. You cannot create multiple shops.
                </Alert>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<EditIcon />}
                    sx={{ mt: 2 }}
                    onClick={handleEditShop}
                    size="small"
                >
                    Edit Your Shop
                </Button>
            </Container>
        );
    }

    return (
        <Box sx={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
            <Box sx={{ py: 2, backgroundColor: 'white', borderBottom: '1px solid #eaeaea' }}>
                <Container maxWidth="lg">
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography variant="h6" component="h1" sx={{ fontWeight: 600, flexGrow: 1 }}>
                            My Shop
                        </Typography>
                        <Button
                            variant="outlined"
                            startIcon={<EditIcon />}
                            onClick={handleEditShop}
                            size="small"
                            sx={{ mr: 1 }}
                        >
                            Edit Shop
                        </Button>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={handleAddProduct}
                            size="small"
                        >
                            Add Product
                        </Button>
                    </Box>
                </Container>
            </Box>

            <Container maxWidth="lg" sx={{ py: 3 }}>
                <Snackbar
                    open={snackbar.open}
                    autoHideDuration={5000}
                    onClose={handleCloseSnackbar}
                    anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                >
                    <Alert
                        onClose={handleCloseSnackbar}
                        severity={snackbar.severity}
                        variant="filled"
                    >
                        {snackbar.message}
                    </Alert>
                </Snackbar>

                {/* Social Media Dialog */}
                <Dialog
                    open={socialDialog.open}
                    onClose={handleSocialDialogClose}
                    fullWidth
                    maxWidth="sm"
                >
                    <DialogTitle>
                        {socialDialog.type === 'add'
                            ? `Add ${socialDialog.platform} Link`
                            : `Edit ${socialDialog.platform} Link`
                        }
                    </DialogTitle>
                    <DialogContent>
                        <TextField
                            autoFocus
                            margin="dense"
                            label="URL"
                            type="url"
                            fullWidth
                            variant="outlined"
                            size="small"
                            value={socialDialog.url}
                            onChange={handleSocialDialogUrlChange}
                            placeholder={`https://${socialDialog.platform}.com/your-profile`}
                            helperText="Enter the full URL including https://"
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
                        <Button onClick={handleSocialDialogClose} color="inherit" size="small">Cancel</Button>
                        <Button
                            onClick={handleSocialDialogSubmit}
                            color="primary"
                            variant="contained"
                            disabled={!socialDialog.url.trim()}
                            size="small"
                        >
                            {socialDialog.type === 'add' ? 'Add' : 'Update'}
                        </Button>
                    </DialogActions>
                </Dialog>

                <Grid container spacing={2}>
                    {/* Left Column - Shop Profile */}
                    <Grid item xs={12} md={4}>
                        <Paper
                            elevation={1}
                            sx={{
                                borderRadius: 1,
                                overflow: 'hidden',
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column'
                            }}
                        >
                            {/* Shop Header */}
                            <Box sx={{
                                bgcolor: 'primary.main',
                                p: 2,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                position: 'relative'
                            }}>
                                {/* Shop Logo */}
                                <Avatar
                                    sx={{
                                        width: 80,
                                        height: 80,
                                        mb: 1.5,
                                        border: '3px solid white',
                                        boxShadow: 2
                                    }}
                                    alt={shop.shopName}
                                    src={shop.profilePicture ? `${API_URL}${shop.profilePicture}` : '/shop-placeholder.jpg'}
                                />

                                {/* Shop Name */}
                                <Typography variant="h6" component="h1" sx={{ color: 'white', fontWeight: 600, textAlign: 'center', mb: 0.5 }}>
                                    {shop.shopName}
                                </Typography>

                                {/* Rating */}
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Rating
                                        value={shop.rating}
                                        precision={0.5}
                                        readOnly
                                        size="small"
                                        sx={{ color: 'white' }}
                                    />
                                    <Typography variant="caption" sx={{ ml: 0.5, color: 'white' }}>
                                        ({shop.totalReviews || 0})
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Shop Info Section */}
                            <Box sx={{ p: 2, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                                <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600, color: 'text.primary' }}>
                                    Shop Information
                                </Typography>

                                <List disablePadding dense>
                                    <ListItem disableGutters sx={{ py: 0.75 }}>
                                        <ListItemIcon sx={{ minWidth: 36 }}>
                                            <StorefrontIcon color="primary" fontSize="small" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={<Typography variant="body2">Established</Typography>}
                                            secondary={<Typography variant="caption">{new Date(shop.createdAt).toLocaleDateString()}</Typography>}
                                        />
                                    </ListItem>
                                    <ListItem disableGutters sx={{ py: 0.75 }}>
                                        <ListItemIcon sx={{ minWidth: 36 }}>
                                            <PhoneIcon color="primary" fontSize="small" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={<Typography variant="body2">Contact</Typography>}
                                            secondary={<Typography variant="caption">{shop.phoneNumber || "Not provided"}</Typography>}
                                        />
                                    </ListItem>
                                    <ListItem disableGutters sx={{ py: 0.75 }}>
                                        <ListItemIcon sx={{ minWidth: 36 }}>
                                            <EmailIcon color="primary" fontSize="small" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={<Typography variant="body2">Email</Typography>}
                                            secondary={<Typography variant="caption">{shop.email || "Not provided"}</Typography>}
                                        />
                                    </ListItem>
                                    <ListItem disableGutters sx={{ py: 0.75 }}>
                                        <ListItemIcon sx={{ minWidth: 36 }}>
                                            <LocationIcon color="primary" fontSize="small" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={<Typography variant="body2">Address</Typography>}
                                            secondary={<Typography variant="caption">{shop.businessAddress || "Not provided"}</Typography>}
                                        />
                                    </ListItem>
                                </List>

                                <Box sx={{ mt: 'auto', pt: 2 }}>
                                    <Button
                                        variant="outlined"
                                        fullWidth
                                        size="small"
                                        startIcon={<AddCircleIcon />}
                                        onClick={handleAddProduct}
                                    >
                                        Add Product
                                    </Button>
                                </Box>
                            </Box>
                        </Paper>
                    </Grid>

                    {/* Right Column - Shop Details */}
                    <Grid item xs={12} md={8}>
                        <Stack spacing={2}>
                            {/* About Section */}
                            <Paper elevation={1} sx={{ p: 2, borderRadius: 1 }}>
                                <Typography variant="subtitle1" gutterBottom sx={{
                                    fontWeight: 600,
                                    color: 'primary.main',
                                    display: 'flex',
                                    alignItems: 'center',
                                    pb: 1,
                                    borderBottom: '1px solid',
                                    borderColor: 'divider'
                                }}>
                                    <DashboardIcon sx={{ mr: 1, fontSize: '1.1rem' }} /> About Our Shop
                                </Typography>
                                <Box sx={{ pt: 1 }}>
                                    <Typography variant="body2" sx={{ lineHeight: 1.6, whiteSpace: 'pre-wrap', color: 'text.primary' }}>
                                        {shop.description || "No description provided yet."}
                                    </Typography>
                                </Box>
                            </Paper>

                            {/* Social Media Section */}
                            <Paper elevation={1} sx={{ p: 2, borderRadius: 1 }}>
                                <Box sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    pb: 1,
                                    borderBottom: '1px solid',
                                    borderColor: 'divider'
                                }}>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'primary.main' }}>
                                        Social Media
                                    </Typography>
                                    <Tooltip title="Add Social Media">
                                        <IconButton
                                            size="small"
                                            onClick={handleSocialMediaMenuOpen}
                                            color="primary"
                                        >
                                            <AddIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Menu
                                        anchorEl={socialMediaAnchorEl}
                                        open={Boolean(socialMediaAnchorEl)}
                                        onClose={handleSocialMediaMenuClose}
                                    >
                                        <MenuItem onClick={() => handleAddSocialMedia('facebook')}>Facebook</MenuItem>
                                        <MenuItem onClick={() => handleAddSocialMedia('twitter')}>Twitter</MenuItem>
                                        <MenuItem onClick={() => handleAddSocialMedia('instagram')}>Instagram</MenuItem>
                                        <MenuItem onClick={() => handleAddSocialMedia('linkedin')}>LinkedIn</MenuItem>
                                    </Menu>
                                </Box>
                                <Box sx={{ pt: 1 }}>
                                    {shop.socialMediaLinks && shop.socialMediaLinks.length > 0 ? (
                                        <Grid container spacing={1.5}>
                                            {shop.socialMediaLinks.map((social, index) => (
                                                <Grid item xs={12} sm={6} key={index}>
                                                    <Card
                                                        elevation={0}
                                                        sx={{
                                                            p: 1.5,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            borderRadius: 1,
                                                            bgcolor: 'background.default',
                                                            border: '1px solid',
                                                            borderColor: 'divider'
                                                        }}
                                                    >
                                                        <Avatar
                                                            sx={{
                                                                bgcolor: 'primary.main',
                                                                mr: 1.5,
                                                                width: 32,
                                                                height: 32
                                                            }}
                                                        >
                                                            {getSocialIcon(social.platform)}
                                                        </Avatar>
                                                        <Box sx={{ flex: 1 }}>
                                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>{social.platform}</Typography>
                                                            <Typography
                                                                variant="caption"
                                                                color="text.secondary"
                                                                sx={{
                                                                    wordBreak: 'break-all',
                                                                    maxWidth: '100%',
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis'
                                                                }}
                                                            >
                                                                <Link
                                                                    href={social.url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    sx={{
                                                                        textDecoration: 'none',
                                                                        '&:hover': { textDecoration: 'underline' }
                                                                    }}
                                                                >
                                                                    {social.url}
                                                                </Link>
                                                            </Typography>
                                                        </Box>
                                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => handleEditSocialMedia(index)}
                                                                sx={{ mr: 0.5 }}
                                                            >
                                                                <EditIcon fontSize="small" />
                                                            </IconButton>
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => handleRemoveSocialMedia(index)}
                                                            >
                                                                <DeleteIcon fontSize="small" />
                                                            </IconButton>
                                                        </Box>
                                                    </Card>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    ) : (
                                        <Box sx={{
                                            textAlign: 'center',
                                            py: 2,
                                            px: 1.5,
                                            bgcolor: 'background.default',
                                            borderRadius: 1
                                        }}>
                                            <Typography variant="body2" color="text.secondary">
                                                No social media links added yet. Click the plus icon to add your social media profiles.
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                            </Paper>

                            {/* Reviews Section */}
                            <Paper elevation={1} sx={{ p: 2, borderRadius: 1 }}>
                                <Box sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    pb: 1,
                                    borderBottom: '1px solid',
                                    borderColor: 'divider'
                                }}>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'primary.main', display: 'flex', alignItems: 'center' }}>
                                        <RateReviewIcon sx={{ mr: 1, fontSize: '1.1rem' }} /> Customer Reviews
                                    </Typography>
                                </Box>
                                <Box sx={{ pt: 1 }}>
                                    {loadingReviews ? (
                                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                                            <CircularProgress size={24} />
                                        </Box>
                                    ) : reviews && reviews.length > 0 ? (
                                        <Stack spacing={1.5}>
                                            {reviews.map((review, index) => (
                                                <Paper
                                                    key={index}
                                                    elevation={0}
                                                    sx={{
                                                        p: 1.5,
                                                        borderRadius: 1,
                                                        bgcolor: 'background.default',
                                                        borderLeft: '3px solid',
                                                        borderColor: 'primary.main'
                                                    }}
                                                >
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                                        <Typography variant="body2" fontWeight="medium">
                                                            {review.userName || 'Anonymous User'}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary">
                                                            {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ''}
                                                        </Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                                                        <Rating value={review.rating} readOnly precision={0.5} size="small" />
                                                        <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
                                                            ({review.rating}/5)
                                                        </Typography>
                                                    </Box>
                                                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                                                        {review.reviewText || 'No comment provided.'}
                                                    </Typography>
                                                </Paper>
                                            ))}
                                        </Stack>
                                    ) : (
                                        <Box sx={{
                                            textAlign: 'center',
                                            py: 2,
                                            px: 1.5,
                                            bgcolor: 'background.default',
                                            borderRadius: 1
                                        }}>
                                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                                No reviews available yet.
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                When customers review your shop, their feedback will appear here.
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                            </Paper>
                        </Stack>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
};

export default MyShop; 