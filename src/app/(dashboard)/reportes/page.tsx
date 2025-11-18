'use client';

import { useEffect, useState } from 'react';
import { Card, Table, Badge, Alert, Form, Row, Col, Button } from 'react-bootstrap';
import { obtenerLotesPorVencer } from '@/libs/api/reportes';
import { LotePorVencer } from '@/interfaces/Reporte';
import Loading from '@/components/ui/Loading';
import ErrorAlert from '@/components/ui/ErrorAlert';
import EmptyState from '@/components/ui/EmptyState';
import Link from 'next/link';
import { getErrorMessage } from '@/libs/utils/errorHandler';

export default function ReportesPage() {
  const [items, setItems] = useState<LotePorVencer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dias, setDias] = useState(60);
  const [diasTemp, setDiasTemp] = useState(60);

  useEffect(() => {
    loadReporte();
  }, [dias]);

  const loadReporte = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await obtenerLotesPorVencer({ dias });
      setItems(data); // obtenerLotesPorVencer devuelve directamente el array
    } catch (err: unknown) {
      console.error('Error cargando reporte:', err);
      setError(getErrorMessage(err, 'Error al cargar el reporte'));
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilter = () => {
    setDias(diasTemp);
  };

  const getAlertaBadge = (diasRestantes: number) => {
    if (diasRestantes < 0) {
      return <Badge bg="danger">Vencido</Badge>;
    } else if (diasRestantes <= 7) {
      return <Badge bg="danger">{diasRestantes} días</Badge>;
    } else if (diasRestantes <= 30) {
      return <Badge bg="warning">{diasRestantes} días</Badge>;
    } else {
      return <Badge bg="info">{diasRestantes} días</Badge>;
    }
  };

  if (loading) return <Loading text="Cargando reporte..." />;

  const itemsCriticos = items.filter(i => (i.dias_restantes ?? Infinity) <= 7);
  const itemsAlerta = items.filter(i => {
    const dias = i.dias_restantes ?? Infinity;
    return dias > 7 && dias <= 30;
  });
  const itemsAdvertencia = items.filter(i => (i.dias_restantes ?? Infinity) > 30);

  return (
    <div>
      <h1 className="mb-4">⚠️ Reporte: Productos por Vencer</h1>

      {error && <ErrorAlert error={error} onClose={() => setError(null)} />}

      {/* Filtro de días */}
      <Card className="shadow-sm mb-4">
        <Card.Body>
          <Form onSubmit={(e) => { e.preventDefault(); handleApplyFilter(); }}>
            <Row className="align-items-end">
              <Col xs={12} md={6}>
                <Form.Label>Días de anticipación</Form.Label>
                <Form.Control
                  type="number"
                  value={diasTemp}
                  onChange={(e) => setDiasTemp(Number(e.target.value))}
                  min="1"
                  max="365"
                />
                <Form.Text className="text-muted">
                  Productos que vencen en los próximos N días
                </Form.Text>
              </Col>
              <Col xs={12} md={6}>
                <Button type="submit" variant="primary" className="w-100">
                  Aplicar Filtro
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {/* Estadísticas */}
      {items.length > 0 && (
        <Row className="mb-4">
          <Col xs={12} md={4} className="mb-3">
            <Card className="shadow-sm border-danger">
              <Card.Body>
                <h6 className="text-danger">🚨 Crítico (≤7 días)</h6>
                <h2 className="mb-0">{itemsCriticos.length}</h2>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={12} md={4} className="mb-3">
            <Card className="shadow-sm border-warning">
              <Card.Body>
                <h6 className="text-warning">⚠️ Alerta (8-30 días)</h6>
                <h2 className="mb-0">{itemsAlerta.length}</h2>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={12} md={4} className="mb-3">
            <Card className="shadow-sm border-info">
              <Card.Body>
                <h6 className="text-info">ℹ️ Advertencia ({'>'}30 días)</h6>
                <h2 className="mb-0">{itemsAdvertencia.length}</h2>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Alertas críticas */}
      {itemsCriticos.length > 0 && (
        <Alert variant="danger" className="mb-4">
          <Alert.Heading>🚨 Atención Urgente</Alert.Heading>
          <p>
            Hay <strong>{itemsCriticos.length}</strong> productos que vencen en los próximos 7 días.
            Es necesario tomar acción inmediata.
          </p>
        </Alert>
      )}

      {/* Tabla de productos */}
      {items.length === 0 ? (
        <EmptyState message={`✅ No hay productos que venzan en los próximos ${dias} días`} icon="✅" />
      ) : (
        <Card className="shadow-sm">
          <Card.Body className="p-0">
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th>GTIN</th>
                    <th>Producto</th>
                    <th>Lote</th>
                    <th>Fecha de Vencimiento</th>
                    <th>Días Restantes</th>
                    <th>Stock</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const diasRestantes = item.dias_restantes ?? Infinity;
                    const productoNombre = item.producto_nombre || item.producto_detalle?.nombre || `Producto ${item.producto}`;
                    const gtin = item.producto_detalle?.gtin || 'N/A';
                    return (
                      <tr key={item.id} className={diasRestantes <= 7 ? 'table-danger' : diasRestantes <= 30 ? 'table-warning' : ''}>
                        <td>
                          <code>{gtin}</code>
                        </td>
                        <td>
                          <Link href={`/productos/${item.producto}`} className="text-decoration-none">
                            <strong>{productoNombre}</strong>
                          </Link>
                        </td>
                        <td>
                          <Badge bg="secondary">{item.numero_lote}</Badge>
                        </td>
                        <td>{item.fecha_venc}</td>
                        <td>{getAlertaBadge(diasRestantes)}</td>
                        <td>
                          <Badge bg="info">{item.stock} unidades</Badge>
                        </td>
                        <td>
                          <Link href={`/lotes/${item.id}`} className="btn btn-sm btn-info">
                            Ver Lote
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      )}

      {items.length > 0 && (
        <div className="mt-3 text-muted">
          <small>Total: {items.length} productos próximos a vencer</small>
        </div>
      )}
    </div>
  );
}

