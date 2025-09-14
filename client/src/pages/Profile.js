import React, { useState } from 'react';
import {
    Container,
    Paper,
    Typography,
    Avatar,
    Box,
    Chip,
    Grid,
    useTheme,
    Card,
    CardContent,
    Button,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Snackbar,
    Alert,
    styled
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import BadgeIcon from '@mui/icons-material/Badge';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import EditIcon from '@mui/icons-material/Edit';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const ProfileWrapper = styled(Box)(({ theme }) => ({
    backgroundColor: '#f5f7fa',
    paddingTop: theme.spacing(2.5),
    paddingBottom: theme.spacing(2)
}));

const ProfileCard = styled(Card)(({ theme }) => ({
    maxWidth: 900,
    margin: '0 auto',
    borderRadius: theme.spacing(1.5),
    boxShadow: '0 1px 15px rgba(0,0,0,0.04)',
    overflow: 'visible',
    position: 'relative',
    backgroundColor: '#ffffff'
}));

const ProfileHeader = styled(Box)(({ theme }) => ({
    padding: theme.spacing(2.5),
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    position: 'relative',
    '&::after': {
        content: '""',
        position: 'absolute',
        bottom: 0,
        left: theme.spacing(2.5),
        right: theme.spacing(2.5),
        height: '1px',
        backgroundColor: theme.palette.divider
    }
}));

const LargeAvatar = styled(Avatar)(({ theme }) => ({
    width: theme.spacing(9),
    height: theme.spacing(9),
    backgroundColor: '#2196f3',
    color: '#fff',
    fontSize: '2rem',
    marginBottom: theme.spacing(1.5),
    border: '3px solid #fff',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    '&:hover': {
        transform: 'scale(1.05)',
        transition: 'transform 0.2s ease'
    }
}));

const InfoCard = styled(Card)(({ theme }) => ({
    height: '100%',
    borderRadius: theme.spacing(1),
    border: '1px solid',
    borderColor: 'rgba(0, 0, 0, 0.06)',
    boxShadow: 'none',
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
        borderColor: '#2196f3',
        transform: 'translateY(-2px)',
        boxShadow: '0 3px 10px rgba(0,0,0,0.04)'
    }
}));

const InfoIcon = styled(Box)(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
    borderRadius: '10px',
    backgroundColor: 'rgba(33, 150, 243, 0.08)',
    marginBottom: theme.spacing(1.5),
    color: '#2196f3'
}));

const Profile = () => {
    const { user, login } = useAuth();
    const theme = useTheme();
    const [openDialog, setOpenDialog] = useState(false);
    const [editData, setEditData] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        address: user?.address?.street || '',
        secondaryEmail: user?.secondaryEmail || ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleEditClick = () => {
        setEditData({
            name: user?.name || '',
            phone: user?.phone || '',
            address: user?.address?.street || '',
            secondaryEmail: user?.secondaryEmail || ''
        });
        setOpenDialog(true);
    };

    const handleClose = () => {
        setOpenDialog(false);
        setError('');
    };

    const handleChange = (e) => {
        setEditData({
            ...editData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async () => {
        try {
            // Validate name
            if (!editData.name || !editData.name.trim()) {
                setError('Name is required');
                return;
            }

            if (!/^[a-zA-Z\s]{2,50}$/.test(editData.name.trim())) {
                setError('Name must be between 2 and 50 characters and contain only letters and spaces');
                return;
            }

            // Validate phone if provided
            if (editData.phone && editData.phone.trim()) {
                if (!/^\d{10}$/.test(editData.phone.trim())) {
                    setError('Phone number must be exactly 10 digits');
                    return;
                }
            }

            // Validate address if provided
            if (editData.address && editData.address.trim()) {
                if (editData.address.trim().length < 5 || editData.address.trim().length > 200) {
                    setError('Address must be between 5 and 200 characters');
                    return;
                }
            }

            // Validate secondary email if provided
            if (editData.secondaryEmail && editData.secondaryEmail.trim()) {
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editData.secondaryEmail.trim())) {
                    setError('Invalid secondary email format');
                    return;
                }
                if (editData.secondaryEmail.trim().toLowerCase() === user.email.toLowerCase()) {
                    setError('Secondary email cannot be the same as your primary email');
                    return;
                }
            }

            const requestData = {
                name: editData.name.trim(),
                phone: editData.phone.trim(),
                address: editData.address.trim(),
                secondaryEmail: editData.secondaryEmail.trim()
            };

            // Construct API URL
            const baseUrl = API_URL.endsWith('/') ? API_URL.slice(0, -1) : API_URL;
            const apiUrl = `${baseUrl}/api/users/profile`;

            const response = await axios.put(
                apiUrl,
                requestData,
                {
                    headers: {
                        'x-auth-token': user.token,
                        'Content-Type': 'application/json'
                    }
                }
            );

            // Update local user data with the response
            const updatedUser = {
                ...user,
                ...response.data,
                token: user.token // Preserve the token
            };

            login(updatedUser);
            setSuccess('Profile updated successfully');
            handleClose();
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Failed to update profile';
            setError(errorMessage);
        }
    };

    const formatMemberDate = (dateString) => {
        if (!dateString) return 'Not Available';

        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return 'Not Available';

            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (error) {
            return 'Not Available';
        }
    };

    if (!user) {
        return (
            <Container>
                <Typography variant="h6" align="center" sx={{ mt: 3, color: 'text.secondary' }}>
                    Please login to view your profile
                </Typography>
            </Container>
        );
    }

    return (
        <ProfileWrapper>
            <Container>
                <ProfileCard>
                    <ProfileHeader>
                        <LargeAvatar>
                            {user.name ? user.name[0].toUpperCase() : <PersonIcon />}
                        </LargeAvatar>
                        <Typography variant="h5" sx={{
                            fontWeight: 600,
                            color: '#1a1a1a',
                            mb: 0.75
                        }}>
                            {user.name}
                        </Typography>
                        <Chip
                            label={user.role === 'vendor' ? 'Vendor' : 'Customer'}
                            sx={{
                                backgroundColor: user.role === 'vendor' ? 'rgba(33, 150, 243, 0.08)' : 'rgba(156, 39, 176, 0.08)',
                                color: user.role === 'vendor' ? '#2196f3' : '#9c27b0',
                                fontWeight: 500,
                                fontSize: '0.8rem',
                                height: 24,
                                borderRadius: '6px'
                            }}
                        />
                        <Button
                            startIcon={<EditIcon fontSize="small" />}
                            onClick={handleEditClick}
                            sx={{ mt: 1.5, fontSize: '0.85rem' }}
                            variant="outlined"
                            color="primary"
                            size="small"
                        >
                            Edit Profile
                        </Button>
                    </ProfileHeader>

                    <Box sx={{ p: 2.5 }}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={4}>
                                <InfoCard>
                                    <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                                        <InfoIcon>
                                            <EmailIcon fontSize="small" />
                                        </InfoIcon>
                                        <Typography variant="subtitle2" color="text.secondary" sx={{ fontSize: '0.8rem', mb: 0.5 }}>
                                            Email Address
                                        </Typography>
                                        <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.9rem' }}>
                                            {user.email}
                                        </Typography>
                                    </CardContent>
                                </InfoCard>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <InfoCard>
                                    <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                                        <InfoIcon>
                                            <BadgeIcon fontSize="small" />
                                        </InfoIcon>
                                        <Typography variant="subtitle2" color="text.secondary" sx={{ fontSize: '0.8rem', mb: 0.5 }}>
                                            Account Type
                                        </Typography>
                                        <Typography variant="body2" sx={{
                                            fontWeight: 500,
                                            textTransform: 'capitalize',
                                            fontSize: '0.9rem'
                                        }}>
                                            {user.role}
                                        </Typography>
                                    </CardContent>
                                </InfoCard>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <InfoCard>
                                    <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                                        <InfoIcon>
                                            <CalendarTodayIcon fontSize="small" />
                                        </InfoIcon>
                                        <Typography variant="subtitle2" color="text.secondary" sx={{ fontSize: '0.8rem', mb: 0.5 }}>
                                            Member Since
                                        </Typography>
                                        <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.9rem' }}>
                                            {formatMemberDate(user.createdAt)}
                                        </Typography>
                                    </CardContent>
                                </InfoCard>
                            </Grid>
                            {(user.phone || user.address?.street || user.secondaryEmail) && (
                                <>
                                    {user.phone && (
                                        <Grid item xs={12} md={4}>
                                            <InfoCard>
                                                <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                                                    <InfoIcon>
                                                        <PhoneIcon fontSize="small" />
                                                    </InfoIcon>
                                                    <Typography variant="subtitle2" color="text.secondary" sx={{ fontSize: '0.8rem', mb: 0.5 }}>
                                                        Phone Number
                                                    </Typography>
                                                    <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.9rem' }}>
                                                        {user.phone}
                                                    </Typography>
                                                </CardContent>
                                            </InfoCard>
                                        </Grid>
                                    )}
                                    {user.address?.street && (
                                        <Grid item xs={12} md={4}>
                                            <InfoCard>
                                                <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                                                    <InfoIcon>
                                                        <LocationOnIcon fontSize="small" />
                                                    </InfoIcon>
                                                    <Typography variant="subtitle2" color="text.secondary" sx={{ fontSize: '0.8rem', mb: 0.5 }}>
                                                        Address
                                                    </Typography>
                                                    <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.9rem' }}>
                                                        {user.address.street}
                                                    </Typography>
                                                </CardContent>
                                            </InfoCard>
                                        </Grid>
                                    )}
                                    {user.secondaryEmail && (
                                        <Grid item xs={12} md={4}>
                                            <InfoCard>
                                                <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                                                    <InfoIcon>
                                                        <EmailIcon fontSize="small" />
                                                    </InfoIcon>
                                                    <Typography variant="subtitle2" color="text.secondary" sx={{ fontSize: '0.8rem', mb: 0.5 }}>
                                                        Secondary Email
                                                    </Typography>
                                                    <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.9rem' }}>
                                                        {user.secondaryEmail}
                                                    </Typography>
                                                </CardContent>
                                            </InfoCard>
                                        </Grid>
                                    )}
                                </>
                            )}
                        </Grid>
                    </Box>
                </ProfileCard>
            </Container>

            {/* Edit Profile Dialog */}
            <Dialog open={openDialog} onClose={handleClose} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontSize: '1.1rem', pb: 1 }}>Edit Profile</DialogTitle>
                <DialogContent sx={{ pt: '12px !important' }}>
                    <TextField
                        fullWidth
                        label="Name"
                        name="name"
                        value={editData.name}
                        onChange={handleChange}
                        margin="dense"
                        required
                        size="small"
                        error={!editData.name.trim() || !/^[a-zA-Z\s]{2,50}$/.test(editData.name.trim())}
                        helperText={
                            !editData.name.trim()
                                ? 'Name is required'
                                : !/^[a-zA-Z\s]{2,50}$/.test(editData.name.trim())
                                    ? 'Name must be between 2 and 50 characters and contain only letters and spaces'
                                    : ''
                        }
                    />
                    <TextField
                        fullWidth
                        label="Phone Number"
                        name="phone"
                        value={editData.phone}
                        onChange={handleChange}
                        margin="dense"
                        size="small"
                        placeholder="Enter 10 digit phone number"
                        error={editData.phone.trim() && !/^\d{10}$/.test(editData.phone.trim())}
                        helperText={
                            editData.phone.trim() && !/^\d{10}$/.test(editData.phone.trim())
                                ? 'Phone number must be exactly 10 digits'
                                : ''
                        }
                    />
                    <TextField
                        fullWidth
                        label="Address"
                        name="address"
                        value={editData.address}
                        onChange={handleChange}
                        margin="dense"
                        size="small"
                        multiline
                        rows={2}
                        placeholder="Enter your address (5-200 characters)"
                        error={
                            editData.address.trim() &&
                            (editData.address.trim().length < 5 || editData.address.trim().length > 200)
                        }
                        helperText={
                            editData.address.trim() &&
                                (editData.address.trim().length < 5 || editData.address.trim().length > 200)
                                ? 'Address must be between 5 and 200 characters'
                                : ''
                        }
                    />
                    <TextField
                        fullWidth
                        label="Secondary Email"
                        name="secondaryEmail"
                        type="email"
                        value={editData.secondaryEmail}
                        onChange={handleChange}
                        margin="dense"
                        size="small"
                        placeholder="Optional secondary email"
                        error={
                            editData.secondaryEmail.trim() && (
                                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editData.secondaryEmail.trim()) ||
                                editData.secondaryEmail.trim().toLowerCase() === user.email.toLowerCase()
                            )
                        }
                        helperText={
                            editData.secondaryEmail.trim() &&
                                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editData.secondaryEmail.trim())
                                ? 'Invalid email format'
                                : editData.secondaryEmail.trim().toLowerCase() === user.email.toLowerCase()
                                    ? 'Secondary email cannot be the same as your primary email'
                                    : ''
                        }
                    />
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={handleClose} size="small">Cancel</Button>
                    <Button
                        onClick={handleSubmit}
                        variant="contained"
                        color="primary"
                        size="small"
                    >
                        Save Changes
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={!!error || !!success}
                autoHideDuration={5000}
                onClose={() => {
                    setError('');
                    setSuccess('');
                }}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert
                    severity={error ? 'error' : 'success'}
                    onClose={() => {
                        setError('');
                        setSuccess('');
                    }}
                    variant="filled"
                    sx={{ width: '100%' }}
                >
                    {error || success}
                </Alert>
            </Snackbar>
        </ProfileWrapper>
    );
};

export default Profile; 