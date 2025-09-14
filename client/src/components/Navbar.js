import React, { useState, useEffect } from 'react';
import {
    AppBar,
    Toolbar,
    Typography,
    InputBase,
    IconButton,
    Box,
    Menu,
    MenuItem,
    Avatar,
    Button,
    Container,
    ListItemIcon,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Snackbar,
    Alert
} from '@mui/material';
import { styled, alpha } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Cart from './Cart';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import StorefrontIcon from '@mui/icons-material/Storefront';
import DeleteIcon from '@mui/icons-material/Delete';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import axios from 'axios';

const Search = styled('div')(({ theme }) => ({
    position: 'relative',
    borderRadius: theme.shape.borderRadius,
    backgroundColor: alpha(theme.palette.common.white, 0.15),
    '&:hover': {
        backgroundColor: alpha(theme.palette.common.white, 0.25),
    },
    marginRight: theme.spacing(1.5),
    marginLeft: 0,
    width: '100%',
    [theme.breakpoints.up('sm')]: {
        marginLeft: theme.spacing(2),
        width: 'auto',
    },
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
    padding: theme.spacing(0, 1.5),
    height: '100%',
    position: 'absolute',
    pointerEvents: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
    color: 'inherit',
    fontSize: '0.9rem',
    '& .MuiInputBase-input': {
        padding: theme.spacing(0.75, 0.75, 0.75, 0),
        paddingLeft: `calc(1em + ${theme.spacing(3.5)})`,
        transition: theme.transitions.create('width'),
        width: '100%',
        [theme.breakpoints.up('md')]: {
            width: '35ch',
        },
    },
}));

const LogoText = styled(Typography)(({ theme }) => ({
    fontFamily: "'Great Vibes', cursive",
    fontWeight: 400,
    letterSpacing: '0.02em',
    background: 'linear-gradient(45deg, #fff 30%, rgba(255,255,255,0.8) 90%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
    transition: 'all 0.3s ease',
    '&:hover': {
        transform: 'scale(1.02)',
        background: 'linear-gradient(45deg, #fff 30%, rgba(255,255,255,0.9) 90%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
    }
}));

const StyledIconButton = styled(IconButton)(({ theme }) => ({
    color: 'white',
    padding: theme.spacing(0.5),
    '&:hover, &:active': {
        backgroundColor: 'rgba(255, 255, 255, 0.1)'
    }
}));

const UserMenu = ({ anchorEl, open, handleClose, handleLogout, navigate, userEmail, userRole }) => {
    const [hasShop, setHasShop] = useState(false);
    const [shopId, setShopId] = useState(null);
    const [deleteDialog, setDeleteDialog] = useState(false);
    const [notification, setNotification] = useState({
        open: false,
        message: '',
        severity: 'success'
    });

    // Check if the user has a shop when menu opens
    useEffect(() => {
        if (open && userRole === 'vendor') {
            const checkShop = async () => {
                try {
                    const token = localStorage.getItem('token');
                    if (!token) return;

                    const response = await axios.get('http://localhost:5000/api/shops/my-shop', {
                        headers: { Authorization: `Bearer ${token}` }
                    });

                    setHasShop(!!response.data);
                    if (response.data && response.data._id) {
                        setShopId(response.data._id);
                    }
                } catch (err) {
                    // 404 means no shop
                    setHasShop(false);
                }
            };

            checkShop();
        }
    }, [open, userRole]);

    const handleCloseNotification = () => {
        setNotification(prev => ({ ...prev, open: false }));
    };

    const showNotification = (message, severity = 'success') => {
        setNotification({ open: true, message, severity });
    };

    const handleDeleteShop = async () => {
        if (!shopId) return;

        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            await axios.delete(`http://localhost:5000/api/shops/${shopId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setDeleteDialog(false);
            setHasShop(false);
            handleClose();

            // Show success notification
            showNotification('Shop deleted successfully');

            // Redirect to home page after deletion
            setTimeout(() => {
                navigate('/');
            }, 1500); // Wait for notification to be visible before redirecting
        } catch (err) {
            console.error('Error deleting shop:', err);

            // Display more specific error message based on the response
            let errorMessage = 'Failed to delete shop. Please try again.';

            if (err.response) {
                // Use the server's error message if available
                errorMessage = err.response.data.message || errorMessage;

                if (err.response.status === 403) {
                    errorMessage = 'You are not authorized to delete this shop.';
                } else if (err.response.status === 404) {
                    errorMessage = 'Shop not found.';
                }
            } else if (err.request) {
                errorMessage = 'No response from server. Please check your internet connection.';
            }

            showNotification(errorMessage, 'error');
        }
    };

    return (
        <>
            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                onClick={handleClose}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                PaperProps={{
                    sx: {
                        mt: 1,
                        minWidth: 200,
                        '& .MuiMenuItem-root': {
                            px: 1.5,
                            py: 0.75,
                            fontSize: '0.875rem'
                        }
                    }
                }}
            >
                <Box sx={{ px: 1.5, py: 1, borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.75rem' }}>
                        Logged in as
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500, wordBreak: 'break-all', fontSize: '0.825rem' }}>
                        {userEmail}
                    </Typography>
                </Box>
                <MenuItem onClick={() => navigate('/profile')}>
                    <ListItemIcon>
                        <PersonIcon fontSize="small" />
                    </ListItemIcon>
                    Profile
                </MenuItem>
                {userRole === 'vendor' && (
                    <>
                        <MenuItem
                            onClick={() => navigate('/create-shop')}
                            disabled={hasShop}
                            sx={{
                                opacity: hasShop ? 0.6 : 1,
                                '&.Mui-disabled': {
                                    color: 'text.disabled'
                                }
                            }}
                        >
                            <ListItemIcon>
                                <StorefrontIcon fontSize="small" color={hasShop ? "disabled" : "inherit"} />
                            </ListItemIcon>
                            Create Shop
                            {hasShop && (
                                <Typography variant="caption" color="text.disabled" sx={{ ml: 1, fontSize: '0.7rem' }}>
                                    (Exists)
                                </Typography>
                            )}
                        </MenuItem>
                        <MenuItem onClick={() => navigate('/my-shop')}>
                            <ListItemIcon>
                                <StorefrontIcon fontSize="small" />
                            </ListItemIcon>
                            My Shop
                        </MenuItem>
                        {hasShop && (
                            <MenuItem onClick={() => navigate('/my-products')}>
                                <ListItemIcon>
                                    <Inventory2Icon fontSize="small" />
                                </ListItemIcon>
                                My Products
                            </MenuItem>
                        )}
                        {hasShop && (
                            <MenuItem onClick={() => navigate('/vendor/orders')}>
                                <ListItemIcon>
                                    <ShoppingBagIcon fontSize="small" />
                                </ListItemIcon>
                                Orders
                            </MenuItem>
                        )}
                        {hasShop && (
                            <MenuItem
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setDeleteDialog(true);
                                }}
                                sx={{ color: 'error.main' }}
                            >
                                <ListItemIcon>
                                    <DeleteIcon fontSize="small" color="error" />
                                </ListItemIcon>
                                Delete Shop
                            </MenuItem>
                        )}
                    </>
                )}
                <MenuItem onClick={handleLogout}>
                    <ListItemIcon>
                        <LogoutIcon fontSize="small" />
                    </ListItemIcon>
                    Logout
                </MenuItem>
            </Menu>

            {/* Delete Shop Confirmation Dialog */}
            <Dialog
                open={deleteDialog}
                onClose={() => setDeleteDialog(false)}
                maxWidth="xs"
            >
                <DialogTitle sx={{ fontSize: '1rem', pb: 1 }}>Confirm Shop Deletion</DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ fontSize: '0.875rem' }}>
                        Are you sure you want to delete your shop? This action cannot be undone and all your products will be removed.
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ px: 2, pb: 2 }}>
                    <Button onClick={() => setDeleteDialog(false)} color="primary" size="small">
                        Cancel
                    </Button>
                    <Button onClick={handleDeleteShop} color="error" variant="contained" size="small">
                        Delete Shop
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Notification Snackbar */}
            <Snackbar
                open={notification.open}
                autoHideDuration={4000}
                onClose={handleCloseNotification}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert
                    onClose={handleCloseNotification}
                    severity={notification.severity}
                    sx={{ width: '100%', fontSize: '0.85rem', py: 0.5 }}
                >
                    {notification.message}
                </Alert>
            </Snackbar>
        </>
    );
};

const Navbar = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [anchorEl, setAnchorEl] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const handleMenu = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        logout();
        handleClose();
        navigate('/');
    };

    const handleSearch = (event) => {
        if (event.key === 'Enter' && searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
        }
    };

    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
    };

    const handleSearchClick = () => {
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
        }
    };

    return (
        <AppBar position="static">
            <Container maxWidth="lg" sx={{ px: { xs: 1, sm: 1.5 } }}>
                <Toolbar sx={{ minHeight: { xs: '52px', sm: '60px' }, gap: 1.5 }}>
                    {/* Left section: Logo and Search */}
                    <Box sx={{ display: 'flex', alignItems: 'center', flex: 1, gap: 1.5 }}>
                        <LogoText
                            variant="h6"
                            component={RouterLink}
                            to="/"
                            sx={{
                                textDecoration: 'none',
                                fontSize: { xs: '1.4rem', sm: '1.6rem' },
                                whiteSpace: 'nowrap'
                            }}
                        >
                            Vendora
                        </LogoText>

                        <Search sx={{ maxWidth: '450px', width: '100%', display: 'flex' }}>
                            <SearchIconWrapper>
                                <SearchIcon fontSize="small" />
                            </SearchIconWrapper>
                            <StyledInputBase
                                placeholder="Search products, shops, categories..."
                                inputProps={{ 'aria-label': 'search' }}
                                onKeyPress={handleSearch}
                                value={searchQuery}
                                onChange={handleSearchChange}
                            />
                            <IconButton
                                onClick={handleSearchClick}
                                size="small"
                                sx={{
                                    color: 'white',
                                    mr: 0.5,
                                    display: searchQuery ? 'flex' : 'none'
                                }}
                            >
                                <SearchIcon fontSize="small" />
                            </IconButton>
                        </Search>
                    </Box>

                    {/* Navigation links */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Button
                            component={RouterLink}
                            to="/products"
                            color="inherit"
                            sx={{
                                display: { xs: 'none', sm: 'block' },
                                fontWeight: 500,
                                fontSize: '0.85rem',
                                py: 0.75,
                                px: 1.25
                            }}
                        >
                            Products
                        </Button>
                        <Button
                            component={RouterLink}
                            to="/shops"
                            color="inherit"
                            sx={{
                                display: { xs: 'none', sm: 'block' },
                                fontWeight: 500,
                                fontSize: '0.85rem',
                                py: 0.75,
                                px: 1.25
                            }}
                        >
                            Shops
                        </Button>
                        <Button
                            component={RouterLink}
                            to="/categories"
                            color="inherit"
                            sx={{
                                display: { xs: 'none', sm: 'block' },
                                fontWeight: 500,
                                fontSize: '0.85rem',
                                py: 0.75,
                                px: 1.25
                            }}
                        >
                            Categories
                        </Button>
                    </Box>

                    {/* Right section: Cart and Auth */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1.5 } }}>
                        {user && <Cart />}
                        {!user ? (
                            <>
                                <Button
                                    color="inherit"
                                    component={RouterLink}
                                    to="/login"
                                    sx={{
                                        bgcolor: 'rgba(255, 255, 255, 0.1)',
                                        px: { xs: 1.25, sm: 1.5 },
                                        py: 0.6,
                                        fontSize: '0.8rem',
                                        '&:hover': {
                                            bgcolor: 'rgba(255, 255, 255, 0.2)'
                                        }
                                    }}
                                >
                                    Login
                                </Button>
                                <Button
                                    variant="contained"
                                    component={RouterLink}
                                    to="/register"
                                    sx={{
                                        bgcolor: 'white',
                                        color: 'primary.main',
                                        px: { xs: 1.25, sm: 1.5 },
                                        py: 0.6,
                                        fontSize: '0.8rem',
                                        '&:hover': {
                                            bgcolor: 'rgba(255, 255, 255, 0.9)'
                                        }
                                    }}
                                >
                                    Register
                                </Button>
                            </>
                        ) : (
                            <StyledIconButton
                                onClick={handleMenu}
                            >
                                <Avatar sx={{ width: 28, height: 28, fontSize: '0.9rem' }}>
                                    {user.name ? user.name[0].toUpperCase() : 'U'}
                                </Avatar>
                            </StyledIconButton>
                        )}
                        <UserMenu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            handleClose={handleClose}
                            handleLogout={handleLogout}
                            navigate={navigate}
                            userEmail={user?.email}
                            userRole={user?.role}
                        />
                    </Box>
                </Toolbar>
            </Container>
        </AppBar>
    );
};

export default Navbar; 