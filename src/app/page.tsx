'use client';

import Link from 'next/link';
import { Container, Row, Col, Card } from 'react-bootstrap';
import Navbar from '@/components/layout/Navbar';

export default function LandingPage() {
  return (
    <div className="min-vh-100">
      <Navbar />
      {/* Hero Section */}
      <section className="bg-primary text-white py-5">
        <Container>
          <Row className="align-items-center min-vh-75 py-5">
            <Col lg={6} className="text-center text-lg-start mb-4 mb-lg-0">
              <h1 className="display-3 fw-bold mb-4">
                💊 PharmaMaster
              </h1>
              <p className="lead mb-4">
                Sistema inteligente de gestión farmacéutica con control de inventario, 
                trazabilidad completa y alertas de vencimiento.
              </p>
              <div className="d-flex gap-3 justify-content-center justify-content-lg-start">
                <Link href="/dashboard" className="btn btn-light btn-lg px-4">
                  Acceder al Sistema
                </Link>
                <a href="#caracteristicas" className="btn btn-outline-light btn-lg px-4">
                  Conocer Más
                </a>
              </div>
            </Col>
            <Col lg={6}>
              <div className="text-center">
                <div className="bg-white rounded-3 shadow-lg p-5">
                  <div style={{ fontSize: '6rem' }}>💊</div>
                  <h3 className="text-primary mt-3">Control Total</h3>
                  <p className="text-muted">
                    Gestión profesional de inventario farmacéutico
                  </p>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Características */}
      <section id="caracteristicas" className="py-5 bg-light">
        <Container>
          <div className="text-center mb-5">
            <h2 className="display-5 fw-bold mb-3">Características Principales</h2>
            <p className="lead text-muted">
              Todo lo que necesitas para gestionar tu farmacia de manera profesional
            </p>
          </div>

          <Row className="g-4">
            <Col xs={12} md={6} lg={4}>
              <Card className="h-100 shadow-sm border-0">
                <Card.Body className="text-center p-4">
                  <div style={{ fontSize: '3rem' }} className="mb-3">📦</div>
                  <h4 className="mb-3">Control de Inventario</h4>
                  <p className="text-muted">
                    Gestión completa de productos y lotes con control de stock en tiempo real.
                  </p>
                </Card.Body>
              </Card>
            </Col>

            <Col xs={12} md={6} lg={4}>
              <Card className="h-100 shadow-sm border-0">
                <Card.Body className="text-center p-4">
                  <div style={{ fontSize: '3rem' }} className="mb-3">⚠️</div>
                  <h4 className="mb-3">Alertas de Vencimiento</h4>
                  <p className="text-muted">
                    Notificaciones automáticas de productos próximos a vencer para evitar pérdidas.
                  </p>
                </Card.Body>
              </Card>
            </Col>

            <Col xs={12} md={6} lg={4}>
              <Card className="h-100 shadow-sm border-0">
                <Card.Body className="text-center p-4">
                  <div style={{ fontSize: '3rem' }} className="mb-3">📊</div>
                  <h4 className="mb-3">Trazabilidad Total</h4>
                  <p className="text-muted">
                    Historial completo de movimientos con auditoría de cada operación.
                  </p>
                </Card.Body>
              </Card>
            </Col>

            <Col xs={12} md={6} lg={4}>
              <Card className="h-100 shadow-sm border-0">
                <Card.Body className="text-center p-4">
                  <div style={{ fontSize: '3rem' }} className="mb-3">📱</div>
                  <h4 className="mb-3">Escáner de Códigos</h4>
                  <p className="text-muted">
                    Ingreso rápido mediante escaneo de códigos de barras EAN-13.
                  </p>
                </Card.Body>
              </Card>
            </Col>

            <Col xs={12} md={6} lg={4}>
              <Card className="h-100 shadow-sm border-0">
                <Card.Body className="text-center p-4">
                  <div style={{ fontSize: '3rem' }} className="mb-3">🔄</div>
                  <h4 className="mb-3">Sistema FEFO</h4>
                  <p className="text-muted">
                    First-Expire, First-Out: vende automáticamente lo que vence primero.
                  </p>
                </Card.Body>
              </Card>
            </Col>

            <Col xs={12} md={6} lg={4}>
              <Card className="h-100 shadow-sm border-0">
                <Card.Body className="text-center p-4">
                  <div style={{ fontSize: '3rem' }} className="mb-3">📈</div>
                  <h4 className="mb-3">Reportes Detallados</h4>
                  <p className="text-muted">
                    Informes completos de stock, vencimientos y movimientos de inventario.
                  </p>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Estadísticas */}
      <section className="py-5 bg-primary text-white">
        <Container>
          <Row className="text-center g-4">
            <Col xs={6} md={3}>
              <div style={{ fontSize: '3rem' }} className="mb-2">💊</div>
              <h3 className="display-5 fw-bold">100%</h3>
              <p>Control de Stock</p>
            </Col>
            <Col xs={6} md={3}>
              <div style={{ fontSize: '3rem' }} className="mb-2">✅</div>
              <h3 className="display-5 fw-bold">24/7</h3>
              <p>Disponibilidad</p>
            </Col>
            <Col xs={6} md={3}>
              <div style={{ fontSize: '3rem' }} className="mb-2">🔒</div>
              <h3 className="display-5 fw-bold">Seguro</h3>
              <p>Autenticación JWT</p>
            </Col>
            <Col xs={6} md={3}>
              <div style={{ fontSize: '3rem' }} className="mb-2">⚡</div>
              <h3 className="display-5 fw-bold">Rápido</h3>
              <p>Tiempo Real</p>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Módulos del Sistema */}
      <section className="py-5">
        <Container>
          <div className="text-center mb-5">
            <h2 className="display-5 fw-bold mb-3">Módulos del Sistema</h2>
            <p className="lead text-muted">
              Todas las herramientas que necesitas en un solo lugar
            </p>
          </div>

          <Row className="g-4">
            <Col xs={12} md={6}>
              <Card className="border-primary h-100">
                <Card.Body>
                  <h4 className="text-primary mb-3">🏥 Gestión de Productos</h4>
                  <ul className="list-unstyled">
                    <li className="mb-2">✓ Alta, baja y modificación de productos</li>
                    <li className="mb-2">✓ Búsqueda y filtros avanzados</li>
                    <li className="mb-2">✓ Control de laboratorios</li>
                    <li className="mb-2">✓ Estados activo/inactivo</li>
                  </ul>
                </Card.Body>
              </Card>
            </Col>

            <Col xs={12} md={6}>
              <Card className="border-success h-100">
                <Card.Body>
                  <h4 className="text-success mb-3">📦 Gestión de Lotes</h4>
                  <ul className="list-unstyled">
                    <li className="mb-2">✓ Control de vencimientos</li>
                    <li className="mb-2">✓ Ingresos y egresos de stock</li>
                    <li className="mb-2">✓ Ajustes de inventario</li>
                    <li className="mb-2">✓ Números de lote únicos</li>
                  </ul>
                </Card.Body>
              </Card>
            </Col>

            <Col xs={12} md={6}>
              <Card className="border-info h-100">
                <Card.Body>
                  <h4 className="text-info mb-3">📊 Movimientos y Auditoría</h4>
                  <ul className="list-unstyled">
                    <li className="mb-2">✓ Historial completo de operaciones</li>
                    <li className="mb-2">✓ Trazabilidad por usuario</li>
                    <li className="mb-2">✓ Registro de fechas y motivos</li>
                    <li className="mb-2">✓ Stock antes y después</li>
                  </ul>
                </Card.Body>
              </Card>
            </Col>

            <Col xs={12} md={6}>
              <Card className="border-warning h-100">
                <Card.Body>
                  <h4 className="text-warning mb-3">⚠️ Reportes y Alertas</h4>
                  <ul className="list-unstyled">
                    <li className="mb-2">✓ Productos próximos a vencer</li>
                    <li className="mb-2">✓ Stock bajo automático</li>
                    <li className="mb-2">✓ Filtros personalizables</li>
                    <li className="mb-2">✓ Alertas por criticidad</li>
                  </ul>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Call to Action */}
      <section className="py-5 bg-light">
        <Container>
          <div className="text-center">
            <h2 className="display-5 fw-bold mb-4">
              ¿Listo para optimizar tu farmacia?
            </h2>
            <p className="lead text-muted mb-4">
              Comienza a usar PharmaMaster hoy mismo
            </p>
            <Link href="/dashboard" className="btn btn-primary btn-lg px-5">
              Acceder al Sistema
            </Link>
          </div>
        </Container>
      </section>

      {/* Footer */}
      <footer className="bg-dark text-white py-4">
        <Container>
          <Row>
            <Col md={6} className="text-center text-md-start mb-3 mb-md-0">
              <h5>💊 PharmaMaster</h5>
              <p className="text-muted mb-0">
                Sistema de Gestión Farmacéutica
              </p>
            </Col>
            <Col md={6} className="text-center text-md-end">
              <p className="text-muted mb-0">
                &copy; {new Date().getFullYear()} PharmaMaster. 
                Todos los derechos reservados.
              </p>
            </Col>
          </Row>
        </Container>
      </footer>
    </div>
  );
}
