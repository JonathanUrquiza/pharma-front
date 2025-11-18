'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Card, Badge, ListGroup, Button, Row, Col, Modal, Form, Alert } from 'react-bootstrap';
import { obtenerProducto, egresoFefo } from '@/libs/api/productos';
import { Producto, EgresoFefoInput } from '@/interfaces/Producto';
import Loading from '@/components/ui/Loading';
import ErrorAlert from '@/components/ui/ErrorAlert';
import Link from 'next/link';
import { getErrorMessage } from '@/libs/utils/errorHandler';

export default function ProductoDetallePage() {
  const params = useParams();
  const id = Number(params.id);
  
  const [producto, setProducto] = useState<Producto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showEgresoModal, setShowEgresoModal] = useState(false);
  const [egresoLoading, setEgresoLoading] = useState(false);
  const [egresoError, setEgresoError] = useState<string | null>(null);
  const [egresoSuccess, setEgresoSuccess] = useState(false);
  const [egresoData, setEgresoData] = useState<EgresoFefoInput>({
    cantidad: 1,
    motivo: 'Venta',
  });

  useEffect(() => {
    loadProducto();
  }, [id]);

  const loadProducto = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await obtenerProducto(id);
      setProducto(data);
    } catch (err: unknown) {
      console.error('Error cargando producto:', err);
      setError(getErrorMessage(err, 'Error al cargar el producto'));
    } finally {
      setLoading(false);
    }
  };

  const handleEgresoFefo = async (e: React.FormEvent) => {
    e.preventDefault();
    setEgresoLoading(true);
    setEgresoError(null);
    setEgresoSuccess(false);

    try {
      await egresoFefo(id, egresoData);
      setEgresoSuccess(true);
      setTimeout(() => {
        setShowEgresoModal(false);
        setEgresoSuccess(false);
        setEgresoData({ cantidad: 1, motivo: 'Venta' });
        loadProducto(); // Recargar datos del producto
      }, 1500);
    } catch (err: unknown) {
      console.error('Error en egreso FEFO:', err);
      setEgresoError(getErrorMessage(err, 'Error al registrar el egreso'));
    } finally {
      setEgresoLoading(false);
    }
  };

  if (loading) return <Loading text="Cargando producto..." />;
  if (error) return <ErrorAlert error={error} />;
  if (!producto) return <ErrorAlert error="Producto no encontrado" />;

  const stockTotal = producto.lotes?.reduce((sum, lote) => sum + lote.stock, 0) || 0;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Detalle del Producto</h1>
        <div className="d-flex gap-2">
          <Link href={`/productos/${id}/editar`} className="btn btn-warning">
            Editar
          </Link>
          <Link href="/productos" className="btn btn-secondary">
            ← Volver
          </Link>
        </div>
      </div>

      <Row>
        <Col xs={12} md={6} className="mb-4">
          <Card className="shadow-sm">
            <Card.Header>
              <strong>Información del Producto</strong>
            </Card.Header>
            <Card.Body>
              <p><strong>ID:</strong> {producto.id}</p>
              <p><strong>GTIN:</strong> <code>{producto.gtin}</code></p>
              <p><strong>Nombre:</strong> {producto.nombre}</p>
              <p><strong>Laboratorio:</strong> {producto.laboratorio}</p>
              <p>
                <strong>Estado:</strong>{' '}
                <Badge bg={producto.estado === 'activo' ? 'success' : 'secondary'}>
                  {producto.estado}
                </Badge>
              </p>
              <p>
                <strong>Stock Total:</strong>{' '}
                <Badge bg="info" className="fs-5">{stockTotal} unidades</Badge>
              </p>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} md={6} className="mb-4">
          <Card className="shadow-sm">
            <Card.Header>
              <strong>Lotes Disponibles ({producto.lotes?.length || 0})</strong>
            </Card.Header>
            <Card.Body className="p-0">
              {producto.lotes && producto.lotes.length > 0 ? (
                <ListGroup variant="flush">
                  {producto.lotes.map((lote) => (
                    <ListGroup.Item key={lote.id}>
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <strong>Lote: {lote.numero_lote}</strong>
                          <br />
                          <small className="text-muted">
                            Vencimiento: {lote.fecha_venc}
                          </small>
                        </div>
                        <Badge bg="info">{lote.stock} unidades</Badge>
                      </div>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              ) : (
                <Card.Body>
                  <p className="text-center text-muted mb-0">
                    No hay lotes registrados para este producto
                  </p>
                  <div className="text-center mt-3">
                    <Link href={`/lotes/nuevo?producto=${id}`} className="btn btn-primary btn-sm">
                      + Crear Primer Lote
                    </Link>
                  </div>
                </Card.Body>
              )}
            </Card.Body>
          </Card>

          {stockTotal > 0 && (
            <Card className="shadow-sm mt-4">
              <Card.Header>
                <strong>Acciones Rápidas</strong>
              </Card.Header>
              <Card.Body>
                <Button 
                  variant="warning" 
                  className="w-100"
                  onClick={() => setShowEgresoModal(true)}
                >
                  📤 Egreso FEFO Automático
                </Button>
                <small className="text-muted d-block mt-2">
                  El sistema seleccionará automáticamente el lote que vence primero
                </small>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>

      {/* Modal de Egreso FEFO */}
      <Modal show={showEgresoModal} onHide={() => setShowEgresoModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Egreso FEFO Automático</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEgresoFefo}>
          <Modal.Body>
            {egresoError && (
              <Alert variant="danger" dismissible onClose={() => setEgresoError(null)}>
                {egresoError}
              </Alert>
            )}
            {egresoSuccess && (
              <Alert variant="success">
                ✅ Egreso registrado correctamente. El sistema seleccionó el lote que vence primero.
              </Alert>
            )}
            
            <Alert variant="info">
              <strong>ℹ️ Información:</strong> El sistema seleccionará automáticamente el lote con fecha de vencimiento más próxima (FEFO - First Expired, First Out).
            </Alert>

            <Form.Group className="mb-3">
              <Form.Label>Cantidad a Egresar *</Form.Label>
              <Form.Control
                type="number"
                min="1"
                max={stockTotal}
                value={egresoData.cantidad}
                onChange={(e) => setEgresoData({ ...egresoData, cantidad: Number(e.target.value) })}
                required
              />
              <Form.Text className="text-muted">
                Stock disponible: {stockTotal} unidades
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Motivo *</Form.Label>
              <Form.Select
                value={egresoData.motivo}
                onChange={(e) => setEgresoData({ ...egresoData, motivo: e.target.value })}
                required
              >
                <option value="Venta">Venta</option>
                <option value="Transferencia">Transferencia</option>
                <option value="Devolución">Devolución</option>
                <option value="Otro">Otro</option>
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEgresoModal(false)}>
              Cancelar
            </Button>
            <Button variant="warning" type="submit" disabled={egresoLoading || egresoSuccess}>
              {egresoLoading ? 'Registrando...' : 'Registrar Egreso'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}

