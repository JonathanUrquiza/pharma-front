'use client';

import { Navbar as BSNavbar, Container, Nav, Button } from 'react-bootstrap';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const [mounted, setMounted] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Esperar a que el componente esté montado en el cliente
  useEffect(() => {
    setMounted(true);
    // Obtener el tema actual del localStorage
    const currentTheme = document.documentElement.getAttribute('data-theme');
    setIsDarkMode(currentTheme === 'dark');
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    
    if (newTheme) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('theme', 'light');
    }
  };

  return (
    <BSNavbar bg="primary" variant="dark" expand="lg" className="shadow-sm">
      <Container fluid>
        <BSNavbar.Brand as={Link} href="/">
          <strong>💊 PharmaMaster</strong>
        </BSNavbar.Brand>
        
        <BSNavbar.Toggle aria-controls="navbar-nav" />
        
        <BSNavbar.Collapse id="navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} href="/dashboard">
              Dashboard
            </Nav.Link>
            <Nav.Link as={Link} href="/productos">
              Productos
            </Nav.Link>
            <Nav.Link as={Link} href="/lotes">
              Lotes
            </Nav.Link>
            <Nav.Link as={Link} href="/movimientos">
              Movimientos
            </Nav.Link>
            <Nav.Link as={Link} href="/reportes">
              Reportes
            </Nav.Link>
            <Nav.Link as={Link} href="/escanear">
              Escáner
            </Nav.Link>
          </Nav>

          <Nav className="align-items-center">
            {mounted && (
              <Button
                variant="outline-light"
                size="sm"
                onClick={toggleTheme}
                className="me-2"
                title={isDarkMode ? 'Activar modo claro' : 'Activar modo oscuro'}
              >
                {isDarkMode ? '☀️ Claro' : '🌙 Oscuro'}
              </Button>
            )}
            <Nav.Link as={Link} href="/" className="text-white">
              🏠 Inicio
            </Nav.Link>
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
}

