import React from 'react';
import { Card, CardContent, Grid, Skeleton } from '@mui/material';

export const CardGridSkeleton = ({ count = 8 }) => {
  return (
    <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
      {Array.from({ length: count }).map((_, idx) => (
        <Grid item xs={12} sm={6} md={4} lg={3} key={idx}>
          <Card>
            <Skeleton variant="rectangular" height={200} animation="wave" />
            <CardContent>
              <Skeleton variant="text" width="75%" height={26} />
              <Skeleton variant="text" width="45%" height={20} sx={{ mb: 1.5 }} />
              <Skeleton variant="rounded" width="100%" height={36} />
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default CardGridSkeleton;
