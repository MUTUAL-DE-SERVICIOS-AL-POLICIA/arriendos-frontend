/**
 * Componente de navegación lateral (SideNav).
 *
 * Muestra el menú lateral de navegación de la aplicación.
 * Los elementos del menú se filtran según los permisos del usuario.
 *
 * Características:
 * - Diseño responsivo (permanent drawer en desktop, temporary en móvil)
 * - Filtra elementos del menú según permisos RBAC
 * - Logo de la institución
 * - Efecto de expansión al pasar el mouse
 *
 * Elementos del menú (filtrados por permisos):
 * - Calendario: requires leases.view
 * - Clientes: requires customers.view
 * - Alquileres: requires leases.view
 * - Productos: requires products.view
 * - Reportes: requires documents.view
 *
 * Autor: Dilan Torrez
 * Fecha: 2026
 */

import { styled, Theme, CSSObject } from '@mui/material/styles';
import MuiDrawer from '@mui/material/Drawer';
import { useState } from 'react';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import { useLocation } from 'react-router-dom';
import { menu } from '@/utils/menu';
import { SideNavItem } from '@/components';
import logo from '@/assets/images/muserpol-logo.png';
import logoWithOutText from '@/assets/images/muserpol-logo-without-text.png';
import { useAuthStore } from '@/hooks';
import React from 'react';

const drawerWidth = 190;

const leaveedMixin = (theme: Theme): CSSObject => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
});

const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up('sm')]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});


const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'leave' })(
  ({ theme, open }) => ({
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: 'nowrap',

    boxSizing: 'border-box',
    ...(open && {
      ...leaveedMixin(theme),
      '& .MuiDrawer-paper': leaveedMixin(theme),
    }),
    ...(!open && {
      ...closedMixin(theme),
      '& .MuiDrawer-paper': closedMixin(theme),
    }),
  }),
);

interface navProps {
  open: boolean;
  onClose: (state: boolean) => void;
  onPress: (title: string) => void;
}


export const SideNav = (props: navProps) => {
  const {
    open,
    onClose,
    onPress
  } = props;

  const [leave, setLeave] = useState(false);
  const { pathname } = useLocation();
  const theme = useTheme();
  const lgUp = useMediaQuery(theme.breakpoints.up('md'));
  const { hasPermission } = useAuthStore();

  /**
   * Filtra el menú según los permisos del usuario.
   * Si un elemento no tiene permiso, no se muestra.
   */
  const filteredMenu = menu().filter((item) => {
    if (!item.permission) return true;
    return hasPermission(item.permission);
  });

  const content = (
    <Box sx={{ py: 3 }}>
      <img
        src={leave || open ? logo : logoWithOutText}
        alt="logo"
        style={{
          objectFit: 'cover',
          width: leave || open ? '180px' : '52.5px',
          padding: 5,
          filter: 'brightness(1.3)'
        }}
      />
      {
        filteredMenu.map((item, index) => (
          <React.Fragment key={index}>
            <SideNavItem
              key={item.title}
              active={item.path ? (pathname === item.path) : false}
              leave={leave || open}
              icon={item.icon}
              path={item.path}
              title={item.title}
              onPress={(title) => {
                setLeave(false);
                onPress(title);
              }}
            />
          </React.Fragment>
        ))
      }
    </Box>
  );
  if (lgUp) {
    return (
      <Drawer
        onMouseEnter={() => setLeave(true)}
        onMouseLeave={() => setLeave(false)}
        variant="permanent"
        PaperProps={{
          sx: {
            backgroundColor: '#1E635A',
            color: 'white',
            boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
            width: 200
          }
        }}
        open={leave}>
        {content}
      </Drawer>
    );
  }

  return (
    <Drawer
      anchor="left"
      onClose={onClose}
      open={open}
      PaperProps={{
        sx: {
          backgroundColor: '#1E635A',
          color: 'white',
          width: 190
        }
      }}
      sx={{ zIndex: (theme) => theme.zIndex.appBar + 100 }}
      variant="temporary"
    >
      {content}
    </Drawer>
  );
}
