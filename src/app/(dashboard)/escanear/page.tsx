'use client';

import { useState } from 'react';
import { Card, Form, Button, Alert, Row, Col, Badge } from 'react-bootstrap';
import { ingresoScan, scanProducto } from '@/libs/api/scanner';
import { IngresoScan, ScanResponse } from '@/interfaces/Scanner';
import { getErrorMessage, isAxiosError } from '@/libs/utils/errorHandler';

export default function EscanearPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [modo, setModo] = useState<'buscar' | 'ingresar'>('ingresar');
  
  const [formData, setFormData] = useState<IngresoScan>({
    gtin: '',
    lote: '',
    fecha_venc: '',
    cantidad: 1,
    motivo: 'Ingreso por compra',
    documento_ref: '',
  });

  const [resultado, setResultado] = useState<ScanResponse | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleBuscar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    setResultado(null);

    try {
      const data = await scanProducto(formData.gtin);
      setResultado(data);
      setSuccess(`✅ Producto encontrado: ${data.nombre}`);
    } catch (err: unknown) {
      console.error('Error buscando producto:', err);
      if (isAxiosError(err) && err.response?.status === 404) {
        setError('❌ Producto no encontrado con ese GTIN');
      } else {
        setError(getErrorMessage(err, 'Error al buscar el producto'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleIngresar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    setResultado(null);

    try {
      const data = await ingresoScan({
        ...formData,
        cantidad: Number(formData.cantidad),
      });
      
      setResultado(data.producto);
      setSuccess(`✅ Stock actualizado correctamente. Nuevo stock: ${data.lote.stock} unidades`);
      
      // Limpiar formulario
      setFormData({
        gtin: '',
        lote: '',
        fecha_venc: '',
        cantidad: 1,
        motivo: 'Ingreso por compra',
        documento_ref: '',
      });
    } catch (err: unknown) {
      console.error('Error registrando ingreso:', err);
      setError(getErrorMessage(err, 'Error al registrar el ingreso'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="mb-4">📱 Escáner de Códigos de Barras</h1>

      <Card className="shadow-sm mb-4">
        <Card.Body>
          <div className="d-flex gap-2 mb-3">
            <Button
              variant={modo === 'ingresar' ? 'primary' : 'outline-primary'}
              onClick={() => setModo('ingresar')}
            >
              📦 Ingresar Stock
            </Button>
            <Button
              variant={modo === 'buscar' ? 'primary' : 'outline-primary'}
              onClick={() => setModo('buscar')}
            >
              🔍 Buscar Producto
            </Button>
          </div>

          <Alert variant="info">
            <strong>Modo {modo === 'ingresar' ? 'Ingreso' : 'Búsqueda'}</strong>
            <br />
            {modo === 'ingresar' 
              ? 'Escanea un código de barras para ingresar stock automáticamente. Si el producto no existe, se creará.'
              : 'Escanea un código de barras para buscar información del producto.'
            }
          </Alert>
        </Card.Body>
      </Card>

      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}
      {success && <Alert variant="success" dismissible onClose={() => setSuccess(null)}>{success}</Alert>}

      {/* Formulario de Ingreso */}
      {modo === 'ingresar' && (
        <Card className="shadow-sm mb-4">
          <Card.Header>
            <strong>📦 Ingreso Rápido por Escaneo</strong>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={handleIngresar}>
              <Form.Group className="mb-3">
                <Form.Label>GTIN (Código de Barras) *</Form.Label>
                <Form.Control
                  type="text"
                  name="gtin"
                  value={formData.gtin}
                  onChange={handleChange}
                  placeholder="Escanea o ingresa el código..."
                  required
                  autoFocus
                  maxLength={13}
                />
                <Form.Text className="text-muted">
                  Código EAN-13 (13 dígitos)
                </Form.Text>
              </Form.Group>

              <Row>
                <Col xs={12} md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Número de Lote *</Form.Label>
                    <Form.Control
                      type="text"
                      name="lote"
                      value={formData.lote}
                      onChange={handleChange}
                      placeholder="Ej: A12345"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col xs={12} md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Fecha de Vencimiento *</Form.Label>
                    <Form.Control
                      type="date"
                      name="fecha_venc"
                      value={formData.fecha_venc}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col xs={12} md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Cantidad *</Form.Label>
                    <Form.Control
                      type="number"
                      name="cantidad"
                      value={formData.cantidad}
                      onChange={handleChange}
                      min="1"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col xs={12} md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Motivo</Form.Label>
                    <Form.Select name="motivo" value={formData.motivo} onChange={handleChange}>
                      <option value="Ingreso por compra">Ingreso por compra</option>
                      <option value="Devolución">Devolución</option>
                      <option value="Transferencia">Transferencia</option>
                      <option value="Otro">Otro</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Documento de Referencia</Form.Label>
                <Form.Control
                  type="text"
                  name="documento_ref"
                  value={formData.documento_ref}
                  onChange={handleChange}
                  placeholder="Ej: REMITO-123"
                />
              </Form.Group>

              <Button type="submit" variant="primary" size="lg" className="w-100" disabled={loading}>
                {loading ? 'Procesando...' : '✅ Registrar Ingreso'}
              </Button>
            </Form>
          </Card.Body>
        </Card>
      )}

      {/* Formulario de Búsqueda */}
      {modo === 'buscar' && (
        <Card className="shadow-sm mb-4">
          <Card.Header>
            <strong>🔍 Buscar Producto</strong>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={handleBuscar}>
              <Form.Group className="mb-3">
                <Form.Label>GTIN (Código de Barras) *</Form.Label>
                <Form.Control
                  type="text"
                  name="gtin"
                  value={formData.gtin}
                  onChange={handleChange}
                  placeholder="Escanea o ingresa el código..."
                  required
                  autoFocus
                  maxLength={13}
                />
              </Form.Group>

              <Button type="submit" variant="primary" size="lg" className="w-100" disabled={loading}>
                {loading ? 'Buscando...' : '🔍 Buscar Producto'}
              </Button>
            </Form>
          </Card.Body>
        </Card>
      )}

      {/* Resultado */}
      {resultado && (
        <Card className="shadow-sm border-success">
          <Card.Header className="bg-success text-white">
            <strong>✅ Resultado</strong>
          </Card.Header>
          <Card.Body>
            <h4>{resultado.nombre}</h4>
            <p className="mb-2">
              <strong>GTIN:</strong> <code>{resultado.gtin}</code>
            </p>
            <p className="mb-2">
              <strong>Laboratorio:</strong> {resultado.laboratorio}
            </p>
            <p className="mb-2">
              <strong>Estado:</strong>{' '}
              <Badge bg={resultado.estado === 'activo' ? 'success' : 'secondary'}>
                {resultado.estado}
              </Badge>
            </p>
            {resultado.lotes && resultado.lotes.length > 0 && (
              <div className="mt-3">
                <strong>Lotes disponibles:</strong>
                <ul className="mt-2">
                  {resultado.lotes.map((lote) => (
                    <li key={lote.id}>
                      Lote {lote.numero_lote} - Stock: {lote.stock} - Vence: {lote.fecha_venc}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card.Body>
        </Card>
      )}
    </div>
  );
}

