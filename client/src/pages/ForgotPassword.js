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
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        confirmationCode: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [codeSent, setCodeSent] = useState(false);
    const [codeVerified, setCodeVerified] = useState(false);
    const [newPassword, setNewPassword] = useState({
        password: '',
        confirmPassword: ''
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handlePasswordChange = (e) => {
        setNewPassword({
            ...newPassword,
            [e.target.name]: e.target.value
        });
    };

    const handleSendCode = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            await axios.post(`${API_URL}/api/auth/forgot-password`, {
                email: formData.email
            });
            setSuccess('Confirmation code has been sent to your email');
            setCodeSent(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send confirmation code');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyCode = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            await axios.post(`${API_URL}/api/auth/verify-reset-code`, {
                email: formData.email,
                code: formData.confirmationCode
            });
            setSuccess('Code verified successfully');
            setCodeVerified(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid confirmation code');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        if (newPassword.password !== newPassword.confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        try {
            await axios.post(`${API_URL}/api/auth/reset-password`, {
                email: formData.email,
                code: formData.confirmationCode,
                password: newPassword.password
            });
            setSuccess('Password reset successful! Redirecting to login...');
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reset password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="xs" sx={{ py: 3 }}>
            <Paper elevation={1} sx={{ p: 2.5, borderRadius: 1 }}>
                <Typography variant="h6" align="center" sx={{ mb: 1.5, fontWeight: 600 }}>
                    Reset Password
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ mb: 1.5, py: 0.5 }}>
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert severity="success" sx={{ mb: 1.5, py: 0.5 }}>
                        {success}
                    </Alert>
                )}

                {!codeSent ? (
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
                            disabled={loading}
                            sx={{ mt: 0.5, mb: 1.5 }}
                        />
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            color="primary"
                            size="small"
                            sx={{ py: 0.8 }}
                            disabled={loading}
                        >
                            {loading ? <CircularProgress size={20} /> : 'Send Code'}
                        </Button>
                    </form>
                ) : !codeVerified ? (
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
                            disabled={loading}
                            sx={{ mt: 0.5, mb: 1.5 }}
                        />
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            color="primary"
                            size="small"
                            sx={{ py: 0.8 }}
                            disabled={loading}
                        >
                            {loading ? <CircularProgress size={20} /> : 'Verify Code'}
                        </Button>
                    </form>
                ) : (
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
                            disabled={loading}
                            sx={{ mt: 0.5, mb: 1.5 }}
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
                            disabled={loading}
                            sx={{ mt: 0, mb: 1.5 }}
                        />
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            color="primary"
                            size="small"
                            sx={{ py: 0.8 }}
                            disabled={loading}
                        >
                            {loading ? <CircularProgress size={20} /> : 'Reset Password'}
                        </Button>
                    </form>
                )}

                <Box sx={{ mt: 1.5, textAlign: 'center' }}>
                    <Typography variant="body2">
                        <MuiLink component={Link} to="/login" underline="hover">
                            Back to Login
                        </MuiLink>
                    </Typography>
                </Box>
            </Paper>
        </Container>
    );
};

export default ForgotPassword; 