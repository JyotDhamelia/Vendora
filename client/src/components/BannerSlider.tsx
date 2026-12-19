import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Box, Typography, Button, Container, IconButton, styled } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ArrowBackIosNew, ArrowForwardIos } from '@mui/icons-material';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { Banner } from '@vendora/shared';
import SmoothImage from './common/SmoothImage';

const BannerTitle = styled(Typography)(({ theme }) => ({
  color: theme.palette.common.white,
  fontWeight: 700,
  textShadow: '0 2px 8px rgba(0,0,0,0.45)'
})) as typeof Typography;

const BannerDescription = styled(Typography)(() => ({
  color: 'rgba(255, 255, 255, 0.92)',
  textShadow: '0 1px 4px rgba(0,0,0,0.4)'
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
  const autoplay = useRef(
    Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true })
  );
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' }, [autoplay.current]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onSelect]);

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index);
    },
    [emblaApi]
  );

  if (!banners || banners.length === 0) return null;

  return (
    <Box
      sx={{
        position: 'relative',
        mb: { xs: 3, sm: 4 },
        height: { xs: '220px', sm: '280px', md: '360px' },
        overflow: 'hidden',
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
        bgcolor: '#0F172A'
      }}
    >
      <Box ref={emblaRef} sx={{ overflow: 'hidden', height: '100%' }}>
        <Box sx={{ display: 'flex', height: '100%' }}>
          {banners.map((banner, index) => (
            <Box
              key={banner.title || index}
              sx={{
                position: 'relative',
                flex: '0 0 100%',
                minWidth: 0,
                height: '100%'
              }}
            >
              <SmoothImage
                src={banner.image}
                alt={banner.title}
                loading={index === 0 ? 'eager' : 'lazy'}
                fallbackSrc="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1920&h=800"
                containerSx={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  bgcolor: '#0F172A'
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(rgba(15,23,42,0.52) 0%, rgba(15,23,42,0.34) 50%, rgba(15,23,42,0.58) 100%)',
                  pointerEvents: 'none'
                }}
              />
              <Container maxWidth="lg" sx={{ height: '100%', position: 'relative', zIndex: 1 }}>
                <Box
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center',
                    px: { xs: 4, sm: 6, md: 8 },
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
                        fontSize: { xs: '1.45rem', sm: '1.85rem', md: '2.5rem' }
                      }}
                    >
                      {banner.title}
                    </BannerTitle>
                    <BannerDescription
                      variant="body1"
                      sx={{
                        mb: { xs: 1.25, sm: 1.75, md: 2 },
                        fontSize: { xs: '0.8rem', sm: '0.88rem', md: '0.98rem' },
                        mx: 'auto'
                      }}
                    >
                      {banner.description}
                    </BannerDescription>
                  </Box>
                  <BannerButton
                    variant="contained"
                    size="small"
                    onClick={() => banner.link && navigate(banner.link)}
                    sx={{
                      px: { xs: 2.25, sm: 2.75, md: 3.25 },
                      py: { xs: 0.6, sm: 0.8 }
                    }}
                  >
                    Shop Now
                  </BannerButton>
                </Box>
              </Container>
            </Box>
          ))}
        </Box>
      </Box>

      {banners.length > 1 && (
        <>
          <IconButton
            onClick={scrollPrev}
            aria-label="Previous banner"
            sx={{
              position: 'absolute',
              left: { xs: 8, md: 16 },
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 2,
              color: 'white',
              bgcolor: 'rgba(0,0,0,0.28)',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.5)' }
            }}
          >
            <ArrowBackIosNew fontSize="small" />
          </IconButton>
          <IconButton
            onClick={scrollNext}
            aria-label="Next banner"
            sx={{
              position: 'absolute',
              right: { xs: 8, md: 16 },
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 2,
              color: 'white',
              bgcolor: 'rgba(0,0,0,0.28)',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.5)' }
            }}
          >
            <ArrowForwardIos fontSize="small" />
          </IconButton>

          <Box
            sx={{
              position: 'absolute',
              bottom: 12,
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: 1,
              zIndex: 2
            }}
          >
            {banners.map((_, index) => (
              <Box
                key={index}
                component="button"
                type="button"
                aria-label={`Go to slide ${index + 1}`}
                onClick={() => scrollTo(index)}
                sx={{
                  width: selectedIndex === index ? 24 : 8,
                  height: 8,
                  borderRadius: 4,
                  border: 0,
                  p: 0,
                  cursor: 'pointer',
                  bgcolor: selectedIndex === index ? 'common.white' : 'rgba(255,255,255,0.45)',
                  transition: 'width 0.25s ease, background-color 0.25s ease'
                }}
              />
            ))}
          </Box>
        </>
      )}
    </Box>
  );
};

export default BannerSlider;
