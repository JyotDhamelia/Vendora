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
  Rating,
  CircularProgress,
  Alert,
  TextField,
  InputAdornment,
  Skeleton
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { Shop } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import { getMediaUrl } from '../utils/mediaUrl';

const Shops: React.FC = () => {
  const navigate = useNavigate();
  const [shops, setShops] = useState<Shop[]>([]);
  const [filteredShops, setFilteredShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [imageLoaded, setImageLoaded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchShops = async () => {
      try {
        setLoading(true);
        const response = await axiosClient.get<Shop[]>('/api/shops');
        setShops(response.data);
        setFilteredShops(response.data);
      } catch {
        setError('Failed to load shops. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchShops();
  }, []);

  useEffect(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) {
      setFilteredShops(shops);
    } else {
      setFilteredShops(
        shops.filter(
          (shop) =>
            shop.shopName.toLowerCase().includes(q) ||
            (shop.description && shop.description.toLowerCase().includes(q))
        )
      );
    }
  }, [searchTerm, shops]);

  const handleImageLoad = (shopId: string) => {
    setImageLoaded((prev) => ({ ...prev, [shopId]: true }));
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 3, textAlign: 'center' }}>
        <CircularProgress size={30} />
        <Typography variant="body2" sx={{ mt: 1 }}>
          Loading shops...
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
            Browse Shops
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: 3, px: { xs: 1.5, sm: 3, md: 4 } }}>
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

        {filteredShops.length === 0 ? (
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
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-6px)',
                      boxShadow: '0 8px 20px rgba(0,0,0,0.1)'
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
                    <Box sx={{ position: 'relative', pt: '75%' }}>
                      {!imageLoaded[shop._id] && (
                        <Skeleton
                          variant="rectangular"
                          sx={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%'
                          }}
                          animation="wave"
                        />
                      )}
                      <CardMedia
                        component="img"
                        image={getMediaUrl(shop.profilePicture)}
                        alt={shop.shopName}
                        onLoad={() => handleImageLoad(shop._id)}
                        onError={() => handleImageLoad(shop._id)}
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: imageLoaded[shop._id] ? 'block' : 'none'
                        }}
                      />
                    </Box>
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
