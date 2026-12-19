import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Card, CardActions, CardContent, Chip, Typography } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import { Shop } from '@vendora/shared';
import SmoothImage from './common/SmoothImage';
import { getMediaUrl } from '../utils/mediaUrl';

interface ShopCardProps {
  shop: Partial<Shop> & { id?: string; name?: string; logo?: string };
}

const ShopCard: React.FC<ShopCardProps> = ({ shop }) => {
  const shopId = shop._id || shop.id;
  const shopName = shop.shopName || shop.name || 'Shop';
  const image = shop.profilePicture || shop.logo;

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        transition: 'transform 0.25s ease, box-shadow 0.25s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 8px 20px rgba(0,0,0,0.08)'
        }
      }}
    >
      <Box sx={{ position: 'relative' }}>
        <SmoothImage src={getMediaUrl(image)} alt={shopName} aspectRatio="16 / 10" hoverZoom />
        <Chip
          icon={<StarIcon sx={{ fontSize: 15, color: '#F59E0B !important' }} />}
          label={shop.rating || 'New'}
          size="small"
          sx={{
            position: 'absolute',
            top: 10,
            right: 10,
            bgcolor: 'rgba(255,255,255,0.92)',
            fontWeight: 600,
            zIndex: 1
          }}
        />
      </Box>

      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="subtitle1" fontWeight={700} noWrap gutterBottom>
          {shopName}
        </Typography>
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

      <CardActions sx={{ px: 2, pb: 2, pt: 0 }}>
        <Button
          component={RouterLink}
          to={`/shop/${shopId}`}
          variant="contained"
          fullWidth
          size="small"
        >
          Visit Shop
        </Button>
      </CardActions>
    </Card>
  );
};

export default ShopCard;
