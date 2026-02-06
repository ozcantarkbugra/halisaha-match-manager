import React from 'react';
import { Outlet } from 'react-router-dom';
import { Box } from '@mantine/core';
import Header from './Header';

const Layout = () => {
  return (
    <Box style={{ minHeight: '100vh' }}>
      <Header />
      <Outlet />
    </Box>
  );
};

export default Layout;
