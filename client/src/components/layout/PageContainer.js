import React from 'react';
import { Container } from '@mui/material';

const PageContainer = ({ children, maxWidth = 'xl', sx = {}, ...rest }) => {
  return (
    <Container
      maxWidth={maxWidth}
      sx={{
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 3, md: 5 },
        ...sx
      }}
      {...rest}
    >
      {children}
    </Container>
  );
};

export default PageContainer;
