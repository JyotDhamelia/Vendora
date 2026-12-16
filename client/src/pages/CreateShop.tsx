import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  FormControlLabel,
  Checkbox,
  Link,
  Alert,
  CircularProgress,
  IconButton,
  Divider
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ShopFormSchema } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import { useAppSelector } from '../store/hooks';
import { FieldErrors, validateWithSchema } from '../utils/validateForm';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import StorefrontIcon from '@mui/icons-material/Storefront';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const CreateShop: React.FC = () => {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<Record<string, unknown>>>({});
  const [success, setSuccess] = useState('');
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    shopName: '',
    description: '',
    businessAddress: '',
    shopMobileNumber: '',
    email: '',
    socialMedia: [{ platform: '', url: '' }],
    termsAccepted: false
  });

  useEffect(() => {
    if (!user || user.role !== 'vendor') {
      navigate('/');
      return;
    }

    const checkExistingShop = async () => {
      try {
        const response = await axiosClient.get('/api/shops/my-shop');
        if (response.data) {
          setError('You already have a shop. Redirecting...');
          setTimeout(() => {
            navigate('/my-shop');
          }, 1500);
        }
      } catch {
        // 404 means no shop yet
      }
    };

    checkExistingShop();
  }, [user, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    const type = e.target.type;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfilePicture(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSocialMediaChange = (index: number, field: 'platform' | 'url', value: string) => {
    const updated = [...formData.socialMedia];
    updated[index][field] = value;
    setFormData((prev) => ({ ...prev, socialMedia: updated }));
  };

  const addSocialMediaField = () => {
    setFormData((prev) => ({
      ...prev,
      socialMedia: [...prev.socialMedia, { platform: '', url: '' }]
    }));
  };

  const removeSocialMediaField = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      socialMedia: prev.socialMedia.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.termsAccepted) {
      setError('You must accept the terms and conditions');
      return;
    }

    const validation = validateWithSchema(ShopFormSchema, {
      shopName: formData.shopName,
      description: formData.description,
      businessAddress: formData.businessAddress,
      phoneNumber: formData.shopMobileNumber,
      email: formData.email
    });

    if (!validation.success) {
      setFieldErrors(validation.errors);
      setError('Please fix the highlighted validation errors.');
      return;
    }

    setLoading(true);
    try {
      const submitData = new FormData();
      submitData.append('shopName', validation.data.shopName);
      submitData.append('description', validation.data.description);
      submitData.append('businessAddress', validation.data.businessAddress);
      submitData.append('shopMobileNumber', validation.data.phoneNumber);
      submitData.append('phoneNumber', validation.data.phoneNumber);
      submitData.append('email', validation.data.email);
      submitData.append(
        'socialMediaLinks',
        JSON.stringify(formData.socialMedia.filter((s) => s.platform.trim() !== ''))
      );
      if (profilePicture) {
        submitData.append('profilePicture', profilePicture);
      }

      await axiosClient.post('/api/shops', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setSuccess('Shop created successfully! Redirecting...');
      setTimeout(() => {
        navigate('/my-shop');
      }, 1500);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Error creating shop. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      <Box sx={{ py: 2, backgroundColor: 'white', borderBottom: '1px solid #eaeaea' }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button
              onClick={() => navigate('/')}
              startIcon={<ArrowBackIcon />}
              color="inherit"
              size="small"
            >
              Back
            </Button>
            <Typography variant="h6" component="h1" fontWeight={600}>
              Create Your Shop
            </Typography>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ py: 4 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 4 },
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
            <StorefrontIcon color="primary" />
            <Typography variant="h5" fontWeight={700}>
              Shop Details
            </Typography>
          </Box>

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

          <form onSubmit={handleSubmit} noValidate>
            <Grid container spacing={2.5}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Shop Name"
                  name="shopName"
                  value={formData.shopName}
                  onChange={handleChange}
                  error={!!fieldErrors.shopName}
                  helperText={fieldErrors.shopName}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Shop Description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  error={!!fieldErrors.description}
                  helperText={fieldErrors.description}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Business Address"
                  name="businessAddress"
                  value={formData.businessAddress}
                  onChange={handleChange}
                  error={!!fieldErrors.businessAddress}
                  helperText={fieldErrors.businessAddress}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Shop Phone Number (10 digits)"
                  name="shopMobileNumber"
                  value={formData.shopMobileNumber}
                  onChange={handleChange}
                  error={!!fieldErrors.phoneNumber}
                  helperText={fieldErrors.phoneNumber}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="email"
                  label="Shop Email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  error={!!fieldErrors.email}
                  helperText={fieldErrors.email}
                  required
                />
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2" gutterBottom>
                  Shop Logo / Profile Picture
                </Typography>
                <Button variant="outlined" component="label" startIcon={<CloudUploadIcon />}>
                  Upload Logo
                  <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                </Button>
                {previewUrl && (
                  <Box sx={{ mt: 2 }}>
                    <Box
                      component="img"
                      src={previewUrl}
                      alt="Shop preview"
                      sx={{ maxHeight: 160, borderRadius: 2, objectFit: 'cover' }}
                    />
                  </Box>
                )}
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 1 }} />
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 1.5
                  }}
                >
                  <Typography variant="subtitle2">Social Media Links (Optional)</Typography>
                  <Button size="small" startIcon={<AddIcon />} onClick={addSocialMediaField}>
                    Add Link
                  </Button>
                </Box>
                {formData.socialMedia.map((social, idx) => (
                  <Box key={idx} sx={{ display: 'flex', gap: 1, mb: 1.5, alignItems: 'center' }}>
                    <TextField
                      size="small"
                      label="Platform"
                      placeholder="instagram"
                      value={social.platform}
                      onChange={(e) => handleSocialMediaChange(idx, 'platform', e.target.value)}
                      sx={{ width: '35%' }}
                    />
                    <TextField
                      size="small"
                      label="URL"
                      placeholder="https://..."
                      value={social.url}
                      onChange={(e) => handleSocialMediaChange(idx, 'url', e.target.value)}
                      sx={{ flex: 1 }}
                    />
                    {formData.socialMedia.length > 1 && (
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => removeSocialMediaField(idx)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    )}
                  </Box>
                ))}
              </Grid>

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      name="termsAccepted"
                      checked={formData.termsAccepted}
                      onChange={handleChange}
                    />
                  }
                  label={
                    <Typography variant="body2">
                      I agree to the{' '}
                      <Link href="/terms" underline="hover">
                        Terms & Conditions
                      </Link>
                    </Typography>
                  }
                />
              </Grid>

              <Grid item xs={12}>
                <Button type="submit" variant="contained" size="large" fullWidth disabled={loading}>
                  {loading ? <CircularProgress size={22} color="inherit" /> : 'Create Shop'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Container>
    </Box>
  );
};

export default CreateShop;
