import React, { useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeProvider, CssBaseline, Snackbar, Alert } from '@mui/material';
import { store } from './store';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { closeCartNotification, fetchCart } from './store/slices/cartSlice';
import { theme } from './theme';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AppRoutes from './app/AppRoutes';
import ErrorBoundary from './components/common/ErrorBoundary';
import ChatWidget from './components/ChatWidget';

const AppShell: React.FC = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const notification = useAppSelector((state) => state.cart.notification);

  useEffect(() => {
    if (user) {
      dispatch(fetchCart());
    }
  }, [user, dispatch]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <AppRoutes />
          </main>
          <Footer />
        </div>
        <ChatWidget />
      </Router>
      <Snackbar
        open={notification.open}
        autoHideDuration={3000}
        onClose={() => dispatch(closeCartNotification())}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={() => dispatch(closeCartNotification())} severity={notification.severity}>
          {notification.message}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <AppShell />
      </Provider>
    </ErrorBoundary>
  );
}

export default App;
