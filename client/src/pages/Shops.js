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
import axios from 'axios';
import { API_URL } from '../api/axiosClient';
import { getMediaUrl } from '../utils/mediaUrl';

const Shops = () => {
    const navigate = useNavigate();
    const [shops, setShops] = useState([]);
    const [filteredShops, setFilteredShops] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [imageLoaded, setImageLoaded] = useState({});

    useEffect(() => {
        const fetchShops = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`${API_URL}/api/shops`);
                setShops(response.data);
                setFilteredShops(response.data);
            } catch (err) {
                console.error('Error fetching shops:', err);
                setError('Failed to load shops. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchShops();
    }, []);

    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredShops(shops);
            return;
        }

        const lowerCaseSearch = searchTerm.toLowerCase();
        const filtered = shops.filter(shop =>
            shop.shopName.toLowerCase().includes(lowerCaseSearch) ||
            shop.description.toLowerCase().includes(lowerCaseSearch)
        );
        setFilteredShops(filtered);
    }, [searchTerm, shops]);

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleShopClick = (shopId) => {
        navigate(`/shop/${shopId}`);
    };

    const handleImageLoad = (shopId) => {
        setImageLoaded(prev => ({ ...prev, [shopId]: true }));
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

            <Container maxWidth="lg" sx={{ py: 3 }}>
            {/* Search Box */}
                <Box sx={{ mb: 3 }}>
                <TextField
                    fullWidth
                    placeholder="Search shops by name or description..."
                    value={searchTerm}
                    onChange={handleSearchChange}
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
                <Alert severity="info">
                    No shops found matching your search criteria.
                </Alert>
            ) : (
                    <Grid container spacing={2}>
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
                                            transform: 'translateY(-8px)',
                                            boxShadow: '0 8px 20px rgba(0,0,0,0.1)'
                                        }
                                }}
                            >
                                <CardActionArea onClick={() => handleShopClick(shop._id)}>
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
                                                    transition: 'transform 0.3s ease',
                                                    '&:hover': {
                                                        transform: 'scale(1.05)'
                                                    },
                                                    display: imageLoaded[shop._id] ? 'block' : 'none'
                                                }}
                                    />
                                        </Box>
                                        <CardContent sx={{ flexGrow: 1 }}>
                                            <Typography
                                                variant="subtitle1"
                                                component="h3"
                                                sx={{
                                                    fontWeight: 600,
                                                    fontSize: '1rem',
                                                    mb: 1,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}
                                            >
                                            {shop.shopName}
                                        </Typography>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <Rating
                                                    value={shop.rating || 0}
                                                precision={0.5}
                                                readOnly
                                                size="small"
                                            />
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
                                                overflow: 'hidden',
                                                    lineHeight: 1.3,
                                                    height: '34px',
                                                    fontSize: '0.85rem'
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