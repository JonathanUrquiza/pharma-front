'use client';

import Navbar from '@/components/layout/Navbar';
import { Container } from 'react-bootstrap';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Sin protección de rutas - acceso público
  return (
    <div className="min-vh-100 bg-light">
      <Navbar />
      <Container fluid className="py-4">
        {children}
      </Container>
    </div>
  );
}

