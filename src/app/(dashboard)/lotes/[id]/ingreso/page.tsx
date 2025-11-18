'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { ingresoLote } from '@/libs/api/lotes';
import { MovimientoStock } from '@/interfaces/Lote';
import Link from 'next/link';
import { getErrorMessage } from '@/libs/utils/errorHandler';

export default function IngresoLotePage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<MovimientoStock>({
    cantidad: 0,
    motivo: 'Compra a proveedor',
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
      await ingresoLote(id, {
        ...formData,
        cantidad: Number(formData.cantidad),
      });
      setSuccess(true);
      setTimeout(() => router.push(`/lotes/${id}`), 1500);
    } catch (err: unknown) {
      console.error('Error registrando ingreso:', err);
      setError(getErrorMessage(err, 'Error al registrar el ingreso'));
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Registrar Ingreso de Stock</h1>
        <Link href={`/lotes/${id}`} className="btn btn-secondary">
          ← Volver
        </Link>
      </div>

      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}
      {success && <Alert variant="success">✅ Ingreso registrado correctamente. Redirigiendo...</Alert>}

      <Card className="shadow-sm">
        <Card.Header>
          <strong>Lote ID: {id}</strong>
        </Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Cantidad a Ingresar *</Form.Label>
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
                <option value="Compra a proveedor">Compra a proveedor</option>
                <option value="Devolución">Devolución</option>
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
                placeholder="Ej: REMITO-123"
              />
              <Form.Text className="text-muted">
                Número de remito, factura u otro documento
              </Form.Text>
            </Form.Group>

            <div className="d-flex gap-2">
              <Button type="submit" variant="success" disabled={loading}>
                {loading ? 'Registrando...' : '✅ Registrar Ingreso'}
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

