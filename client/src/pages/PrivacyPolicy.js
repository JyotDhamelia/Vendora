import React from 'react';
import {
    Container,
    Paper,
    Typography,
    Box,
    Divider,
    Grid
} from '@mui/material';

const PrivacyPolicy = () => {
    return (
        <Container maxWidth="md" sx={{ py: 3 }}>
            <Paper elevation={1} sx={{ p: 3 }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                    Privacy Policy
                </Typography>
                <Typography variant="caption" color="text.secondary" paragraph>
                    Last updated: {new Date().toLocaleDateString()}
                </Typography>

                <Box sx={{ mt: 2 }}>
                    <Grid container spacing={2}>
                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                1. Information We Collect
                            </Typography>
                            <Typography variant="body2" paragraph>
                                We collect personal information (name, contact details, payment info), account information, transaction details, and usage data to provide and improve our services.
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                2. How We Use Your Information
                            </Typography>
                            <Typography variant="body2" paragraph>
                                Your information is used to process orders, manage your account, communicate with you about your orders and account, and improve our platform's features and functionality.
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                3. Data Sharing
                            </Typography>
                            <Typography variant="body2" paragraph>
                                We share information with vendors for order fulfillment, third-party service providers that help us operate our business, and when required by law or governmental request.
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                4. Data Security
                            </Typography>
                            <Typography variant="body2" paragraph>
                                We implement appropriate security measures to protect your data, though no method of internet transmission is 100% secure.
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                5. Your Rights
                            </Typography>
                            <Typography variant="body2" paragraph>
                                Depending on your location, you may have rights to access, correct, delete, or object to the processing of your personal information.
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                6. Cookies
                            </Typography>
                            <Typography variant="body2" paragraph>
                                We use cookies and similar technologies to enhance your browsing experience and collect usage information.
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                7. Children's Privacy
                            </Typography>
                            <Typography variant="body2" paragraph>
                                Our services are not intended for individuals under 18 years of age.
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                8. Contact Us
                            </Typography>
                            <Typography variant="body2">
                                Email: privacy@vendora.in | Phone: +91 98765 43210
                            </Typography>
                            <Typography variant="body2" paragraph>
                                Address: 201, Vendora Tower, Bandra Kurla Complex, Mumbai, Maharashtra 400051
                            </Typography>
                        </Grid>
                    </Grid>

                    <Box sx={{ mt: 3 }}>
                        <Typography variant="caption" color="text.secondary">
                            By using Vendora, you agree to the collection and use of information in accordance with this policy.
                        </Typography>
                    </Box>
                </Box>
            </Paper>
        </Container>
    );
};

export default PrivacyPolicy; 