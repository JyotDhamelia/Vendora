import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Avatar,
  Box,
  Chip,
  Grid,
  Paper,
  Divider,
  Stack,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import BadgeIcon from '@mui/icons-material/Badge';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import EditIcon from '@mui/icons-material/Edit';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import StorefrontIcon from '@mui/icons-material/Storefront';
import { AuthUser } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loginSuccess } from '../store/slices/authSlice';
import PageHeader from '../components/layout/PageHeader';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [openDialog, setOpenDialog] = useState(false);
  const [editData, setEditData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address?.street || '',
    secondaryEmail: user?.secondaryEmail || ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!user) return null;

  const handleEditClick = () => {
    setEditData({
      name: user.name || '',
      phone: user.phone || '',
      address: user.address?.street || '',
      secondaryEmail: user.secondaryEmail || ''
    });
    setOpenDialog(true);
  };

  const handleClose = () => {
    setOpenDialog(false);
    setError('');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      if (!editData.name.trim() || !/^[a-zA-Z\s]{2,50}$/.test(editData.name.trim())) {
        setError('Name must be between 2 and 50 characters and contain only letters and spaces');
        return;
      }

      if (editData.phone.trim() && !/^\d{10}$/.test(editData.phone.trim())) {
        setError('Phone number must be exactly 10 digits');
        return;
      }

      if (
        editData.address.trim() &&
        (editData.address.trim().length < 5 || editData.address.trim().length > 200)
      ) {
        setError('Address must be between 5 and 200 characters');
        return;
      }

      if (editData.secondaryEmail.trim()) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editData.secondaryEmail.trim())) {
          setError('Invalid secondary email format');
          return;
        }
        if (editData.secondaryEmail.trim().toLowerCase() === user.email.toLowerCase()) {
          setError('Secondary email cannot be the same as your primary email');
          return;
        }
      }

      const response = await axiosClient.put<Omit<AuthUser, 'token'>>('/api/users/profile', {
        name: editData.name.trim(),
        phone: editData.phone.trim(),
        address: editData.address.trim(),
        secondaryEmail: editData.secondaryEmail.trim()
      });

      dispatch(
        loginSuccess({
          ...response.data,
          token: user.token
        })
      );

      setSuccess('Profile updated successfully');
      setOpenDialog(false);
      setError('');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to update profile';
      setError(msg);
    }
  };

  const infoRows = [
    { icon: <PersonIcon fontSize="small" color="primary" />, label: 'Full Name', value: user.name },
    {
      icon: <EmailIcon fontSize="small" color="primary" />,
      label: 'Primary Email',
      value: user.email
    },
    {
      icon: <PhoneIcon fontSize="small" color="primary" />,
      label: 'Phone Number',
      value: user.phone || 'Not provided'
    },
    {
      icon: <LocationOnIcon fontSize="small" color="primary" />,
      label: 'Street Address',
      value: user.address?.street || 'Not provided'
    },
    {
      icon: <EmailIcon fontSize="small" color="primary" />,
      label: 'Secondary Email',
      value: user.secondaryEmail || 'Not provided'
    },
    {
      icon: <BadgeIcon fontSize="small" color="primary" />,
      label: 'Account Role',
      value: user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Customer'
    },
    {
      icon: <CalendarTodayIcon fontSize="small" color="primary" />,
      label: 'Member Since',
      value: user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Active'
    }
  ];

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh' }}>
      <PageHeader
        title="My Profile"
        subtitle="Manage your personal details, contact info, and account settings"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Profile' }]}
        maxWidth="lg"
        action={
          <Button
            variant="contained"
            size="small"
            startIcon={<EditIcon />}
            onClick={handleEditClick}
          >
            Edit Profile
          </Button>
        }
      />

      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 }, px: { xs: 2, sm: 3, md: 4 } }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                textAlign: 'center',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Avatar
                sx={{
                  width: 88,
                  height: 88,
                  mb: 2,
                  bgcolor: 'primary.main',
                  fontSize: '2rem',
                  fontWeight: 700
                }}
              >
                {user.name ? user.name[0].toUpperCase() : 'U'}
              </Avatar>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                {user.name}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 1.5, wordBreak: 'break-all' }}
              >
                {user.email}
              </Typography>
              <Chip
                label={user.role ? user.role.toUpperCase() : 'CUSTOMER'}
                color="primary"
                variant="outlined"
                size="small"
                sx={{ fontWeight: 600, mb: 2.5 }}
              />

              <Divider sx={{ width: '100%', mb: 2.5 }} />

              <Stack spacing={1} sx={{ width: '100%' }}>
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  startIcon={<ReceiptLongIcon />}
                  onClick={() => navigate('/orders')}
                >
                  My Orders
                </Button>
                {user.role === 'vendor' && (
                  <Button
                    variant="outlined"
                    size="small"
                    fullWidth
                    startIcon={<StorefrontIcon />}
                    onClick={() => navigate('/my-shop')}
                  >
                    Vendor Dashboard
                  </Button>
                )}
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={8}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, sm: 3.5 },
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                height: '100%'
              }}
            >
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2.5 }}>
                Account & Contact Details
              </Typography>
              <Grid container spacing={2.5}>
                {infoRows.map((row) => (
                  <Grid item xs={12} sm={6} key={row.label}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: '#F8FAFC',
                        border: '1px solid',
                        borderColor: 'divider',
                        height: '100%'
                      }}
                    >
                      <Stack direction="row" alignItems="center" gap={1} sx={{ mb: 0.75 }}>
                        {row.icon}
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                          {row.label}
                        </Typography>
                      </Stack>
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        color={row.value === 'Not provided' ? 'text.secondary' : 'text.primary'}
                        sx={{ wordBreak: 'break-word' }}
                      >
                        {row.value}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>
        </Grid>

        <Dialog open={openDialog} onClose={handleClose} maxWidth="sm" fullWidth>
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogContent>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            <TextField
              fullWidth
              label="Full Name"
              name="name"
              value={editData.name}
              onChange={handleChange}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Phone (10 digits)"
              name="phone"
              value={editData.phone}
              onChange={handleChange}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Street Address"
              name="address"
              value={editData.address}
              onChange={handleChange}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Secondary Email"
              name="secondaryEmail"
              value={editData.secondaryEmail}
              onChange={handleChange}
              margin="normal"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button onClick={handleSubmit} variant="contained">
              Save Changes
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar open={!!success} autoHideDuration={3000} onClose={() => setSuccess('')}>
          <Alert severity="success" onClose={() => setSuccess('')}>
            {success}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};

export default Profile;
