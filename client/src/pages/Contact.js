import React, { useState } from 'react';
import {
    Typography,
    TextField,
    Button,
    CircularProgress,
    Grid,
    Paper,
    Box,
    Snackbar,
    Alert,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import styled from '@emotion/styled';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Styled components with reduced spacing and padding
const ContactWrapper = styled(Box)(({ theme }) => ({
    padding: '1.5rem',
    maxWidth: '1200px',
    margin: '0 auto',
}));

const ContactCard = styled(Paper)(({ theme }) => ({
    padding: '1.5rem',
    height: '100%',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
    transition: 'box-shadow 0.3s ease',
    '&:hover': {
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
    },
}));

const InfoItem = styled(Box)(({ theme }) => ({
    display: 'flex',
    alignItems: 'flex-start',
    marginBottom: '0.75rem',
}));

const IconWrapper = styled(Box)(({ theme }) => ({
    marginRight: '0.75rem',
    marginTop: '2px',
    color: '#1976d2',
}));

const WeekDayItem = styled(Box)(({ theme }) => ({
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.5rem',
}));

const Contact = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    });

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Form validation
        if (!formData.name || !formData.email || !formData.subject || !formData.message) {
            setError(true);
            setErrorMessage('Please fill all required fields');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError(true);
            setErrorMessage('Please enter a valid email address');
            return;
        }

        setLoading(true);

        try {
            // Send email via API
            const response = await axios.post(`${API_URL}/api/contact`, {
                name: formData.name,
                email: formData.email,
                subject: formData.subject,
                message: formData.message,
                to: 'dynamonsworld2015@gmail.com' // Updated email address
            });

            if (response.data.success) {
                setSuccess(true);
                setFormData({ name: '', email: '', subject: '', message: '' });
            } else {
                throw new Error(response.data.message || 'Failed to send message');
            }
        } catch (err) {
            console.error('Error sending email:', err);
            setError(true);
            setErrorMessage(err.response?.data?.message || 'Failed to send message. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ContactWrapper>
            <Typography
                variant="h5"
                component="h1"
                gutterBottom
                sx={{ fontWeight: 600, mb: 2, textAlign: 'center' }}
            >
                Contact Us
            </Typography>

            <Snackbar open={success} autoHideDuration={6000} onClose={() => setSuccess(false)}>
                <Alert onClose={() => setSuccess(false)} severity="success" sx={{ width: '100%' }}>
                    Message sent successfully! We'll get back to you soon.
                </Alert>
            </Snackbar>

            <Snackbar open={error} autoHideDuration={6000} onClose={() => setError(false)}>
                <Alert onClose={() => setError(false)} severity="error" sx={{ width: '100%' }}>
                    {errorMessage || 'An error occurred. Please try again.'}
                </Alert>
            </Snackbar>

            <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                    <ContactCard elevation={0}>
                        <Typography variant="h6" component="h2" gutterBottom sx={{ fontWeight: 600, mb: 1.5 }}>
                            Get In Touch
                        </Typography>

                        <Box mb={2}>
                            <InfoItem>
                                <IconWrapper>
                                    <EmailIcon fontSize="small" />
                                </IconWrapper>
                                <Box>
                                    <Typography variant="body2" fontWeight={500}>Email</Typography>
                                    <Typography variant="body2" color="text.secondary">dynamonsworld2015@gmail.com</Typography>
                                </Box>
                            </InfoItem>

                            <InfoItem>
                                <IconWrapper>
                                    <PhoneIcon fontSize="small" />
                                </IconWrapper>
                                <Box>
                                    <Typography variant="body2" fontWeight={500}>Phone</Typography>
                                    <Typography variant="body2" color="text.secondary">+91 98765 43210</Typography>
                                </Box>
                            </InfoItem>

                            <InfoItem>
                                <IconWrapper>
                                    <LocationOnIcon fontSize="small" />
                                </IconWrapper>
                                <Box>
                                    <Typography variant="body2" fontWeight={500}>Address</Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        201, Vendora Tower, Bandra Kurla Complex, Mumbai, Maharashtra 400051
                                    </Typography>
                                </Box>
                            </InfoItem>
                        </Box>

                        <Typography variant="h6" component="h2" gutterBottom sx={{ fontWeight: 600, mb: 1.5, mt: 2 }}>
                            Business Hours
                        </Typography>

                        <Box>
                            <WeekDayItem>
                                <Typography variant="body2" fontWeight={500}>Monday - Friday</Typography>
                                <Typography variant="body2">10:00 AM - 7:00 PM</Typography>
                            </WeekDayItem>
                            <WeekDayItem>
                                <Typography variant="body2" fontWeight={500}>Saturday</Typography>
                                <Typography variant="body2">11:00 AM - 5:00 PM</Typography>
                            </WeekDayItem>
                            <WeekDayItem>
                                <Typography variant="body2" fontWeight={500}>Sunday</Typography>
                                <Typography variant="body2">Closed</Typography>
                            </WeekDayItem>
                        </Box>
                    </ContactCard>
                </Grid>

                <Grid item xs={12} md={8}>
                    <ContactCard elevation={0}>
                        <Typography variant="h6" component="h2" gutterBottom sx={{ fontWeight: 600, mb: 1.5 }}>
                            Send Us a Message
                        </Typography>

                        <form onSubmit={handleSubmit}>
                            <Grid container spacing={1.5}>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="Full Name"
                                        name="name"
                                        variant="outlined"
                                        size="small"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="Email Address"
                                        name="email"
                                        variant="outlined"
                                        size="small"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        type="email"
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Subject"
                                        name="subject"
                                        variant="outlined"
                                        size="small"
                                        value={formData.subject}
                                        onChange={handleChange}
                                        required
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Message"
                                        name="message"
                                        variant="outlined"
                                        multiline
                                        rows={5}
                                        value={formData.message}
                                        onChange={handleChange}
                                        required
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        color="primary"
                                        size="small"
                                        disabled={loading}
                                        startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <SendIcon fontSize="small" />}
                                        sx={{
                                            px: 2,
                                            py: 0.75,
                                            fontWeight: 500,
                                            boxShadow: 'none',
                                            '&:hover': {
                                                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                                            }
                                        }}
                                    >
                                        {loading ? 'Sending...' : 'Send Message'}
                                    </Button>
                                </Grid>
                            </Grid>
                        </form>
                    </ContactCard>
                </Grid>
            </Grid>
        </ContactWrapper>
    );
};

export default Contact; 