import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Link as MuiLink
} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { ForgotPasswordSchema, ResetPasswordSchema } from '@vendora/shared';
import axiosClient from '../api/axiosClient';
import { validateWithSchema } from '../utils/validateForm';

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', confirmationCode: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [codeVerified, setCodeVerified] = useState(false);
  const [newPassword, setNewPassword] = useState({ password: '', confirmPassword: '' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewPassword((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validation = validateWithSchema(ForgotPasswordSchema, { email: formData.email });
    if (!validation.success) {
      setError(validation.errors.email || 'Please enter a valid email');
      return;
    }

    setLoading(true);
    try {
      await axiosClient.post('/api/auth/forgot-password', { email: validation.data.email });
      setSuccess('Confirmation code has been sent to your email');
      setCodeSent(true);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to send confirmation code';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await axiosClient.post('/api/auth/verify-reset-code', {
        email: formData.email,
        code: formData.confirmationCode
      });
      setSuccess('Code verified successfully');
      setCodeVerified(true);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Invalid confirmation code';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validation = validateWithSchema(ResetPasswordSchema, { password: newPassword.password });
    if (!validation.success) {
      setError(validation.errors.password || 'Invalid password');
      return;
    }

    if (newPassword.password !== newPassword.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await axiosClient.post('/api/auth/reset-password', {
        email: formData.email,
        code: formData.confirmationCode,
        password: validation.data.password
      });
      setSuccess('Password reset successful! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to reset password';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ py: { xs: 4, sm: 6 } }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3.5 },
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Typography variant="h5" component="h1" align="center" sx={{ mb: 2, fontWeight: 700 }}>
          Reset Password
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        {!codeSent && (
          <form onSubmit={handleSendCode}>
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              margin="normal"
              size="small"
              required
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ mt: 2 }}
            >
              {loading ? <CircularProgress size={22} color="inherit" /> : 'Send Confirmation Code'}
            </Button>
          </form>
        )}

        {codeSent && !codeVerified && (
          <form onSubmit={handleVerifyCode}>
            <TextField
              fullWidth
              label="Confirmation Code"
              name="confirmationCode"
              value={formData.confirmationCode}
              onChange={handleChange}
              margin="normal"
              size="small"
              required
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ mt: 2 }}
            >
              {loading ? <CircularProgress size={22} color="inherit" /> : 'Verify Code'}
            </Button>
          </form>
        )}

        {codeVerified && (
          <form onSubmit={handleResetPassword}>
            <TextField
              fullWidth
              label="New Password"
              name="password"
              type="password"
              value={newPassword.password}
              onChange={handlePasswordChange}
              margin="normal"
              size="small"
              required
            />
            <TextField
              fullWidth
              label="Confirm New Password"
              name="confirmPassword"
              type="password"
              value={newPassword.confirmPassword}
              onChange={handlePasswordChange}
              margin="normal"
              size="small"
              required
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ mt: 2 }}
            >
              {loading ? <CircularProgress size={22} color="inherit" /> : 'Reset Password'}
            </Button>
          </form>
        )}

        <Box sx={{ textAlign: 'center', mt: 2 }}>
          <MuiLink component={Link} to="/login" variant="body2">
            Back to Login
          </MuiLink>
        </Box>
      </Paper>
    </Container>
  );
};

export default ForgotPassword;
