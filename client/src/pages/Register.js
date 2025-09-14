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
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Link as MuiLink
} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'customer'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');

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

        // Password validation
        if (!formData.password || !formData.confirmPassword) {
            setError('Please fill in both password fields');
            setLoading(false);
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters long');
            setLoading(false);
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        try {
            const response = await axios.post(`${API_URL}/api/auth/register`, {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                role: formData.role
            });

            // Show success message and redirect to login
            setSuccess('Registration successful! Redirecting to login...');
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (err) {
            console.error('Registration error:', err.response?.data || err);
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="xs" sx={{ py: 3 }}>
            <Paper elevation={1} sx={{ p: 2.5, borderRadius: 1 }}>
                <Typography variant="h6" component="h1" align="center" sx={{ mb: 1.5, fontWeight: 600 }}>
                    Create Account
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
                        label="Name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        margin="normal"
                        size="small"
                        required
                        disabled={loading}
                        sx={{ mt: 0.5, mb: 1 }}
                    />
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
                        sx={{ mt: 0, mb: 1 }}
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
                        sx={{ mt: 0, mb: 1 }}
                    />
                    <TextField
                        fullWidth
                        label="Confirm Password"
                        name="confirmPassword"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        margin="normal"
                        size="small"
                        required
                        disabled={loading}
                        sx={{ mt: 0, mb: 1 }}
                    />
                    <FormControl fullWidth margin="normal" size="small" disabled={loading} sx={{ mt: 0, mb: 1.5 }}>
                        <InputLabel>Role</InputLabel>
                        <Select
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            label="Role"
                        >
                            <MenuItem value="customer">Customer</MenuItem>
                            <MenuItem value="vendor">Vendor</MenuItem>
                        </Select>
                    </FormControl>
                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        color="primary"
                        size="small"
                        sx={{ py: 0.8 }}
                        disabled={loading}
                    >
                        {loading ? <CircularProgress size={20} /> : 'Sign Up'}
                    </Button>
                </form>

                <Box sx={{ mt: 1.5, textAlign: 'center' }}>
                    <Typography variant="body2">
                        Already have an account?{' '}
                        <MuiLink component={Link} to="/login" underline="hover">
                            Sign In
                        </MuiLink>
                    </Typography>
                </Box>
            </Paper>
        </Container>
    );
};

export default Register; 