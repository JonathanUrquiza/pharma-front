'use client';

import { useEffect, useState } from 'react';
import { Card, Row, Col, Alert, Badge, ListGroup } from 'react-bootstrap';
import { listarProductos } from '@/libs/api/productos';
import { listarLotes } from '@/libs/api/lotes';
import { obtenerLotesPorVencer } from '@/libs/api/reportes';
import { Producto } from '@/interfaces/Producto';
import { Lote } from '@/interfaces/Lote';
import { LotePorVencer } from '@/interfaces/Reporte';
import Loading from '@/components/ui/Loading';
import ErrorAlert from '@/components/ui/ErrorAlert';
import Link from 'next/link';
import { getErrorMessage } from '@/libs/utils/errorHandler';

export default function DashboardPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [lotes, setLotes] = useState<Lote[]>([]);
  const [porVencer, setPorVencer] = useState<LotePorVencer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [productosData, lotesData, reporteData] = await Promise.all([
        listarProductos(),
        listarLotes(),
        obtenerLotesPorVencer({ dias: 30 }),
      ]);

      setProductos(productosData);
      setLotes(lotesData);
      setPorVencer(reporteData);
    } catch (err: unknown) {
      console.error('Error cargando dashboard:', err);
      setError(getErrorMessage(err, 'Error al cargar los datos del dashboard'));
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading text="Cargando dashboard..." />;

  // Calcular estadísticas
  const totalProductos = productos.length;
  const totalLotes = lotes.length;
  const stockTotal = lotes.reduce((sum, lote) => sum + lote.stock, 0);
  const productosActivos = productos.filter(p => p.estado === 'activo').length;
  const alertasPorVencer = porVencer.length;

  return (
    <div>
      <h1 className="mb-4">Dashboard</h1>

      {error && <ErrorAlert error={error} onClose={() => setError(null)} />}

      {/* Tarjetas de estadísticas */}
      <Row className="mb-4">
        <Col xs={12} sm={6} lg={3} className="mb-3">
          <Card className="shadow-sm h-100">
            <Card.Body>
              <h6 className="text-muted mb-2">Total Productos</h6>
              <h2 className="mb-0">{totalProductos}</h2>
              <small className="text-success">{productosActivos} activos</small>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3} className="mb-3">
          <Card className="shadow-sm h-100">
            <Card.Body>
              <h6 className="text-muted mb-2">Total Lotes</h6>
              <h2 className="mb-0">{totalLotes}</h2>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3} className="mb-3">
          <Card className="shadow-sm h-100">
            <Card.Body>
              <h6 className="text-muted mb-2">Stock Total</h6>
              <h2 className="mb-0">{stockTotal.toLocaleString()}</h2>
              <small className="text-muted">unidades</small>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} sm={6} lg={3} className="mb-3">
          <Card className={`shadow-sm h-100 ${alertasPorVencer > 0 ? 'border-warning' : ''}`}>
            <Card.Body>
              <h6 className="text-muted mb-2">⚠️ Por Vencer (30 días)</h6>
              <h2 className="mb-0 text-warning">{alertasPorVencer}</h2>
              <small className="text-muted">productos</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Alertas de productos por vencer */}
      {alertasPorVencer > 0 && (
        <Alert variant="warning" className="mb-4">
          <Alert.Heading>⚠️ Productos próximos a vencer</Alert.Heading>
          <p>Hay {alertasPorVencer} productos que vencen en los próximos 30 días.</p>
          <Link href="/reportes" className="btn btn-warning btn-sm">
            Ver Reporte Completo
          </Link>
        </Alert>
      )}

      <Row>
        {/* Lista de productos por vencer */}
        <Col xs={12} lg={6} className="mb-4">
          <Card className="shadow-sm">
            <Card.Header className="bg-warning text-dark">
              <strong>⚠️ Próximos a Vencer (Top 5)</strong>
            </Card.Header>
            <Card.Body className="p-0">
              {porVencer.length > 0 ? (
                <ListGroup variant="flush">
                  {porVencer.slice(0, 5).map((item, index) => (
                    <ListGroup.Item key={`por-vencer-${item.id || index}-${item.numero_lote}`} className="d-flex justify-content-between align-items-center">
                      <div>
                        <strong>{item.producto_detalle?.nombre || item.producto_nombre || `Producto #${item.producto}`}</strong>
                        <br />
                        <small className="text-muted">
                          Lote: {item.numero_lote} | Vence: {new Date(item.fecha_venc).toLocaleDateString()}
                        </small>
                      </div>
                      <Badge bg={(item.dias_para_vencer || 0) <= 7 ? 'danger' : 'warning'}>
                        {item.dias_para_vencer || 0} días
                      </Badge>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              ) : (
                <Card.Body>
                  <p className="text-center text-muted mb-0">
                    ✅ No hay productos próximos a vencer
                  </p>
                </Card.Body>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Lotes con stock bajo */}
        <Col xs={12} lg={6} className="mb-4">
          <Card className="shadow-sm">
            <Card.Header className="bg-info text-white">
              <strong>📦 Stock Bajo (menos de 10 unidades)</strong>
            </Card.Header>
            <Card.Body className="p-0">
              {lotes.filter(l => l.stock < 10 && l.stock > 0).length > 0 ? (
                <ListGroup variant="flush">
                  {lotes
                    .filter(l => l.stock < 10 && l.stock > 0)
                    .slice(0, 5)
                    .map((lote, index) => (
                      <ListGroup.Item key={`stock-bajo-${lote.id || index}-${lote.numero_lote}`} className="d-flex justify-content-between align-items-center">
                        <div>
                          <strong>Lote {lote.numero_lote}</strong>
                          <br />
                          <small className="text-muted">
                            {lote.producto_detalle?.nombre || `Producto #${lote.producto}`}
                          </small>
                        </div>
                        <Badge bg="info">{lote.stock} unidades</Badge>
                      </ListGroup.Item>
                    ))}
                </ListGroup>
              ) : (
                <Card.Body>
                  <p className="text-center text-muted mb-0">
                    ✅ Todos los lotes tienen stock suficiente
                  </p>
                </Card.Body>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Accesos rápidos */}
      <Row>
        <Col>
          <Card className="shadow-sm">
            <Card.Header>
              <strong>🚀 Accesos Rápidos</strong>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col xs={6} md={3} className="mb-2">
                  <Link href="/productos/nuevo" className="btn btn-primary w-100">
                    ➕ Nuevo Producto
                  </Link>
                </Col>
                <Col xs={6} md={3} className="mb-2">
                  <Link href="/productos" className="btn btn-outline-primary w-100">
                    Ver Productos
                  </Link>
                </Col>
                <Col xs={6} md={3} className="mb-2">
                  <Link href="/lotes/nuevo" className="btn btn-success w-100">
                    ➕ Nuevo Lote
                  </Link>
                </Col>
                <Col xs={6} md={3} className="mb-2">
                  <Link href="/lotes" className="btn btn-outline-success w-100">
                    Ver Lotes
                  </Link>
                </Col>
                <Col xs={6} md={3} className="mb-2">
                  <Link href="/escanear" className="btn btn-info w-100">
                    Escanear
                  </Link>
                </Col>
                <Col xs={6} md={3} className="mb-2">
                  <Link href="/reportes" className="btn btn-warning w-100">
                    Reportes
                  </Link>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

