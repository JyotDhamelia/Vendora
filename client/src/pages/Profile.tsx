import React, { useState } from 'react';
import {
  Container,
  Typography,
  Avatar,
  Box,
  Chip,
  Grid,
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
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import BadgeIcon from '@mui/icons-material/Badge';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import EditIcon from '@mui/icons-material/Edit';
import { AuthUser } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loginSuccess } from '../store/slices/authSlice';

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
  overflow: 'hidden'
}));

const HeaderSection = styled(Box)(({ theme }) => ({
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
  padding: theme.spacing(3, 2),
  color: 'white',
  textAlign: 'center',
  position: 'relative'
}));

const InfoCard = styled(Card)(({ theme }) => ({
  height: '100%',
  borderRadius: theme.spacing(1.5),
  boxShadow: '0 1px 8px rgba(0,0,0,0.03)',
  border: '1px solid rgba(0,0,0,0.06)'
}));

const Profile: React.FC = () => {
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

  return (
    <ProfileWrapper>
      <Container maxWidth="lg">
        <ProfileCard>
          <HeaderSection>
            <Avatar
              sx={{
                width: 84,
                height: 84,
                mx: 'auto',
                mb: 1.5,
                bgcolor: 'rgba(255,255,255,0.2)',
                fontSize: '2rem',
                fontWeight: 700
              }}
            >
              {user.name ? user.name[0].toUpperCase() : 'U'}
            </Avatar>
            <Typography variant="h5" fontWeight={700}>
              {user.name}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9, mb: 1.5 }}>
              {user.email}
            </Typography>
            <Chip
              label={user.role ? user.role.toUpperCase() : 'CUSTOMER'}
              size="small"
              sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 600 }}
            />
            <Box sx={{ mt: 2 }}>
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={handleEditClick}
                sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.6)' }}
              >
                Edit Profile
              </Button>
            </Box>
          </HeaderSection>

          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
                <InfoCard>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <PersonIcon color="primary" fontSize="small" />
                      <Typography variant="caption" color="text.secondary">
                        Full Name
                      </Typography>
                    </Box>
                    <Typography variant="body1" fontWeight={600}>
                      {user.name}
                    </Typography>
                  </CardContent>
                </InfoCard>
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <InfoCard>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <EmailIcon color="primary" fontSize="small" />
                      <Typography variant="caption" color="text.secondary">
                        Primary Email
                      </Typography>
                    </Box>
                    <Typography variant="body1" fontWeight={600} sx={{ wordBreak: 'break-all' }}>
                      {user.email}
                    </Typography>
                  </CardContent>
                </InfoCard>
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <InfoCard>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <PhoneIcon color="primary" fontSize="small" />
                      <Typography variant="caption" color="text.secondary">
                        Phone
                      </Typography>
                    </Box>
                    <Typography variant="body1" fontWeight={600}>
                      {user.phone || 'Not provided'}
                    </Typography>
                  </CardContent>
                </InfoCard>
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <InfoCard>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <LocationOnIcon color="primary" fontSize="small" />
                      <Typography variant="caption" color="text.secondary">
                        Address
                      </Typography>
                    </Box>
                    <Typography variant="body1" fontWeight={600}>
                      {user.address?.street || 'Not provided'}
                    </Typography>
                  </CardContent>
                </InfoCard>
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <InfoCard>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <BadgeIcon color="primary" fontSize="small" />
                      <Typography variant="caption" color="text.secondary">
                        Account Role
                      </Typography>
                    </Box>
                    <Typography
                      variant="body1"
                      fontWeight={600}
                      sx={{ textTransform: 'capitalize' }}
                    >
                      {user.role || 'Customer'}
                    </Typography>
                  </CardContent>
                </InfoCard>
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <InfoCard>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <CalendarTodayIcon color="primary" fontSize="small" />
                      <Typography variant="caption" color="text.secondary">
                        Member Since
                      </Typography>
                    </Box>
                    <Typography variant="body1" fontWeight={600}>
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Active'}
                    </Typography>
                  </CardContent>
                </InfoCard>
              </Grid>
            </Grid>
          </CardContent>
        </ProfileCard>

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
    </ProfileWrapper>
  );
};

export default Profile;
