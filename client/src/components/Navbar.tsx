import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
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
  Alert,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Divider
} from '@mui/material';
import { styled, alpha } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import { Link as RouterLink, useNavigate, NavigateFunction } from 'react-router-dom';
import { Shop, UserRole } from '@vendora/shared';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout } from '../store/slices/authSlice';
import Cart from './Cart';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import StorefrontIcon from '@mui/icons-material/Storefront';
import DeleteIcon from '@mui/icons-material/Delete';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined';
import axiosClient from '../api/axiosClient';

const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: 10,
  backgroundColor: alpha(theme.palette.common.white, 0.12),
  border: '1px solid rgba(255, 255, 255, 0.14)',
  '&:hover': {
    backgroundColor: alpha(theme.palette.common.white, 0.18)
  },
  marginRight: theme.spacing(1),
  width: '100%',
  [theme.breakpoints.up('sm')]: {
    marginLeft: theme.spacing(2),
    width: 'auto'
  }
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
  padding: theme.spacing(0, 1.5),
  height: '100%',
  position: 'absolute',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: 'inherit',
  fontSize: '0.88rem',
  width: '100%',
  '& .MuiInputBase-input': {
    padding: theme.spacing(0.85, 1, 0.85, 0),
    paddingLeft: `calc(1em + ${theme.spacing(3.5)})`,
    transition: theme.transitions.create('width'),
    width: '100%',
    [theme.breakpoints.up('md')]: {
      width: '28ch',
      '&:focus': {
        width: '34ch'
      }
    }
  }
}));

const LogoText = styled(Typography)(() => ({
  fontFamily: "'Great Vibes', cursive",
  fontWeight: 400,
  letterSpacing: '0.02em',
  background: 'linear-gradient(45deg, #FFFFFF 30%, #C7D2FE 90%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  transition: 'transform 0.2s ease',
  '&:hover': {
    transform: 'scale(1.02)'
  }
})) as typeof Typography;

const StyledIconButton = styled(IconButton)(({ theme }) => ({
  color: 'white',
  padding: theme.spacing(0.75),
  '&:hover, &:active': {
    backgroundColor: 'rgba(255, 255, 255, 0.12)'
  }
}));

interface UserMenuProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  handleClose: () => void;
  handleLogout: () => void;
  navigate: NavigateFunction;
  userEmail?: string;
  userRole?: UserRole;
}

const UserMenu: React.FC<UserMenuProps> = ({
  anchorEl,
  open,
  handleClose,
  handleLogout,
  navigate,
  userEmail,
  userRole
}) => {
  const queryClient = useQueryClient();
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success'
  });

  const { data: myShop = null } = useQuery({
    queryKey: ['my-shop', userEmail],
    queryFn: async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return null;
        const response = await axiosClient.get<Shop>('/api/shops/my-shop');
        return response.data || null;
      } catch {
        return null;
      }
    },
    enabled: userRole === 'vendor',
    staleTime: 5 * 60 * 1000
  });

  const hasShop = Boolean(myShop);
  const shopId = myShop?._id || null;

  const handleCloseNotification = () => {
    setNotification((prev) => ({ ...prev, open: false }));
  };

  const handleDeleteShop = async () => {
    if (!shopId) return;

    try {
      await axiosClient.delete(`/api/shops/${shopId}`);
      setDeleteDialog(false);
      queryClient.setQueryData(['my-shop', userEmail], null);
      handleClose();
      setNotification({ open: true, message: 'Shop deleted successfully', severity: 'success' });
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err: unknown) {
      let errorMessage = 'Failed to delete shop. Please try again.';
      const axErr = err as {
        response?: { status?: number; data?: { message?: string } };
        request?: unknown;
      };
      if (axErr.response) {
        errorMessage = axErr.response.data?.message || errorMessage;
        if (axErr.response.status === 403) {
          errorMessage = 'You are not authorized to delete this shop.';
        } else if (axErr.response.status === 404) {
          errorMessage = 'Shop not found.';
        }
      } else if (axErr.request) {
        errorMessage = 'No response from server. Please check your internet connection.';
      }
      setNotification({ open: true, message: errorMessage, severity: 'error' });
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
            minWidth: 220,
            borderRadius: 2.5,
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.12)',
            '& .MuiMenuItem-root': {
              px: 1.75,
              py: 1,
              fontSize: '0.875rem'
            }
          }
        }}
      >
        <Box sx={{ px: 1.75, py: 1.25, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary" display="block">
            Signed in as
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, wordBreak: 'break-all' }}>
            {userEmail}
          </Typography>
        </Box>
        <MenuItem onClick={() => navigate('/profile')}>
          <ListItemIcon>
            <PersonIcon fontSize="small" />
          </ListItemIcon>
          Profile
        </MenuItem>
        <MenuItem onClick={() => navigate('/orders')}>
          <ListItemIcon>
            <ReceiptLongIcon fontSize="small" />
          </ListItemIcon>
          My Orders
        </MenuItem>
        {userRole === 'vendor' && (
          <>
            <Divider sx={{ my: 0.5 }} />
            <MenuItem
              onClick={() => navigate('/create-shop')}
              disabled={hasShop}
              sx={{
                opacity: hasShop ? 0.6 : 1,
                '&.Mui-disabled': { color: 'text.disabled' }
              }}
            >
              <ListItemIcon>
                <StorefrontIcon fontSize="small" color={hasShop ? 'disabled' : 'inherit'} />
              </ListItemIcon>
              Create Shop
              {hasShop && (
                <Typography variant="caption" color="text.disabled" sx={{ ml: 1 }}>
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
                Vendor Orders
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
        <Divider sx={{ my: 0.5 }} />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>

      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontSize: '1rem', pb: 1 }}>Confirm Shop Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ fontSize: '0.875rem' }}>
            Are you sure you want to delete your shop? This action cannot be undone and all your
            products will be removed.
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

const NAV_ITEMS = [
  { label: 'Products', path: '/products', icon: LocalMallOutlinedIcon },
  { label: 'Shops', path: '/shops', icon: StorefrontIcon },
  { label: 'Categories', path: '/categories', icon: CategoryOutlinedIcon }
];

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = () => {
    dispatch(logout());
    handleClose();
    setMobileOpen(false);
    navigate('/');
  };

  const triggerSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setMobileOpen(false);
    }
  };

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      triggerSearch();
    }
  };

  const handleMobileNavigate = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <>
      <AppBar
        position="sticky"
        sx={{
          bgcolor: 'rgba(15, 23, 42, 0.96)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
        }}
      >
        <Container maxWidth="xl" sx={{ px: { xs: 1.5, sm: 3 } }}>
          <Toolbar disableGutters sx={{ minHeight: { xs: 58, sm: 64 }, gap: { xs: 1, sm: 2 } }}>
            <IconButton
              color="inherit"
              edge="start"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              sx={{ display: { xs: 'inline-flex', md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>

            <LogoText
              variant="h5"
              component={RouterLink}
              to="/"
              sx={{
                textDecoration: 'none',
                fontSize: { xs: '1.55rem', sm: '1.8rem' },
                whiteSpace: 'nowrap',
                mr: { xs: 'auto', sm: 0 }
              }}
            >
              Vendora
            </LogoText>

            <Box sx={{ flex: 1, display: { xs: 'none', sm: 'flex' }, maxWidth: 460 }}>
              <Search sx={{ display: 'flex', alignItems: 'center' }}>
                <SearchIconWrapper>
                  <SearchIcon fontSize="small" />
                </SearchIconWrapper>
                <StyledInputBase
                  placeholder="Search products, shops, categories..."
                  inputProps={{ 'aria-label': 'search' }}
                  onKeyDown={handleSearchKeyDown}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <IconButton
                    onClick={triggerSearch}
                    size="small"
                    aria-label="Submit search"
                    sx={{ color: 'white', mr: 0.5 }}
                  >
                    <SearchIcon fontSize="small" />
                  </IconButton>
                )}
              </Search>
            </Box>

            <Box
              sx={{
                display: { xs: 'none', md: 'flex' },
                alignItems: 'center',
                gap: 0.5,
                ml: 'auto'
              }}
            >
              {NAV_ITEMS.map((item) => (
                <Button
                  key={item.path}
                  component={RouterLink}
                  to={item.path}
                  color="inherit"
                  sx={{
                    fontWeight: 500,
                    fontSize: '0.88rem',
                    px: 1.5,
                    color: 'rgba(255,255,255,0.88)',
                    '&:hover': {
                      color: '#FFFFFF',
                      bgcolor: 'rgba(255,255,255,0.08)'
                    }
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1.25 } }}>
              {user && <Cart />}
              {!user ? (
                <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1 }}>
                  <Button
                    color="inherit"
                    component={RouterLink}
                    to="/login"
                    sx={{
                      bgcolor: 'rgba(255, 255, 255, 0.1)',
                      px: 1.75,
                      fontSize: '0.85rem',
                      '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.18)' }
                    }}
                  >
                    Login
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    component={RouterLink}
                    to="/register"
                    sx={{ px: 1.75, fontSize: '0.85rem' }}
                  >
                    Register
                  </Button>
                </Box>
              ) : (
                <StyledIconButton onClick={handleMenu} aria-label="Account menu">
                  <Avatar
                    sx={{
                      width: 32,
                      height: 32,
                      fontSize: '0.9rem',
                      bgcolor: 'primary.main',
                      fontWeight: 700
                    }}
                  >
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

      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: { xs: '85vw', sm: 320 }, maxWidth: 340 } }}
      >
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6" fontWeight={700} color="primary.main">
            Vendora
          </Typography>
          <IconButton onClick={() => setMobileOpen(false)} aria-label="Close navigation menu">
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider />

        <Box sx={{ p: 2 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              px: 1.5,
              py: 0.5,
              bgcolor: 'background.default'
            }}
          >
            <SearchIcon fontSize="small" color="action" sx={{ mr: 1 }} />
            <InputBase
              placeholder="Search products, shops..."
              fullWidth
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              sx={{ fontSize: '0.9rem' }}
            />
          </Box>
        </Box>

        <List sx={{ px: 1 }}>
          <ListItemButton onClick={() => handleMobileNavigate('/')} sx={{ borderRadius: 2 }}>
            <ListItemIcon>
              <HomeOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Home" />
          </ListItemButton>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <ListItemButton
                key={item.path}
                onClick={() => handleMobileNavigate(item.path)}
                sx={{ borderRadius: 2 }}
              >
                <ListItemIcon>
                  <Icon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            );
          })}
          {user && (
            <ListItemButton
              onClick={() => handleMobileNavigate('/orders')}
              sx={{ borderRadius: 2 }}
            >
              <ListItemIcon>
                <ReceiptLongIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="My Orders" />
            </ListItemButton>
          )}
        </List>

        {!user && (
          <Box sx={{ p: 2, mt: 'auto', display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            <Button variant="outlined" fullWidth onClick={() => handleMobileNavigate('/login')}>
              Login
            </Button>
            <Button variant="contained" fullWidth onClick={() => handleMobileNavigate('/register')}>
              Create Account
            </Button>
          </Box>
        )}
      </Drawer>
    </>
  );
};

export default Navbar;
