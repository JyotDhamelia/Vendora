import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  TextField,
  Button,
  Grid,
  MenuItem,
  InputAdornment,
  CircularProgress,
  Alert,
  Snackbar,
  Divider
} from '@mui/material';
import {
  PhotoCamera as PhotoCameraIcon,
  CloudUpload as CloudUploadIcon,
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  AutoAwesome as AutoAwesomeIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { ProductFormSchema } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import { useAppSelector } from '../store/hooks';
import { FieldErrors, validateWithSchema } from '../utils/validateForm';
import { useAIStatus } from '../hooks/useAIStatus';
import AIDescriptionDialog from '../components/AIDescriptionDialog';

const categories = [
  'Electronics',
  'Fashion',
  'Home & Kitchen',
  'Watches & Accessories',
  'Sports & Fitness',
  'Books & Stationery',
  'Furniture',
  'Beauty',
  'Toys',
  'Jewelry',
  'Automotive',
  'Garden',
  'Health'
];

const AddProduct: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAppSelector((state) => state.auth);
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    price: string;
    category: string;
    stock: string;
    image: File | null;
  }>({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    image: null
  });
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiDialogOpen, setAiDialogOpen] = useState(false);
  const { status: aiStatus } = useAIStatus();
  const [errors, setErrors] = useState<FieldErrors<Record<string, unknown>>>({});
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success'
  });

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/login');
      } else if (user.role !== 'vendor') {
        navigate('/');
      }
    }
  }, [user, authLoading, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, image: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(typeof reader.result === 'string' ? reader.result : null);
      };
      reader.readAsDataURL(file);
      setErrors((prev) => ({ ...prev, image: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validateWithSchema(ProductFormSchema, {
      name: formData.name,
      description: formData.description,
      price: formData.price,
      category: formData.category,
      stock: formData.stock
    });

    if (!validation.success) {
      setErrors(validation.errors);
      return;
    }

    if (!formData.image) {
      setErrors({ image: 'Product image is required' });
      return;
    }

    try {
      setLoading(true);
      const productData = new FormData();
      productData.append('name', validation.data.name);
      productData.append('description', validation.data.description);
      productData.append('price', String(validation.data.price));
      productData.append('category', validation.data.category);
      productData.append('stock', String(validation.data.stock));
      productData.append('image', formData.image);

      await axiosClient.post('/api/products', productData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setNotification({
        open: true,
        message: 'Product added successfully!',
        severity: 'success'
      });

      setTimeout(() => {
        navigate('/my-products');
      }, 1500);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to add product';
      setNotification({ open: true, message: msg, severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <Container maxWidth="md" sx={{ py: 3, textAlign: 'center' }}>
        <CircularProgress size={40} />
      </Container>
    );
  }

  return (
    <Box sx={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      <Box sx={{ py: 2, backgroundColor: 'white', borderBottom: '1px solid #eaeaea' }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
              <Button
                onClick={() => navigate('/my-products')}
                startIcon={<ArrowBackIcon />}
                color="inherit"
                size="small"
              >
                Back
              </Button>
              <Typography variant="h6" component="h1" sx={{ fontWeight: 600 }}>
                Add New Product
              </Typography>
            </Box>
            {aiStatus.description && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<AutoAwesomeIcon />}
                onClick={() => setAiDialogOpen(true)}
              >
                Generate with AI
              </Button>
            )}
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
          <form onSubmit={handleSubmit} noValidate>
            <Grid container spacing={2.5}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Product Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  error={!!errors.name}
                  helperText={errors.name}
                  required
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  error={!!errors.description}
                  helperText={errors.description}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Price"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  error={!!errors.price}
                  helperText={errors.price}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>
                  }}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Stock Quantity"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  error={!!errors.stock}
                  helperText={errors.stock}
                  required
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  select
                  label="Category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  error={!!errors.category}
                  helperText={errors.category}
                  required
                >
                  {categories.map((cat) => (
                    <MenuItem key={cat} value={cat}>
                      {cat}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2" gutterBottom>
                  Product Image *
                </Typography>
                <Button variant="outlined" component="label" startIcon={<CloudUploadIcon />}>
                  Choose Image
                  <input type="file" hidden accept="image/*" onChange={handleImageChange} />
                </Button>
                {errors.image && (
                  <Alert severity="error" sx={{ mt: 1.5 }}>
                    {errors.image}
                  </Alert>
                )}
                {preview && (
                  <Box sx={{ mt: 2 }}>
                    <Box
                      component="img"
                      src={preview}
                      alt="Product preview"
                      sx={{ maxHeight: 220, borderRadius: 2, objectFit: 'cover' }}
                    />
                  </Box>
                )}
                {!preview && (
                  <Box
                    sx={{
                      mt: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      color: 'text.secondary'
                    }}
                  >
                    <PhotoCameraIcon fontSize="small" />
                    <Typography variant="caption">PNG, JPG, JPEG, or WEBP up to 5MB</Typography>
                  </Box>
                )}
              </Grid>

              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={loading}
                  startIcon={
                    loading ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />
                  }
                >
                  {loading ? 'Adding Product...' : 'Add Product'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Container>

      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={() => setNotification((prev) => ({ ...prev, open: false }))}
      >
        <Alert
          onClose={() => setNotification((prev) => ({ ...prev, open: false }))}
          severity={notification.severity}
        >
          {notification.message}
        </Alert>
      </Snackbar>
      <AIDescriptionDialog
        open={aiDialogOpen}
        onClose={() => setAiDialogOpen(false)}
        currentCategory={formData.category}
        imageFile={formData.image}
        onApplyFields={(fields) =>
          setFormData((prev) => ({
            ...prev,
            ...(fields.name !== undefined ? { name: fields.name } : {}),
            ...(fields.description !== undefined ? { description: fields.description } : {}),
            ...(fields.category !== undefined ? { category: fields.category } : {})
          }))
        }
      />
    </Box>
  );
};

export default AddProduct;
