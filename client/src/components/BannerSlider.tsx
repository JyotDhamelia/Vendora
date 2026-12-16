import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Button, Container, IconButton, Skeleton, styled } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ArrowBackIos, ArrowForwardIos } from '@mui/icons-material';
import { Banner } from '@vendora/shared';

const BannerTitle = styled(Typography)(({ theme }) => ({
  color: theme.palette.common.white,
  fontWeight: 700,
  textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
})) as typeof Typography;

const BannerDescription = styled(Typography)(({ theme }) => ({
  color: 'rgba(255, 255, 255, 0.92)',
  textShadow: '1px 1px 2px rgba(0,0,0,0.4)'
})) as typeof Typography;

const BannerButton = styled(Button)(({ theme }) => ({
  backgroundColor: theme.palette.common.white,
  color: theme.palette.primary.main,
  fontWeight: 600,
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.92)'
  }
}));

interface BannerSliderProps {
  banners: Banner[];
}

const BannerSlider: React.FC<BannerSliderProps> = ({ banners }) => {
  const navigate = useNavigate();
  const [currentBanner, setCurrentBanner] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [currentImage, setCurrentImage] = useState('');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoPlayRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (!banners || banners.length === 0) return;
    const targetSrc = banners[currentBanner]?.image;
    if (!targetSrc) return;

    setImageLoaded(false);
    const img = new Image();
    img.src = targetSrc;
    img.onload = () => {
      setCurrentImage(targetSrc);
      setImageLoaded(true);
    };
    img.onerror = () => {
      setCurrentImage(
        'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1920&h=800'
      );
      setImageLoaded(true);
    };
  }, [currentBanner, banners]);

  const handleBannerChange = (newIndex: number) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentBanner(newIndex);
    setTimeout(() => setIsTransitioning(false), 400);
  };

  const resetTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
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

  useEffect(() => {
    autoPlayRef.current = () => {
      if (isTransitioning || banners.length === 0) return;
      setIsTransitioning(true);
      setCurrentBanner((prev) => (prev + 1) % banners.length);
      setTimeout(() => setIsTransitioning(false), 400);
    };
  }, [banners, isTransitioning]);

  useEffect(() => {
    const play = () => {
      timerRef.current = setTimeout(() => {
        autoPlayRef.current();
        play();
      }, 5000);
    };
    play();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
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
        <Skeleton variant="rectangular" width="100%" height="100%" animation="wave" />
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
            background:
              'linear-gradient(rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.5) 100%)'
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
                fontSize: { xs: '1.5rem', sm: '1.8rem', md: '2.5rem' }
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
            onClick={() => banners[currentBanner].link && navigate(banners[currentBanner].link!)}
            sx={{
              px: { xs: 2, sm: 2.5, md: 3 },
              py: { xs: 0.5, sm: 0.75 }
            }}
          >
            Shop Now
          </BannerButton>
        </Box>
      </Container>

      {banners.length > 1 && (
        <>
          <IconButton
            onClick={handlePrevBanner}
            aria-label="Previous banner"
            sx={{
              position: 'absolute',
              left: { xs: 8, md: 16 },
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'white',
              bgcolor: 'rgba(0,0,0,0.28)',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.5)' }
            }}
          >
            <ArrowBackIos fontSize="small" />
          </IconButton>
          <IconButton
            onClick={handleNextBanner}
            aria-label="Next banner"
            sx={{
              position: 'absolute',
              right: { xs: 8, md: 16 },
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'white',
              bgcolor: 'rgba(0,0,0,0.28)',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.5)' }
            }}
          >
            <ArrowForwardIos fontSize="small" />
          </IconButton>
        </>
      )}
    </Box>
  );
};

export default BannerSlider;
