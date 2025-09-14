import React from 'react';
import {
    Container,
    Paper,
    Typography,
    Box,
    Divider,
    Grid
} from '@mui/material';

const TermsAndConditions = () => {
    return (
        <Container maxWidth="md" sx={{ py: 3 }}>
            <Paper elevation={1} sx={{ p: 3 }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                    Terms and Conditions
                </Typography>
                <Typography variant="caption" color="text.secondary" paragraph>
                    Last updated: {new Date().toLocaleDateString()}
                </Typography>

                <Box sx={{ mt: 2 }}>
                    <Grid container spacing={2}>
                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                1. Acceptance of Terms
                            </Typography>
                            <Typography variant="body2" paragraph>
                                By accessing and using Vendora, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, please do not use our platform.
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                2. Vendor Responsibilities
                            </Typography>
                            <Typography variant="body2" paragraph>
                                Vendors must provide accurate information, ensure product quality and authenticity, and maintain professional communication with customers. Vendors are responsible for properly handling customer service inquiries and disputes.
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                3. Platform Rules
                            </Typography>
                            <Typography variant="body2" paragraph>
                                Prohibited items include illegal, counterfeit, or restricted products. Pricing must be fair and competitive. All content must comply with our guidelines and not violate any laws or regulations.
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                4. Fees and Payments
                            </Typography>
                            <Typography variant="body2" paragraph>
                                Vendors agree to pay all applicable fees for using the platform, including commission fees on sales and any other fees outlined in our fee structure.
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                5. Intellectual Property
                            </Typography>
                            <Typography variant="body2" paragraph>
                                Vendors must respect intellectual property rights and not infringe on any copyrights, trademarks, or other proprietary rights.
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                6. Termination
                            </Typography>
                            <Typography variant="body2" paragraph>
                                We reserve the right to terminate or suspend vendor accounts that violate these terms or engage in fraudulent activities.
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                7. Limitation of Liability
                            </Typography>
                            <Typography variant="body2" paragraph>
                                Vendora is not liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the platform.
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                                8. Changes to Terms
                            </Typography>
                            <Typography variant="body2" paragraph>
                                We reserve the right to modify these terms at any time. Continued use of the platform after changes constitutes acceptance of the new terms.
                            </Typography>
                        </Grid>
                    </Grid>

                    <Box sx={{ mt: 3 }}>
                        <Typography variant="caption" color="text.secondary">
                            By creating a shop on Vendora, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions.
                        </Typography>
                    </Box>
                </Box>
            </Paper>
        </Container>
    );
};

export default TermsAndConditions; 