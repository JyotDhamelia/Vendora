import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Chip,
  FormControlLabel,
  Grid,
  LinearProgress,
  Stack,
  Switch,
  Typography
} from '@mui/material';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { performSearch, setAISearchEnabled, setSearchQuery } from '../store/slices/searchSlice';
import ProductCard from '../components/ProductCard';
import ShopCard from '../components/ShopCard';
import CategoryCard from '../components/CategoryCard';
import PageContainer from '../components/layout/PageContainer';
import PageHeader from '../components/layout/PageHeader';
import EmptyState from '../components/common/EmptyState';
import { ProductGridSkeleton } from '../components/common/PageSkeletons';
import { useAIStatus } from '../hooks/useAIStatus';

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
  const { status: aiStatus } = useAIStatus();
  const { searchResults, searchQuery, aiEnabled, actualMode, appliedFilters, loading } =
    useAppSelector((state) => state.search);
  const [activeTab, setActiveTab] = useState<string>('all');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const query = params.get('q') || '';
    const type = params.get('type') || 'all';
    const minPriceParam = params.get('minPrice');
    const maxPriceParam = params.get('maxPrice');
    const categoryParam = params.get('category') || undefined;

    if (query) {
      dispatch(setSearchQuery(query));
      setActiveTab(type);
      dispatch(
        performSearch({
          query,
          type,
          useAI: aiStatus.search && aiEnabled,
          minPrice: minPriceParam ? Number(minPriceParam) : undefined,
          maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
          category: categoryParam
        })
      );
    } else {
      navigate('/');
    }
  }, [location.search, dispatch, navigate, aiStatus.search, aiEnabled]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    const params = new URLSearchParams(location.search);
    params.set('type', tab);
    navigate(`${location.pathname}?${params.toString()}`);
  };

  const handleRemoveFilter = (key: 'minPrice' | 'maxPrice' | 'category') => {
    const params = new URLSearchParams(location.search);
    params.delete(key);
    navigate(`${location.pathname}?${params.toString()}`);
  };

  const hasProducts = searchResults.products.length > 0;
  const hasShops = searchResults.shops.length > 0;
  const hasCategories = searchResults.categories.length > 0;
  const hasAny = hasProducts || hasShops || hasCategories;

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh' }}>
      <PageHeader
        title={`Search Results for "${searchQuery}"`}
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Search' }]}
        maxWidth="xl"
        action={
          aiStatus.search ? (
            <FormControlLabel
              sx={{ mr: 0 }}
              control={
                <Switch
                  checked={aiEnabled}
                  onChange={(e) => dispatch(setAISearchEnabled(e.target.checked))}
                  color="primary"
                />
              }
              label="AI Search"
            />
          ) : undefined
        }
      />
      <PageContainer sx={{ py: 3 }}>
        {loading && hasAny && <LinearProgress sx={{ mb: 2, height: 3, borderRadius: 2 }} />}
        {actualMode === 'ai' && (
          <Stack direction="row" alignItems="center" gap={0.75} sx={{ mb: 2 }}>
            <AutoAwesomeIcon fontSize="small" color="primary" />
            <Typography variant="caption" color="primary" fontWeight={600}>
              Semantic AI results
            </Typography>
          </Stack>
        )}

        {(appliedFilters.minPrice !== undefined ||
          appliedFilters.maxPrice !== undefined ||
          appliedFilters.category) && (
          <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mb: 2 }}>
            {appliedFilters.minPrice !== undefined && (
              <Chip
                size="small"
                color="primary"
                variant="outlined"
                label={`Min ₹${appliedFilters.minPrice}`}
                onDelete={() => handleRemoveFilter('minPrice')}
              />
            )}
            {appliedFilters.maxPrice !== undefined && (
              <Chip
                size="small"
                color="primary"
                variant="outlined"
                label={`Under ₹${appliedFilters.maxPrice}`}
                onDelete={() => handleRemoveFilter('maxPrice')}
              />
            )}
            {appliedFilters.category && (
              <Chip
                size="small"
                color="primary"
                variant="outlined"
                label={`Category: ${appliedFilters.category}`}
                onDelete={() => handleRemoveFilter('category')}
              />
            )}
          </Stack>
        )}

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

        {loading && !hasAny ? (
          <ProductGridSkeleton count={8} />
        ) : !hasAny ? (
          <EmptyState
            icon={SearchOffIcon}
            title="No results found"
            description="Try a different search term or browse our product catalog."
            actionLabel="Browse Products"
            onAction={() => navigate('/products')}
          />
        ) : (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 5,
              opacity: loading ? 0.65 : 1,
              transition: 'opacity 0.15s ease'
            }}
          >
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
    </Box>
  );
};

export default SearchResults;
