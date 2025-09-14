import React, { createContext, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SearchContext = createContext();

export const SearchProvider = ({ children }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const navigate = useNavigate();

  const performSearch = async (query, type = 'all') => {
    if (!query.trim()) {
      setSearchResults(null);
      return;
    }

    setIsSearching(true);
    setSearchError(null);

    try {
      // In a real app, replace this with an actual API call
      // const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&type=${type}`);
      // const data = await response.json();
      
      // Mock response for demonstration
      const mockResponse = {
        query,
        type,
        total: 12, // Total number of results
        products: Array(4).fill().map((_, i) => ({
          id: `prod_${i + 1}`,
          name: `${query} Product ${i + 1}`,
          price: Math.floor(Math.random() * 100) + 10,
          rating: (Math.random() * 2 + 3).toFixed(1),
          image: `/images/product-${i + 1}.jpg`,
          category: `Category ${i % 3 + 1}`,
          inStock: Math.random() > 0.2
        })),
        shops: type !== 'products' ? Array(3).fill().map((_, i) => ({
          id: `shop_${i + 1}`,
          name: `${query} Shop ${i + 1}`,
          rating: (Math.random() * 2 + 3).toFixed(1),
          productCount: Math.floor(Math.random() * 50) + 10,
          logo: `/images/shop-${i + 1}.jpg`
        })) : [],
        categories: type !== 'shops' ? Array(3).fill().map((_, i) => ({
          id: `cat_${i + 1}`,
          name: `${query} Category ${i + 1}`,
          productCount: Math.floor(Math.random() * 100) + 20,
          image: `/images/category-${i + 1}.jpg`
        })) : []
      };

      setSearchResults(mockResponse);
      return mockResponse;
    } catch (error) {
      console.error('Search error:', error);
      setSearchError('Failed to perform search. Please try again.');
      return null;
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearch = (query, type = 'all') => {
    if (!query.trim()) return;
    
    setSearchQuery(query);
    
    // Update URL with search query
    const params = new URLSearchParams();
    params.set('q', query);
    if (type && type !== 'all') {
      params.set('type', type);
    }
    
    navigate(`/search?${params.toString()}`);
    
    // Perform the actual search
    return performSearch(query, type);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults(null);
    setSearchError(null);
  };

  return (
    <SearchContext.Provider
      value={{
        searchQuery,
        searchResults,
        isSearching,
        searchError,
        setSearchQuery,
        performSearch: handleSearch,
        clearSearch,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
};

export default SearchContext;
