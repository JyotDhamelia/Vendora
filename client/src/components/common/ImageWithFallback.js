import React, { useState } from 'react';
import { Box } from '@mui/material';
import { getMediaUrl } from '../../utils/mediaUrl';

const DEFAULT_FALLBACK = 'https://via.placeholder.com/400x300?text=Vendora';

const ImageWithFallback = ({
  src,
  alt = '',
  aspectRatio = '4 / 3',
  fallback = DEFAULT_FALLBACK,
  sx = {},
  ...rest
}) => {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = failed ? fallback : getMediaUrl(src, fallback);

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        aspectRatio,
        overflow: 'hidden',
        bgcolor: '#F1F5F9',
        ...sx
      }}
    >
      <Box
        component="img"
        src={resolvedSrc}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        sx={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block'
        }}
        {...rest}
      />
    </Box>
  );
};

export default ImageWithFallback;
