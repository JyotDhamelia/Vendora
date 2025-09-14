import React from 'react';
import { Card, CardContent, CardMedia, Typography, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const CategoryCard = ({ category }) => {
    const navigate = useNavigate();

    return (
        <Card
            onClick={() => navigate(`/products?category=${category._id}`)}
            sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.1)'
                },
                borderRadius: 2,
                overflow: 'hidden'
            }}
        >
            <Box sx={{ position: 'relative' }}>
                <CardMedia
                    component="img"
                    height="200"
                    image={category.image}
                    alt={category.name}
                    sx={{
                        objectFit: 'cover',
                        transition: 'transform 0.3s ease',
                        '&:hover': {
                            transform: 'scale(1.05)'
                        }
                    }}
                />
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
                        p: 2
                    }}
                >
                    <Typography
                        variant="h6"
                        component="h3"
                        sx={{
                            color: 'white',
                            fontWeight: 600,
                            textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
                        }}
                    >
                        {category.name}
                    </Typography>
                    <Typography
                        variant="body2"
                        sx={{
                            color: 'rgba(255,255,255,0.9)',
                            mt: 0.5
                        }}
                    >
                        {category.description}
                    </Typography>
                </Box>
            </Box>
        </Card>
    );
};

export default CategoryCard; 