import React from 'react';
import {
    Box,
    Container,
    Grid,
    Typography,
    Link,
    Stack,
    Divider,
    styled
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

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
}));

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
}));

const Footer = () => {
    const { user } = useAuth();
    const year = new Date().getFullYear();
    const navigate = useNavigate();

    const handleScroll = (e, id) => {
        e.preventDefault();
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        } else {
            // If element doesn't exist on current page, navigate to home and then scroll
            navigate('/');
            // Wait for navigation to complete then try to scroll
            setTimeout(() => {
                const homeElement = document.getElementById(id);
                if (homeElement) {
                    homeElement.scrollIntoView({ behavior: 'smooth' });
                }
            }, 100);
        }
    };

    // Function to handle navigation for pages that may not exist yet
    const handlePageNavigation = (e, path) => {
        e.preventDefault();
        // Check if we're trying to access a page that exists
        if (path === '/terms' || path === '/contact' || path === '/faq' || path === '/privacy') {
            navigate(path);
        } else {
            // For pages that don't exist yet, we can show a message or navigate to home
            alert(`The ${path.substring(1)} page is coming soon!`);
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
                        <FooterHeading variant="h6">
                            Vendora
                        </FooterHeading>
                        <Typography variant="body2" sx={{ fontSize: '0.85rem', mb: 2, opacity: 0.8, maxWidth: '90%' }}>
                            Your one-stop destination for all your shopping needs.
                            Discover amazing products from trusted vendors.
                        </Typography>
                    </Grid>

                    <Grid item xs={6} sm={3} md={2}>
                        <FooterHeading variant="h6">
                            Quick Links
                        </FooterHeading>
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
                        <FooterHeading variant="h6">
                            Account
                        </FooterHeading>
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
                                            // Store role preference in localStorage before redirecting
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
                                    <FooterLink
                                        component={RouterLink}
                                        to={user ? "/orders" : "/login"}
                                        onClick={(e) => {
                                            if (!user) {
                                                e.preventDefault();
                                                navigate('/login');
                                            }
                                        }}
                                    >
                                        My Orders
                                    </FooterLink>
                                </>
                            )}
                        </Stack>
                    </Grid>

                    <Grid item xs={12} sm={6} md={4}>
                        <FooterHeading variant="h6">
                            Support
                        </FooterHeading>
                        <Stack spacing={1}>
                            <FooterLink
                                component={Link}
                                href="#"
                                onClick={(e) => handlePageNavigation(e, '/faq')}
                            >
                                FAQ
                            </FooterLink>
                            <FooterLink
                                component={Link}
                                href="#"
                                onClick={(e) => handlePageNavigation(e, '/contact')}
                            >
                                Contact Us
                            </FooterLink>
                            <FooterLink
                                component={Link}
                                href="#"
                                onClick={(e) => handlePageNavigation(e, '/privacy')}
                            >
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