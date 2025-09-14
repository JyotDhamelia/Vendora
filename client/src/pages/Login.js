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
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const response = await axios.post(`${API_URL}/api/auth/login`, formData);

            // Show success message
            setSuccess('Login successful! Redirecting...');

            // Update auth context with user data and token
            login({
                ...response.data.user,
                token: response.data.token
            });

            // Redirect to home page
            setTimeout(() => {
                navigate('/');
            }, 1500);
        } catch (err) {
            console.error('Login error:', err.response?.data || err);
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="xs" sx={{ py: 3 }}>
            <Paper elevation={1} sx={{ p: 2.5, borderRadius: 1 }}>
                <Typography variant="h6" component="h1" align="center" sx={{ mb: 1.5, fontWeight: 600 }}>
                    Login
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

                <form onSubmit={handleSubmit}>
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
                    <TextField
                        fullWidth
                        label="Password"
                        name="password"
                        type="password"
                        value={formData.password}
                        onChange={handleChange}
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
                        sx={{ py: 0.8 }}
                        size="small"
                        disabled={loading}
                    >
                        {loading ? <CircularProgress size={20} /> : 'Login'}
                    </Button>
                </form>

                <Box sx={{ mt: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2">
                        <MuiLink component={Link} to="/register" underline="hover">
                            Create Account
                        </MuiLink>
                    </Typography>
                    <Typography variant="body2">
                        <MuiLink component={Link} to="/forgot-password" underline="hover">
                            Forgot Password?
                        </MuiLink>
                    </Typography>
                </Box>
            </Paper>
        </Container>
    );
};

export default Login; 