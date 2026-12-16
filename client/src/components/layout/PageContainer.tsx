import React from 'react';
import { Container, ContainerProps } from '@mui/material';

const PageContainer: React.FC<ContainerProps> = ({
  children,
  maxWidth = 'xl',
  sx = {},
  ...rest
}) => {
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
