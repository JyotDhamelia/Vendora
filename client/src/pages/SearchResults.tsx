import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, Chip, CircularProgress, Grid, Typography } from '@mui/material';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { performSearch, setSearchQuery } from '../store/slices/searchSlice';
import ProductCard from '../components/ProductCard';
import ShopCard from '../components/ShopCard';
import CategoryCard from '../components/CategoryCard';
import PageContainer from '../components/layout/PageContainer';
import EmptyState from '../components/common/EmptyState';

const TABS = [
  { id: 'all', label: 'All Results' },
  { id: 'products', label: 'Products' },
  { id: 'shops', label: 'Shops' },
  { id: 'categories', label: 'Categories' }
] as const;

const SearchResults: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { searchResults, searchQuery, loading } = useAppSelector((state) => state.search);
  const [activeTab, setActiveTab] = useState<string>('all');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const query = params.get('q') || '';
    const type = params.get('type') || 'all';

    if (query) {
      dispatch(setSearchQuery(query));
      setActiveTab(type);
      dispatch(performSearch({ query, type }));
    } else {
      navigate('/');
    }
  }, [location.search, dispatch, navigate]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    const params = new URLSearchParams(location.search);
    params.set('type', tab);
    navigate(`${location.pathname}?${params.toString()}`);
  };

  if (loading) {
    return (
      <PageContainer>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
          <CircularProgress />
        </Box>
      </PageContainer>
    );
  }

  const hasProducts = searchResults.products.length > 0;
  const hasShops = searchResults.shops.length > 0;
  const hasCategories = searchResults.categories.length > 0;
  const hasAny = hasProducts || hasShops || hasCategories;

  return (
    <PageContainer>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Search Results for "{searchQuery}"
      </Typography>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 4 }}>
        {TABS.map((tab) => (
          <Chip
            key={tab.id}
            label={tab.label}
            color={activeTab === tab.id ? 'primary' : 'default'}
            variant={activeTab === tab.id ? 'filled' : 'outlined'}
            onClick={() => handleTabChange(tab.id)}
          />
        ))}
      </Box>

      {!hasAny ? (
        <EmptyState
          icon={SearchOffIcon}
          title="No results found"
          description="Try a different search term or browse our product catalog."
          actionLabel="Browse Products"
          onAction={() => navigate('/products')}
        />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {(activeTab === 'all' || activeTab === 'products') && hasProducts && (
            <Box>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                Products ({searchResults.products.length})
              </Typography>
              <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
                {searchResults.products.map((product) => (
                  <Grid item xs={6} sm={4} md={3} key={product._id}>
                    <ProductCard product={product} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {(activeTab === 'all' || activeTab === 'shops') && hasShops && (
            <Box>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                Shops ({searchResults.shops.length})
              </Typography>
              <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
                {searchResults.shops.map((shop) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={shop._id}>
                    <ShopCard shop={shop} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {(activeTab === 'all' || activeTab === 'categories') && hasCategories && (
            <Box>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                Categories ({searchResults.categories.length})
              </Typography>
              <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
                {searchResults.categories.map((category) => (
                  <Grid item xs={6} sm={4} md={3} key={category._id}>
                    <CategoryCard category={category} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </Box>
      )}
    </PageContainer>
  );
};

export default SearchResults;
