import React from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Box,
  Alert
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Category } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import SmoothImage from '../components/common/SmoothImage';
import PageHeader from '../components/layout/PageHeader';
import { CategoryGridSkeleton } from '../components/common/PageSkeletons';
import { getMediaUrl } from '../utils/mediaUrl';

const Categories: React.FC = () => {
  const navigate = useNavigate();

  const {
    data: categories = [],
    isLoading,
    error
  } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await axiosClient.get<Category[]>('/api/categories')).data,
    staleTime: 10 * 60 * 1000
  });

  const errorMessage =
    (error as { response?: { data?: { message?: string } } } | null)?.response?.data?.message ||
    (error ? 'Failed to load categories' : '');

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh' }}>
      <PageHeader
        title="All Categories"
        subtitle="Browse products organized by department and specialty"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Categories' }]}
        maxWidth="xl"
      />

      <Container maxWidth="xl" sx={{ py: 3, px: { xs: 2, sm: 3, md: 4 } }}>
        {errorMessage ? (
          <Alert severity="error">{errorMessage}</Alert>
        ) : isLoading ? (
          <CategoryGridSkeleton count={8} />
        ) : categories.length === 0 ? (
          <Alert severity="info">No categories available right now.</Alert>
        ) : (
          <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
            {categories.map((category) => (
              <Grid item xs={6} sm={4} md={3} key={category._id}>
                <Card
                  sx={{
                    height: '100%',
                    borderRadius: 2,
                    overflow: 'hidden',
                    transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 8px 20px rgba(0,0,0,0.08)'
                    }
                  }}
                >
                  <CardActionArea
                    onClick={() => navigate(`/products?category=${category._id}`)}
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'stretch'
                    }}
                  >
                    <SmoothImage
                      src={getMediaUrl(category.image)}
                      alt={category.name}
                      height={180}
                      hoverZoom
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
