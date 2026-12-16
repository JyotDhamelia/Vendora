import React from 'react';
import { Box, Container, Grid, Typography, Link, Stack, Divider, styled } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';

const FooterLink = styled(Link)(({ theme }) => ({
  color: 'inherit',
  textDecoration: 'none',
  fontSize: '0.85rem',
  opacity: 0.9,
  transition: 'all 0.2s',
  '&:hover': {
    opacity: 1,
    color: theme.palette.common.white,
    transform: 'translateX(2px)'
  }
})) as typeof Link;

const FooterHeading = styled(Typography)(({ theme }) => ({
  fontWeight: 600,
  fontSize: '1rem',
  marginBottom: theme.spacing(1.5),
  position: 'relative',
  '&:after': {
    content: '""',
    position: 'absolute',
    bottom: -8,
    left: 0,
    width: 30,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.4)'
  }
})) as typeof Typography;

const Footer: React.FC = () => {
  const user = useAppSelector((state) => state.auth.user);
  const year = new Date().getFullYear();
  const navigate = useNavigate();

  const handleScroll = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/');
      setTimeout(() => {
        const homeElement = document.getElementById(id);
        if (homeElement) {
          homeElement.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  };

  const handlePageNavigation = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    if (path === '/terms' || path === '/contact' || path === '/faq' || path === '/privacy') {
      navigate(path);
    }
  };

  return (
    <Box
      component="footer"
      sx={{
        bgcolor: '#0F172A',
        color: '#E2E8F0',
        py: { xs: 4, md: 5 },
        mt: 'auto',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)'
      }}
    >
      <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3 } }}>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={4}>
            <FooterHeading variant="h6">Vendora</FooterHeading>
            <Typography
              variant="body2"
              sx={{ fontSize: '0.85rem', mb: 2, opacity: 0.8, maxWidth: '90%' }}
            >
              Your one-stop destination for all your shopping needs. Discover amazing products from
              trusted vendors.
            </Typography>
          </Grid>

          <Grid item xs={6} sm={3} md={2}>
            <FooterHeading variant="h6">Quick Links</FooterHeading>
            <Stack spacing={1}>
              <FooterLink component={RouterLink} to="/">
                Home
              </FooterLink>
              <FooterLink component={RouterLink} to="/products">
                Products
              </FooterLink>
              <FooterLink component={RouterLink} to="/categories">
                Categories
              </FooterLink>
              <FooterLink href="#deals" onClick={(e) => handleScroll(e, 'deals')}>
                Deals
              </FooterLink>
            </Stack>
          </Grid>

          <Grid item xs={6} sm={3} md={2}>
            <FooterHeading variant="h6">Account</FooterHeading>
            <Stack spacing={1}>
              {!user ? (
                <>
                  <FooterLink component={RouterLink} to="/login">
                    Sign In
                  </FooterLink>
                  <FooterLink component={RouterLink} to="/register">
                    Sign Up
                  </FooterLink>
                  <FooterLink
                    component={RouterLink}
                    to="/login"
                    onClick={(e) => {
                      e.preventDefault();
                      localStorage.setItem('preferredRole', 'vendor');
                      navigate('/login');
                    }}
                  >
                    Vendor Login
                  </FooterLink>
                </>
              ) : (
                <>
                  <FooterLink component={RouterLink} to="/profile">
                    My Profile
                  </FooterLink>
                  {user.role === 'vendor' && (
                    <FooterLink component={RouterLink} to="/my-shop">
                      My Shop
                    </FooterLink>
                  )}
                  <FooterLink component={RouterLink} to="/orders">
                    My Orders
                  </FooterLink>
                </>
              )}
            </Stack>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <FooterHeading variant="h6">Support</FooterHeading>
            <Stack spacing={1}>
              <FooterLink href="/faq" onClick={(e) => handlePageNavigation(e, '/faq')}>
                FAQ
              </FooterLink>
              <FooterLink href="/contact" onClick={(e) => handlePageNavigation(e, '/contact')}>
                Contact Us
              </FooterLink>
              <FooterLink href="/privacy" onClick={(e) => handlePageNavigation(e, '/privacy')}>
                Privacy Policy
              </FooterLink>
              <FooterLink component={RouterLink} to="/terms">
                Terms of Service
              </FooterLink>
            </Stack>
          </Grid>
        </Grid>

        <Divider sx={{ my: 2.5, borderColor: 'rgba(255, 255, 255, 0.1)' }} />

        <Typography
          variant="caption"
          align="center"
          display="block"
          sx={{ opacity: 0.8, fontSize: '0.75rem', pb: 0.5 }}
        >
          © {year} Vendora. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer;
