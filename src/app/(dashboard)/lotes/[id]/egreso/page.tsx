'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { egresoLote } from '@/libs/api/lotes';
import { MovimientoStock } from '@/interfaces/Lote';
import Link from 'next/link';
import { getErrorMessage } from '@/libs/utils/errorHandler';

export default function EgresoLotePage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<MovimientoStock>({
    cantidad: 0,
    motivo: 'Venta',
    documento_ref: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await egresoLote(id, {
        ...formData,
        cantidad: Number(formData.cantidad),
      });
      setSuccess(true);
      setTimeout(() => router.push(`/lotes/${id}`), 1500);
    } catch (err: unknown) {
      console.error('Error registrando egreso:', err);
      setError(getErrorMessage(err, 'Error al registrar el egreso'));
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Registrar Egreso de Stock</h1>
        <Link href={`/lotes/${id}`} className="btn btn-secondary">
          ← Volver
        </Link>
      </div>

      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}
      {success && <Alert variant="success">✅ Egreso registrado correctamente. Redirigiendo...</Alert>}

      <Card className="shadow-sm">
        <Card.Header>
          <strong>Lote ID: {id}</strong>
        </Card.Header>
        <Card.Body>
          <Alert variant="warning">
            ⚠️ <strong>Importante:</strong> No se puede dejar el stock en negativo ni hacer egresos de lotes vencidos.
          </Alert>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Cantidad a Egresar *</Form.Label>
              <Form.Control
                type="number"
                name="cantidad"
                value={formData.cantidad}
                onChange={handleChange}
                min="1"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Motivo *</Form.Label>
              <Form.Select name="motivo" value={formData.motivo} onChange={handleChange} required>
                <option value="Venta">Venta</option>
                <option value="Producto vencido">Producto vencido</option>
                <option value="Producto roto">Producto roto</option>
                <option value="Transferencia">Transferencia</option>
                <option value="Otro">Otro</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Documento de Referencia</Form.Label>
              <Form.Control
                type="text"
                name="documento_ref"
                value={formData.documento_ref}
                onChange={handleChange}
                placeholder="Ej: FACTURA-789"
              />
            </Form.Group>

            <div className="d-flex gap-2">
              <Button type="submit" variant="warning" disabled={loading}>
                {loading ? 'Registrando...' : '📤 Registrar Egreso'}
              </Button>
              <Link href={`/lotes/${id}`} className="btn btn-secondary">
                Cancelar
              </Link>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}

