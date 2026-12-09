import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Container,
    Typography,
    Button,
    IconButton,
    Stack,
    Skeleton
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { keyframes } from '@mui/system';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import { useNavigate } from 'react-router-dom';

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: scale(1.01);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

const SlideButton = styled(IconButton)(({ theme }) => ({
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(4px)',
    color: 'white',
    width: 36,
    height: 36,
    '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.25)',
    },
    transition: 'all 0.2s ease',
    border: '1px solid rgba(255, 255, 255, 0.2)',
}));

const BannerIndicator = styled(IconButton)(({ theme, active }) => ({
    padding: 3,
    opacity: active === 'true' ? 1 : 0.6,
    transform: active === 'true' ? 'scale(1.1)' : 'scale(1)',
    transition: 'all 0.2s ease',
}));

const BannerTitle = styled(Typography)(({ theme }) => ({
    fontWeight: 700,
    color: 'white',
    textShadow: '1px 1px 3px rgba(0,0,0,0.3)',
    lineHeight: 1.2,
    animation: `${fadeIn} 0.4s ease-out`,
    textAlign: 'center'
}));

const BannerDescription = styled(Typography)(({ theme }) => ({
    color: 'rgba(255,255,255,0.95)',
    textShadow: '1px 1px 2px rgba(0,0,0,0.3)',
    lineHeight: 1.4,
    fontWeight: 400,
    animation: `${fadeIn} 0.4s ease-out`,
    textAlign: 'center'
}));

const BannerButton = styled(Button)(({ theme }) => ({
    backgroundColor: 'white',
    color: theme.palette.primary.main,
    fontWeight: 600,
    borderRadius: 20,
    textTransform: 'none',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    transition: 'all 0.2s ease',
    animation: `${fadeIn} 0.4s ease-out`,
    '&:hover': {
        backgroundColor: 'rgba(255,255,255,0.95)',
        transform: 'translateY(-1px)',
        boxShadow: '0 3px 10px rgba(0,0,0,0.2)',
    },
}));

const BannerSlider = ({ banners }) => {
    const navigate = useNavigate();
    const [currentBanner, setCurrentBanner] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [currentImage, setCurrentImage] = useState(null);
    const [preloadedImages, setPreloadedImages] = useState({});
    const autoPlayRef = useRef(null);
    const timerRef = useRef(null);

    // Preload all banner images when component mounts
    useEffect(() => {
        if (banners && banners.length > 0) {
            const preloadImages = async () => {
                const imagePromises = banners.map((banner) => {
                    return new Promise((resolve) => {
                        const img = new Image();
                        img.src = banner.image;
                        img.onload = () => resolve({ id: banner.id, loaded: true });
                        img.onerror = () => resolve({ id: banner.id, loaded: false });
                    });
                });

                const results = await Promise.allSettled(imagePromises);
                const loadedImagesMap = {};
                results.forEach((result, index) => {
                    if (result.status === 'fulfilled') {
                        loadedImagesMap[banners[index].id] = true;
                    }
                });
                setPreloadedImages(loadedImagesMap);
            };

            preloadImages();
        }
    }, [banners]);

    // Load current banner image
    useEffect(() => {
        if (banners && banners.length > 0) {
            setImageLoaded(!!preloadedImages[banners[currentBanner].id]);
            setCurrentImage(banners[currentBanner].image);

            // If image isn't preloaded yet, load it now
            if (!preloadedImages[banners[currentBanner].id]) {
                const img = new Image();
                img.src = banners[currentBanner].image;
                img.onload = () => {
                    setImageLoaded(true);
                    setPreloadedImages(prev => ({ ...prev, [banners[currentBanner].id]: true }));
                };
                img.onerror = () => {
                    setCurrentImage('https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1920&h=800');
                    setImageLoaded(true);
                };
            }
        }
    }, [currentBanner, banners, preloadedImages]);

    const handleBannerChange = (newIndex) => {
        if (isTransitioning) return;
        setIsTransitioning(true);
        setCurrentBanner(newIndex);
        setTimeout(() => setIsTransitioning(false), 400);
    };

    const handlePrevBanner = () => {
        const newIndex = currentBanner === 0 ? banners.length - 1 : currentBanner - 1;
        handleBannerChange(newIndex);
        resetTimer();
    };

    const handleNextBanner = () => {
        const newIndex = (currentBanner + 1) % banners.length;
        handleBannerChange(newIndex);
        resetTimer();
    };

    const resetTimer = () => {
        if (timerRef.current) clearTimeout(timerRef.current);
    };

    // Set up auto-play using refs to avoid re-renders
    useEffect(() => {
        autoPlayRef.current = () => {
            if (isTransitioning || banners.length === 0) return;
            setIsTransitioning(true);
            setCurrentBanner((currentBanner + 1) % banners.length);
            setTimeout(() => setIsTransitioning(false), 400);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentBanner, banners, isTransitioning]);

    useEffect(() => {
        const play = () => {
            timerRef.current = setTimeout(() => {
                autoPlayRef.current();
                play();
            }, 5000);
        };

        play();
        return () => { if (timerRef.current) clearTimeout(timerRef.current); };
    }, []);

    if (!banners || banners.length === 0) return null;

    return (
        <Box
            sx={{
                position: 'relative',
                mb: { xs: 3, sm: 4 },
                height: { xs: '220px', sm: '280px', md: '360px' },
                overflow: 'hidden',
                boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
                bgcolor: 'grey.100'
            }}
        >
            {!imageLoaded && (
                <Skeleton
                    variant="rectangular"
                    width="100%"
                    height="100%"
                    animation="wave"
                />
            )}
            <Box
                sx={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    backgroundImage: `url(${currentImage})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    opacity: imageLoaded ? 1 : 0,
                    transition: 'opacity 0.4s ease-in-out',
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'linear-gradient(rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.5) 100%)',
                    }
                }}
            />
            <Container maxWidth="lg" sx={{ height: '100%' }}>
                <Box
                    sx={{
                        position: 'relative',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        textAlign: 'center',
                        px: { xs: 1.5, sm: 2, md: 3 },
                        py: { xs: 2, sm: 2.5, md: 3 }
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            mb: { xs: 1.5, sm: 2, md: 2.5 },
                            maxWidth: { xs: '100%', sm: '80%', md: '70%' }
                        }}
                    >
                        <BannerTitle
                            variant="h3"
                            component="h1"
                            sx={{
                                mb: { xs: 0.75, sm: 1, md: 1.5 },
                                fontSize: { xs: '1.5rem', sm: '1.8rem', md: '2.5rem' },
                            }}
                        >
                            {banners[currentBanner].title}
                        </BannerTitle>
                        <BannerDescription
                            variant="body1"
                            sx={{
                                mb: { xs: 1.5, sm: 1.75, md: 2 },
                                fontSize: { xs: '0.8rem', sm: '0.85rem', md: '0.95rem' },
                                mx: 'auto'
                            }}
                        >
                            {banners[currentBanner].description}
                        </BannerDescription>
                    </Box>
                    <BannerButton
                        variant="contained"
                        size="small"
                        onClick={() => banners[currentBanner].link && navigate(banners[currentBanner].link)}
                        sx={{
                            px: { xs: 2, sm: 2.5, md: 3 },
                            py: { xs: 0.5, sm: 0.75, md: 0.75 },
                            fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.85rem' },
                            minWidth: { xs: '100px', sm: '120px', md: '140px' }
                        }}
                    >
                        Shop Now
                    </BannerButton>
                </Box>
            </Container>

            {/* Navigation Arrows */}
            <SlideButton
                onClick={handlePrevBanner}
                sx={{
                    position: 'absolute',
                    left: { xs: 3, sm: 6, md: 12 },
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: { xs: 28, sm: 32, md: 36 },
                    height: { xs: 28, sm: 32, md: 36 },
                }}
            >
                <ArrowBackIosNewIcon sx={{ fontSize: { xs: '0.8rem', sm: '0.9rem', md: '1rem' } }} />
            </SlideButton>
            <SlideButton
                onClick={handleNextBanner}
                sx={{
                    position: 'absolute',
                    right: { xs: 3, sm: 6, md: 12 },
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: { xs: 28, sm: 32, md: 36 },
                    height: { xs: 28, sm: 32, md: 36 },
                }}
            >
                <ArrowForwardIosIcon sx={{ fontSize: { xs: '0.8rem', sm: '0.9rem', md: '1rem' } }} />
            </SlideButton>

            {/* Banner Indicators */}
            <Stack
                direction="row"
                spacing={0.5}
                sx={{
                    position: 'absolute',
                    bottom: { xs: 8, sm: 12 },
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 2,
                }}
            >
                {banners.map((_, index) => (
                    <BannerIndicator
                        key={index}
                        active={(index === currentBanner).toString()}
                        onClick={() => handleBannerChange(index)}
                        size="small"
                    >
                        <FiberManualRecordIcon
                            sx={{
                                fontSize: '0.6rem',
                                color: 'white',
                                filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.2))'
                            }}
                        />
                    </BannerIndicator>
                ))}
            </Stack>
        </Box>
    );
};

export default React.memo(BannerSlider); 