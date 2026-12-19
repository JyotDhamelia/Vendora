import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Container,
  Grid,
  LinearProgress,
  Paper,
  Skeleton,
  Stack
} from '@mui/material';

export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => (
  <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
    {Array.from({ length: count }).map((_, idx) => (
      <Grid item key={idx} xs={6} sm={4} md={3}>
        <Card sx={{ height: '100%', borderRadius: 2, overflow: 'hidden' }}>
          <Skeleton variant="rectangular" animation="wave" sx={{ width: '100%', pt: '100%' }} />
          <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
            <Skeleton variant="text" width="85%" height={24} sx={{ mb: 0.75 }} />
            <Skeleton variant="text" width="100%" height={18} />
            <Skeleton variant="text" width="65%" height={18} sx={{ mb: 2 }} />
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Skeleton variant="text" width="38%" height={28} />
              <Skeleton variant="rounded" width={96} height={32} />
            </Stack>
          </CardContent>
        </Card>
      </Grid>
    ))}
  </Grid>
);

export const ShopGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => (
  <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
    {Array.from({ length: count }).map((_, idx) => (
      <Grid item key={idx} xs={12} sm={6} md={4} lg={3}>
        <Card sx={{ height: '100%', borderRadius: 2, overflow: 'hidden' }}>
          <Skeleton variant="rectangular" animation="wave" sx={{ width: '100%', pt: '65%' }} />
          <CardContent>
            <Skeleton variant="text" width="60%" height={26} sx={{ mb: 1 }} />
            <Skeleton variant="text" width="100%" height={18} />
            <Skeleton variant="text" width="80%" height={18} sx={{ mb: 2 }} />
            <Skeleton variant="rounded" width="100%" height={34} />
          </CardContent>
        </Card>
      </Grid>
    ))}
  </Grid>
);

export const CategoryGridSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
    {Array.from({ length: count }).map((_, idx) => (
      <Grid item key={idx} xs={6} sm={4} md={3}>
        <Card sx={{ height: '100%', borderRadius: 2, overflow: 'hidden' }}>
          <Skeleton variant="rectangular" animation="wave" height={220} />
        </Card>
      </Grid>
    ))}
  </Grid>
);

export const ProductDetailSkeleton: React.FC = () => (
  <Container maxWidth="lg" sx={{ py: 4 }}>
    <Skeleton variant="text" width={220} height={24} sx={{ mb: 3 }} />
    <Grid container spacing={4}>
      <Grid item xs={12} md={6}>
        <Skeleton
          variant="rounded"
          animation="wave"
          sx={{ width: '100%', height: { xs: 300, md: 440 } }}
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <Skeleton variant="rounded" width={110} height={26} sx={{ mb: 1.5 }} />
        <Skeleton variant="text" width="80%" height={42} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="40%" height={24} sx={{ mb: 2 }} />
        <Skeleton variant="text" width="32%" height={38} sx={{ mb: 2 }} />
        <Skeleton variant="text" width="100%" height={20} />
        <Skeleton variant="text" width="95%" height={20} />
        <Skeleton variant="text" width="75%" height={20} sx={{ mb: 3 }} />
        <Skeleton variant="rounded" width="100%" height={48} />
      </Grid>
    </Grid>
  </Container>
);

export const ShopDetailSkeleton: React.FC = () => (
  <Container maxWidth="lg" sx={{ py: 4 }}>
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 4 },
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        mb: 4
      }}
    >
      <Grid container spacing={3} alignItems="center">
        <Grid item xs={12} md={4}>
          <Skeleton variant="rounded" animation="wave" sx={{ width: '100%', height: 220 }} />
        </Grid>
        <Grid item xs={12} md={8}>
          <Skeleton variant="text" width="55%" height={40} sx={{ mb: 1 }} />
          <Skeleton variant="text" width="30%" height={24} sx={{ mb: 2 }} />
          <Skeleton variant="text" width="100%" height={20} />
          <Skeleton variant="text" width="85%" height={20} sx={{ mb: 2 }} />
          <Stack direction="row" spacing={1.5}>
            <Skeleton variant="rounded" width={140} height={36} />
            <Skeleton variant="rounded" width={140} height={36} />
          </Stack>
        </Grid>
      </Grid>
    </Paper>
  </Container>
);

export const PageRouteFallback: React.FC = () => (
  <Box sx={{ minHeight: '60vh' }}>
    <LinearProgress
      sx={{
        height: 3,
        bgcolor: 'transparent',
        '& .MuiLinearProgress-bar': {
          borderRadius: 2
        }
      }}
    />
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Skeleton variant="text" width={220} height={36} sx={{ mb: 2 }} />
      <Skeleton variant="rounded" animation="wave" height={220} sx={{ mb: 3, borderRadius: 2 }} />
      <ProductGridSkeleton count={4} />
    </Container>
  </Box>
);
