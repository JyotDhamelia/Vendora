import React, { useState, useEffect, useRef } from 'react';
import { Box, Skeleton, SxProps, Theme } from '@mui/material';

const DEFAULT_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';

interface SmoothImageProps {
  src: string;
  alt: string;
  aspectRatio?: string;
  height?: number | string | Record<string, number | string>;
  fallbackSrc?: string;
  objectFit?: 'cover' | 'contain';
  containerSx?: SxProps<Theme>;
  imgSx?: SxProps<Theme>;
  hoverZoom?: boolean;
  loading?: 'eager' | 'lazy';
}

const SmoothImage: React.FC<SmoothImageProps> = ({
  src,
  alt,
  aspectRatio,
  height,
  fallbackSrc = DEFAULT_FALLBACK_IMAGE,
  objectFit = 'cover',
  containerSx,
  imgSx,
  hoverZoom = false,
  loading = 'lazy'
}) => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [currentSrc, setCurrentSrc] = useState(src);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  const handleLoad = () => {
    setLoaded(true);
  };

  const handleError = () => {
    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else {
      setLoaded(true);
    }
  };

  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        bgcolor: '#F1F5F9',
        width: '100%',
        ...(aspectRatio ? { aspectRatio } : {}),
        ...(height ? { height } : {}),
        ...containerSx
      }}
    >
      {!loaded && (
        <Skeleton
          variant="rectangular"
          animation="wave"
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%'
          }}
        />
      )}
      <Box
        ref={imgRef}
        component="img"
        src={currentSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        onLoad={handleLoad}
        onError={handleError}
        sx={{
          width: '100%',
          height: '100%',
          display: 'block',
          objectFit,
          opacity: loaded ? 1 : 0,
          transition: 'opacity 0.25s ease-out, transform 0.35s ease',
          ...(hoverZoom && {
            '.MuiCard-root:hover &, .MuiCardActionArea-root:hover &': {
              transform: 'scale(1.04)'
            }
          }),
          ...imgSx
        }}
      />
    </Box>
  );
};

export default SmoothImage;
