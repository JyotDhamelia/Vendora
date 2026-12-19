import React from 'react';
import {
  Box,
  Breadcrumbs,
  Container,
  ContainerProps,
  Link,
  Stack,
  Typography
} from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Link as RouterLink } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  action?: React.ReactNode;
  maxWidth?: ContainerProps['maxWidth'];
}

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  breadcrumbs,
  action,
  maxWidth = 'xl'
}) => {
  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
        py: { xs: 2, sm: 2.5 }
      }}
    >
      <Container maxWidth={maxWidth} sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumbs
            separator={<NavigateNextIcon fontSize="small" sx={{ color: 'text.disabled' }} />}
            aria-label="breadcrumb"
            sx={{
              mb: 1,
              '& .MuiBreadcrumbs-ol': {
                flexWrap: 'wrap',
                rowGap: 0.25
              }
            }}
          >
            {breadcrumbs.map((item, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              if (!isLast && item.to) {
                return (
                  <Link
                    key={item.label}
                    component={RouterLink}
                    to={item.to}
                    underline="hover"
                    color="text.secondary"
                    sx={{ fontSize: '0.82rem', fontWeight: 500 }}
                  >
                    {item.label}
                  </Link>
                );
              }
              return (
                <Typography
                  key={item.label}
                  color="text.primary"
                  sx={{ fontSize: '0.82rem', fontWeight: 600 }}
                >
                  {item.label}
                </Typography>
              );
            })}
          </Breadcrumbs>
        )}

        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap={1.5}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h5"
              component="h1"
              sx={{
                fontWeight: 700,
                fontSize: { xs: '1.3rem', sm: '1.55rem' },
                lineHeight: 1.25,
                letterSpacing: '-0.01em'
              }}
            >
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                {subtitle}
              </Typography>
            )}
          </Box>

          {action && <Box sx={{ maxWidth: '100%' }}>{action}</Box>}
        </Stack>
      </Container>
    </Box>
  );
};

export default PageHeader;
