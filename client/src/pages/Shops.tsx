import React, { useMemo, useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Box,
  Rating,
  Alert,
  TextField,
  InputAdornment
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Shop } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import SmoothImage from '../components/common/SmoothImage';
import PageHeader from '../components/layout/PageHeader';
import { ShopGridSkeleton } from '../components/common/PageSkeletons';
import { getMediaUrl } from '../utils/mediaUrl';

const Shops: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const {
    data: shops = [],
    isLoading,
    isError
  } = useQuery({
    queryKey: ['shops'],
    queryFn: async () => (await axiosClient.get<Shop[]>('/api/shops')).data,
    staleTime: 5 * 60 * 1000
  });

  const filteredShops = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return shops;
    return shops.filter(
      (shop) =>
        shop.shopName.toLowerCase().includes(q) ||
        (shop.description && shop.description.toLowerCase().includes(q))
    );
  }, [searchTerm, shops]);

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh' }}>
      <PageHeader
        title="Browse Shops"
        subtitle="Explore independent storefronts and verified sellers on Vendora"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Shops' }]}
        maxWidth="xl"
      />

      <Container maxWidth="xl" sx={{ py: 3, px: { xs: 2, sm: 3, md: 4 } }}>
        <Box sx={{ mb: 3 }}>
          <TextField
            fullWidth
            placeholder="Search shops by name or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            variant="outlined"
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              )
            }}
          />
        </Box>

        {isError ? (
          <Alert severity="error">Failed to load shops. Please try again later.</Alert>
        ) : isLoading ? (
          <ShopGridSkeleton count={8} />
        ) : filteredShops.length === 0 ? (
          <Alert severity="info">No shops found matching your search criteria.</Alert>
        ) : (
          <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
            {filteredShops.map((shop) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={shop._id}>
                <Card
                  elevation={1}
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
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
                    onClick={() => navigate(`/shop/${shop._id}`)}
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'stretch'
                    }}
                  >
                    <SmoothImage
                      src={getMediaUrl(shop.profilePicture)}
                      alt={shop.shopName}
                      aspectRatio="4 / 3"
                      hoverZoom
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography
                        variant="subtitle1"
                        component="h3"
                        fontWeight={600}
                        noWrap
                        sx={{ mb: 1 }}
                      >
                        {shop.shopName}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Rating value={shop.rating || 0} precision={0.5} readOnly size="small" />
                        <Typography variant="body2" sx={{ ml: 1, fontSize: '0.8rem' }}>
                          ({shop.totalReviews || 0})
                        </Typography>
                      </Box>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}
                      >
                        {shop.description}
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

export default Shops;
