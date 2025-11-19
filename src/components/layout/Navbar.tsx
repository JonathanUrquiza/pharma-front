'use client';

import { Navbar as BSNavbar, Container, Nav, Button, NavDropdown } from 'react-bootstrap';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const [mounted, setMounted] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { isAuthenticated, user, logout, isLoading } = useAuth();
  
  // Esperar a que el componente esté montado en el cliente
  useEffect(() => {
    setMounted(true);
    // Obtener el tema actual del localStorage
    const currentTheme = document.documentElement.getAttribute('data-theme');
    setIsDarkMode(currentTheme === 'dark');
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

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
          {isAuthenticated && !isLoading && (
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
          )}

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

            {!isLoading && (
              <>
                {isAuthenticated ? (
                  <>
                    <NavDropdown
                      title={
                        <span className="text-white">
                          👤 {user?.username || 'Usuario'}
                        </span>
                      }
                      id="user-dropdown"
                      align="end"
                    >
                      {user && (
                        <NavDropdown.ItemText className="text-muted small">
                          {user.email && <div>{user.email}</div>}
                          {(user.first_name || user.last_name) && (
                            <div>
                              {user.first_name} {user.last_name}
                            </div>
                          )}
                        </NavDropdown.ItemText>
                      )}
                      <NavDropdown.Divider />
                      <NavDropdown.Item onClick={handleLogout}>
                        🚪 Cerrar Sesión
                      </NavDropdown.Item>
                    </NavDropdown>
                  </>
                ) : (
                  <>
                    <Nav.Link as={Link} href="/login" className="text-white me-2">
                      🔐 Iniciar Sesión
                    </Nav.Link>
                    <Link href="/register" className="btn btn-light btn-sm">
                      ➕ Registrarse
                    </Link>
                  </>
                )}
              </>
            )}
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
}

