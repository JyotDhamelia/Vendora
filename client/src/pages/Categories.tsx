import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActionArea,
  Box,
  CircularProgress,
  Alert
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Category } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import { getMediaUrl } from '../utils/mediaUrl';

const Categories: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await axiosClient.get<Category[]>('/api/categories');
        setCategories(response.data);
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Failed to load categories';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading) {
    return (
      <Container sx={{ py: 3, textAlign: 'center' }}>
        <CircularProgress size={40} />
        <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
          Loading categories...
        </Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Box sx={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      <Box sx={{ py: 2, backgroundColor: 'white', borderBottom: '1px solid #eaeaea' }}>
        <Container maxWidth="lg">
          <Typography variant="h6" component="h1" sx={{ fontWeight: 600 }}>
            All Categories
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: 3, px: { xs: 1.5, sm: 3, md: 4 } }}>
        {categories.length === 0 ? (
          <Alert severity="info">No categories available right now.</Alert>
        ) : (
          <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
            {categories.map((category) => (
              <Grid item xs={6} sm={4} md={3} key={category._id}>
                <Card sx={{ height: '100%', borderRadius: 2, overflow: 'hidden' }}>
                  <CardActionArea
                    onClick={() => navigate(`/products?category=${category._id}`)}
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'stretch'
                    }}
                  >
                    <CardMedia
                      component="img"
                      height="180"
                      image={getMediaUrl(category.image)}
                      alt={category.name}
                      sx={{ objectFit: 'cover' }}
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                        {category.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {category.description}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </Box>
  );
};

export default Categories;
