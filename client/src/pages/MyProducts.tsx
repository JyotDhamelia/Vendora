import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Grid,
  Box,
  Card,
  CardMedia,
  CardContent,
  Button,
  Chip,
  CircularProgress,
  Alert,
  Snackbar,
  Paper,
  IconButton,
  Tooltip,
  CardActions,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  SelectChangeEvent
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Visibility as VisibilityIcon,
  ToggleOn as ActiveIcon,
  ToggleOff as InactiveIcon,
  ArrowBack as ArrowBackIcon,
  AutoAwesome as AutoAwesomeIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { Product } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import { useAppSelector } from '../store/hooks';
import formatCurrency from '../utils/formatCurrency';
import { getMediaUrl } from '../utils/mediaUrl';
import { useAIStatus } from '../hooks/useAIStatus';
import AIDescriptionDialog from '../components/AIDescriptionDialog';

const PRODUCT_CATEGORIES = [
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

const MyProducts: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAppSelector((state) => state.auth);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success'
  });
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: '',
    isActive: true
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [aiDialogOpen, setAiDialogOpen] = useState(false);
  const { status: aiStatus } = useAIStatus();

  const fetchVendorProducts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axiosClient.get<Product[]>('/api/products/vendor/products');
      setProducts(response.data);
    } catch {
      setError('Failed to load your products. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/login');
        return;
      }
      if (user.role !== 'vendor') {
        navigate('/');
        return;
      }
      fetchVendorProducts();
    }
  }, [user, authLoading, navigate, fetchVendorProducts]);

  const handleOpenEdit = (product: Product) => {
    setSelectedProduct(product);
    setEditFormData({
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      category: product.category,
      isActive: product.isActive
    });
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async () => {
    if (!selectedProduct) return;
    try {
      setFormSubmitting(true);
      const response = await axiosClient.put<{ product: Product }>(
        `/api/products/${selectedProduct._id}`,
        {
          name: editFormData.name,
          description: editFormData.description,
          price: Number(editFormData.price),
          stock: Number(editFormData.stock),
          category: editFormData.category,
          isActive: editFormData.isActive
        }
      );

      setProducts((prev) =>
        prev.map((p) => (p._id === selectedProduct._id ? response.data.product : p))
      );
      setEditDialogOpen(false);
      setNotification({ open: true, message: 'Product updated successfully', severity: 'success' });
    } catch {
      setNotification({ open: true, message: 'Failed to update product', severity: 'error' });
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleToggleStatus = async (product: Product) => {
    try {
      const response = await axiosClient.patch<{ product: Product }>(
        `/api/products/${product._id}/toggle-status`,
        { isActive: !product.isActive }
      );
      setProducts((prev) => prev.map((p) => (p._id === product._id ? response.data.product : p)));
    } catch {
      setNotification({ open: true, message: 'Failed to update status', severity: 'error' });
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await axiosClient.delete(`/api/products/${productId}`);
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      setNotification({ open: true, message: 'Product deleted', severity: 'success' });
    } catch {
      setNotification({ open: true, message: 'Failed to delete product', severity: 'error' });
    }
  };

  if (loading || authLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 6, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Box sx={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      <Box sx={{ py: 2, backgroundColor: 'white', borderBottom: '1px solid #eaeaea' }}>
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button
                onClick={() => navigate('/my-shop')}
                startIcon={<ArrowBackIcon />}
                color="inherit"
                size="small"
              >
                Back
              </Button>
              <Typography variant="h6" component="h1" sx={{ fontWeight: 600 }}>
                My Products
              </Typography>
            </Box>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/add-product')}
              size="small"
              sx={{ borderRadius: 1, whiteSpace: 'nowrap' }}
            >
              Add Product
            </Button>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {products.length === 0 ? (
          <Paper elevation={1} sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              You haven't added any products yet
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Start selling by adding your first product to your shop.
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/add-product')}
              size="small"
            >
              Add Your First Product
            </Button>
          </Paper>
        ) : (
          <Grid container spacing={2.5}>
            {products.map((product) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={product._id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <Box sx={{ position: 'relative' }}>
                    <CardMedia
                      component="img"
                      height={160}
                      image={getMediaUrl(
                        product.image,
                        'https://via.placeholder.com/300x200?text=No+Image'
                      )}
                      alt={product.name}
                      sx={{ objectFit: 'cover' }}
                    />
                    <Box sx={{ position: 'absolute', top: 8, right: 8 }}>
                      <Chip
                        label={product.isActive ? 'Active' : 'Inactive'}
                        color={product.isActive ? 'success' : 'default'}
                        size="small"
                      />
                    </Box>
                  </Box>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="subtitle1" fontWeight={700} noWrap>
                      {product.name}
                    </Typography>
                    <Typography variant="body2" color="primary" fontWeight={700} sx={{ my: 0.5 }}>
                      {formatCurrency(product.price)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Stock: {product.stock} • {product.category}
                    </Typography>
                  </CardContent>
                  <CardActions sx={{ justifyContent: 'space-between', px: 1.5, pb: 1.5 }}>
                    <Tooltip title="View">
                      <IconButton size="small" onClick={() => navigate(`/product/${product._id}`)}>
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton size="small" onClick={() => handleOpenEdit(product)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={product.isActive ? 'Deactivate' : 'Activate'}>
                      <IconButton size="small" onClick={() => handleToggleStatus(product)}>
                        {product.isActive ? (
                          <ActiveIcon color="success" fontSize="small" />
                        ) : (
                          <InactiveIcon fontSize="small" />
                        )}
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteProduct(product._id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      <Dialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Edit Product
          {aiStatus.description && (
            <Button
              size="small"
              variant="outlined"
              startIcon={<AutoAwesomeIcon />}
              onClick={() => setAiDialogOpen(true)}
            >
              Generate with AI
            </Button>
          )}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Product Name"
            value={editFormData.name}
            onChange={(e) => setEditFormData((prev) => ({ ...prev, name: e.target.value }))}
            margin="normal"
          />
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Description"
            value={editFormData.description}
            onChange={(e) => setEditFormData((prev) => ({ ...prev, description: e.target.value }))}
            margin="normal"
          />
          <TextField
            fullWidth
            type="number"
            label="Price"
            value={editFormData.price}
            onChange={(e) => setEditFormData((prev) => ({ ...prev, price: e.target.value }))}
            margin="normal"
            InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
          />
          <TextField
            fullWidth
            type="number"
            label="Stock"
            value={editFormData.stock}
            onChange={(e) => setEditFormData((prev) => ({ ...prev, stock: e.target.value }))}
            margin="normal"
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Category</InputLabel>
            <Select
              value={editFormData.category}
              label="Category"
              onChange={(e: SelectChangeEvent) =>
                setEditFormData((prev) => ({ ...prev, category: e.target.value }))
              }
            >
              {PRODUCT_CATEGORIES.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleEditSubmit} variant="contained" disabled={formSubmitting}>
            {formSubmitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      <AIDescriptionDialog
        open={aiDialogOpen}
        onClose={() => setAiDialogOpen(false)}
        currentCategory={editFormData.category}
        imageUrl={selectedProduct?.image}
        onApplyFields={(fields) =>
          setEditFormData((prev) => ({
            ...prev,
            ...(fields.name !== undefined ? { name: fields.name } : {}),
            ...(fields.description !== undefined ? { description: fields.description } : {}),
            ...(fields.category !== undefined ? { category: fields.category } : {})
          }))
        }
      />

      <Snackbar
        open={notification.open}
        autoHideDuration={3000}
        onClose={() => setNotification((prev) => ({ ...prev, open: false }))}
      >
        <Alert
          onClose={() => setNotification((prev) => ({ ...prev, open: false }))}
          severity={notification.severity}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default MyProducts;
