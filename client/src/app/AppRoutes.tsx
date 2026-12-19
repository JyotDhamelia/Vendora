import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import { PageRouteFallback } from '../components/common/PageSkeletons';
import { useAppSelector } from '../store/hooks';
import Home from '../pages/Home';
import Products from '../pages/Products';
import ProductDetail from '../pages/ProductDetail';
import Categories from '../pages/Categories';
import Shops from '../pages/Shops';
import ShopDetails from '../pages/ShopDetails';
import SearchResults from '../pages/SearchResults';
import Login from '../pages/Login';
import Register from '../pages/Register';

const ForgotPassword = lazy(() => import('../pages/ForgotPassword'));
const Profile = lazy(() => import('../pages/Profile'));
const CreateShop = lazy(() => import('../pages/CreateShop'));
const EditShop = lazy(() => import('../pages/EditShop'));
const MyShop = lazy(() => import('../pages/MyShop'));
const TermsAndConditions = lazy(() => import('../pages/TermsAndConditions'));
const PrivacyPolicy = lazy(() => import('../pages/PrivacyPolicy'));
const AddProduct = lazy(() => import('../pages/AddProduct'));
const MyProducts = lazy(() => import('../pages/MyProducts'));
const Contact = lazy(() => import('../pages/Contact'));
const FAQ = lazy(() => import('../pages/FAQ'));
const Checkout = lazy(() => import('../pages/Checkout'));
const Orders = lazy(() => import('../pages/Orders'));
const VendorOrders = lazy(() => import('../pages/VendorOrders'));

const AuthRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, loading } = useAppSelector((state) => state.auth);

  if (loading) {
    return <PageRouteFallback />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AppRoutes: React.FC = () => (
  <Suspense fallback={<PageRouteFallback />}>
    <Routes>
      <Route path="/" element={<Home />} />

      <Route
        path="/login"
        element={
          <AuthRoute>
            <Login />
          </AuthRoute>
        }
      />
      <Route
        path="/register"
        element={
          <AuthRoute>
            <Register />
          </AuthRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <AuthRoute>
            <ForgotPassword />
          </AuthRoute>
        }
      />

      <Route path="/products" element={<Products />} />
      <Route path="/product/:productId" element={<ProductDetail />} />
      <Route path="/categories" element={<Categories />} />
      <Route path="/shops" element={<Shops />} />
      <Route path="/shop/:shopId" element={<ShopDetails />} />
      <Route path="/terms" element={<TermsAndConditions />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/faq" element={<FAQ />} />
      <Route path="/search" element={<SearchResults />} />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/create-shop"
        element={
          <ProtectedRoute>
            <CreateShop />
          </ProtectedRoute>
        }
      />
      <Route
        path="/edit-shop/:shopId"
        element={
          <ProtectedRoute>
            <EditShop />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-shop"
        element={
          <ProtectedRoute>
            <MyShop />
          </ProtectedRoute>
        }
      />
      <Route
        path="/add-product"
        element={
          <ProtectedRoute>
            <AddProduct />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-products"
        element={
          <ProtectedRoute>
            <MyProducts />
          </ProtectedRoute>
        }
      />
      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <Orders />
          </ProtectedRoute>
        }
      />
      <Route
        path="/vendor/orders"
        element={
          <ProtectedRoute>
            <VendorOrders />
          </ProtectedRoute>
        }
      />
    </Routes>
  </Suspense>
);

export default AppRoutes;
