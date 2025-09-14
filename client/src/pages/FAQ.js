import React, { useState } from 'react';
import {
    Container,
    Typography,
    Box,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Divider,
    Paper,
    TextField,
    InputAdornment,
    IconButton,
} from '@mui/material';
import {
    ExpandMore as ExpandMoreIcon,
    Search as SearchIcon,
    Clear as ClearIcon
} from '@mui/icons-material';
import styled from '@emotion/styled';

const FAQWrapper = styled(Box)(({ theme }) => ({
    padding: '1.5rem',
    maxWidth: '1000px',
    margin: '0 auto',
}));

const CategoryTitle = styled(Typography)(({ theme }) => ({
    fontWeight: 600,
    marginTop: '1.5rem',
    marginBottom: '0.75rem',
    fontSize: '1.1rem',
    paddingBottom: '0.5rem',
    borderBottom: '1px solid #f0f0f0',
}));

const FAQ = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedPanel, setExpandedPanel] = useState(false);

    const faqData = [
        {
            category: "Shopping & Orders",
            questions: [
                {
                    id: 'q1',
                    question: "How do I place an order?",
                    answer: "To place an order, browse our products, add items to your cart, and proceed to checkout. You'll need to provide shipping information and payment details to complete your purchase."
                },
                {
                    id: 'q2',
                    question: "What payment methods do you accept?",
                    answer: "We accept credit/debit cards (Visa, Mastercard, RuPay), UPI payments, net banking, and wallet payments through our secure payment gateway. Cash on Delivery is also available for eligible orders."
                },
                {
                    id: 'q3',
                    question: "How can I track my order?",
                    answer: "After your order ships, you'll receive a tracking number via email. You can also track your order by logging into your account and viewing your order history."
                },
                {
                    id: 'q4',
                    question: "What is the estimated delivery time?",
                    answer: "Delivery times vary depending on your location. Typically, orders are delivered within 3-7 business days across major cities in India, and 5-10 business days for remote areas."
                }
            ]
        },
        {
            category: "Returns & Refunds",
            questions: [
                {
                    id: 'q5',
                    question: "What is your return policy?",
                    answer: "We offer a 7-day return policy for most items. Products must be in their original condition with all tags and packaging intact. Some categories like perishables and personal care items may not be eligible for returns."
                },
                {
                    id: 'q6',
                    question: "How do I initiate a return?",
                    answer: "To initiate a return, log in to your account, go to your orders, select the order containing the item you wish to return, and follow the return instructions. You can also contact our customer support team for assistance."
                },
                {
                    id: 'q7',
                    question: "When will I receive my refund?",
                    answer: "Refunds are processed within a maximum of 7-10 business days after we receive and inspect the returned item. The time it takes for the refund to appear in your account depends on your payment method and bank processing times."
                }
            ]
        },
        {
            category: "Account & Security",
            questions: [
                {
                    id: 'q8',
                    question: "How do I create an account?",
                    answer: "You can create an account by clicking on the 'Sign Up' link at the top of our website. You'll need to provide your name, email address, and create a password. You can also register using your social media accounts."
                },
                {
                    id: 'q9',
                    question: "What should I do if I forget my password?",
                    answer: "If you forget your password, click on the 'Forgot Password' link on the login page. Enter your registered email address, and we'll send you instructions to reset your password."
                },
                {
                    id: 'q10',
                    question: "Is my personal information secure?",
                    answer: "Yes, we take data security seriously. We use industry-standard encryption to protect your personal and payment information. We never share your data with third parties without your consent. Please review our Privacy Policy for more details."
                }
            ]
        },
        {
            category: "Selling on Vendora",
            questions: [
                {
                    id: 'q11',
                    question: "How can I become a seller on Vendora?",
                    answer: "To become a seller, click on the 'Become a Seller' link and complete the registration process. You'll need to provide business details, bank account information for payments, and agree to our seller terms and conditions."
                },
                {
                    id: 'q12',
                    question: "What are the fees for selling on Vendora?",
                    answer: "Vendora charges a small commission on each sale, typically ranging from 5-15% depending on the product category. There are no listing fees or monthly subscription charges for basic seller accounts."
                },
                {
                    id: 'q13',
                    question: "How and when do I get paid for my sales?",
                    answer: "Payments are processed every 7 days for all successfully delivered and non-returned orders. The amount is directly transferred to your registered bank account after deducting applicable fees and charges."
                }
            ]
        },
        {
            category: "Technical Support",
            questions: [
                {
                    id: 'q14',
                    question: "The website/app is not working properly. What should I do?",
                    answer: "Try clearing your browser cache or updating the app to the latest version. If the problem persists, please contact our technical support team with details about the issue, including screenshots if possible."
                },
                {
                    id: 'q15',
                    question: "How do I contact customer support?",
                    answer: "You can reach our customer support team through the 'Contact Us' page on our website, by emailing support@vendora.in, or by calling our customer service number at +91 98765 43210. Our support hours are Monday to Friday, 10:00 AM to 7:00 PM, and Saturday, 11:00 AM to 5:00 PM IST."
                }
            ]
        }
    ];

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
        setExpandedPanel(false);
    };

    const clearSearch = () => {
        setSearchTerm('');
        setExpandedPanel(false);
    };

    const handleChange = (panel) => (event, isExpanded) => {
        setExpandedPanel(isExpanded ? panel : false);
    };

    const filterFAQs = () => {
        if (!searchTerm.trim()) return faqData;

        const term = searchTerm.toLowerCase();
        return faqData.map(category => {
            const filteredQuestions = category.questions.filter(q =>
                q.question.toLowerCase().includes(term) ||
                q.answer.toLowerCase().includes(term)
            );

            return {
                ...category,
                questions: filteredQuestions
            };
        }).filter(category => category.questions.length > 0);
    };

    const filteredFAQs = filterFAQs();

    return (
        <FAQWrapper>
            <Typography
                variant="h5"
                component="h1"
                sx={{
                    fontWeight: 600,
                    mb: 3,
                    textAlign: 'center'
                }}
            >
                Frequently Asked Questions
            </Typography>

            <Paper
                elevation={0}
                sx={{
                    p: 2,
                    mb: 3,
                    borderRadius: 2,
                    border: '1px solid #e0e0e0'
                }}
            >
                <Typography variant="body2" sx={{ mb: 1.5, color: 'text.secondary' }}>
                    Find answers to common questions about shopping on Vendora, returns, seller information, and more.
                </Typography>

                <TextField
                    fullWidth
                    placeholder="Search for questions or keywords..."
                    value={searchTerm}
                    onChange={handleSearch}
                    size="small"
                    sx={{ mb: 1 }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon fontSize="small" color="action" />
                            </InputAdornment>
                        ),
                        endAdornment: searchTerm && (
                            <InputAdornment position="end">
                                <IconButton size="small" onClick={clearSearch}>
                                    <ClearIcon fontSize="small" />
                                </IconButton>
                            </InputAdornment>
                        )
                    }}
                />
            </Paper>

            {filteredFAQs.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="body1" color="text.secondary">
                        No results found for "{searchTerm}"
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Try using different keywords or browse through the categories below
                    </Typography>
                </Box>
            ) : (
                filteredFAQs.map((category, index) => (
                    category.questions.length > 0 && (
                        <Box key={index}>
                            <CategoryTitle variant="h6">
                                {category.category}
                            </CategoryTitle>

                            {category.questions.map((faq) => (
                                <Accordion
                                    key={faq.id}
                                    expanded={expandedPanel === faq.id}
                                    onChange={handleChange(faq.id)}
                                    elevation={0}
                                    sx={{
                                        mb: 1,
                                        border: '1px solid #eee',
                                        '&:before': { display: 'none' }
                                    }}
                                >
                                    <AccordionSummary
                                        expandIcon={<ExpandMoreIcon />}
                                        sx={{
                                            bgcolor: expandedPanel === faq.id ? 'rgba(0, 0, 0, 0.03)' : 'transparent',
                                            '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.02)' }
                                        }}
                                    >
                                        <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                                            {faq.question}
                                        </Typography>
                                    </AccordionSummary>
                                    <AccordionDetails sx={{ pt: 0.5, pb: 1.5 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            {faq.answer}
                                        </Typography>
                                    </AccordionDetails>
                                </Accordion>
                            ))}
                        </Box>
                    )
                ))
            )}

            <Divider sx={{ my: 3 }} />

            <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                    Can't find what you're looking for?
                </Typography>
                <Typography
                    variant="body2"
                    color="primary"
                    sx={{ fontWeight: 500, mt: 0.5, cursor: 'pointer' }}
                    onClick={() => window.location.href = '/contact'}
                >
                    Contact our support team
                </Typography>
            </Box>
        </FAQWrapper>
    );
};

export default FAQ; 