import { Components, Theme } from '@mui/material/styles';

const components: Components<Omit<Theme, 'components'>> = {
  MuiCssBaseline: {
    styleOverrides: {
      html: {
        scrollBehavior: 'smooth',
        scrollbarGutter: 'stable'
      },
      body: {
        backgroundColor: '#F8FAFC',
        color: '#0F172A',
        overflowX: 'clip',
        fontVariantNumeric: 'tabular-nums'
      }
    }
  },
  MuiButton: {
    defaultProps: {
      disableElevation: true
    },
    styleOverrides: {
      root: {
        borderRadius: 10,
        paddingInline: 18,
        minHeight: 40
      },
      sizeLarge: {
        minHeight: 46,
        fontSize: '0.95rem'
      }
    }
  },
  MuiCard: {
    defaultProps: {
      elevation: 0
    },
    styleOverrides: {
      root: {
        borderRadius: 14,
        border: '1px solid #E2E8F0',
        backgroundColor: '#FFFFFF',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease'
      }
    }
  },
  MuiPaper: {
    styleOverrides: {
      root: {
        backgroundImage: 'none'
      }
    }
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: {
        borderRadius: 10,
        backgroundColor: '#FFFFFF'
      }
    }
  },
  MuiChip: {
    styleOverrides: {
      root: {
        fontWeight: 600,
        borderRadius: 8
      }
    }
  },
  MuiAppBar: {
    defaultProps: {
      elevation: 0
    }
  },
  MuiModal: {
    defaultProps: {
      disableScrollLock: true
    }
  },
  MuiPopover: {
    defaultProps: {
      disableScrollLock: true
    }
  },
  MuiMenu: {
    defaultProps: {
      disableScrollLock: true
    }
  },
  MuiDialog: {
    defaultProps: {
      disableScrollLock: true
    }
  },
  MuiDrawer: {
    defaultProps: {
      disableScrollLock: true
    }
  }
};

export default components;
