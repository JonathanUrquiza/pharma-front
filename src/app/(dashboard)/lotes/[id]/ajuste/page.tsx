'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, Form, Button, Alert, Badge } from 'react-bootstrap';
import { obtenerLote, ajusteLote } from '@/libs/api/lotes';
import { Lote } from '@/interfaces/Lote';
import { MovimientoLoteInput } from '@/interfaces/Lote';
import Loading from '@/components/ui/Loading';
import ErrorAlert from '@/components/ui/ErrorAlert';
import Link from 'next/link';
import { getErrorMessage } from '@/libs/utils/errorHandler';

export default function AjusteLotePage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  
  const [lote, setLote] = useState<Lote | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<MovimientoLoteInput>({
    cantidad: 0,
    motivo: 'Ajuste de inventario físico',
    nuevo_stock: 0,
  });

  useEffect(() => {
    loadLote();
  }, [id]);

  const loadLote = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await obtenerLote(id);
      setLote(data);
      setFormData(prev => ({
        ...prev,
        nuevo_stock: data.stock,
      }));
    } catch (err: unknown) {
      console.error('Error cargando lote:', err);
      setError(getErrorMessage(err, 'Error al cargar el lote'));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.name === 'nuevo_stock' || e.target.name === 'cantidad'
      ? Number(e.target.value)
      : e.target.value;
    
    setFormData({
      ...formData,
      [e.target.name]: value,
    });

    // Calcular diferencia automáticamente
    if (e.target.name === 'nuevo_stock' && lote) {
      const diferencia = Number(e.target.value) - lote.stock;
      setFormData(prev => ({
        ...prev,
        nuevo_stock: Number(e.target.value),
        cantidad: Math.abs(diferencia),
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    if (!lote) return;

    try {
      await ajusteLote(id, {
        ...formData,
        nuevo_stock: formData.nuevo_stock ?? 0,
        cantidad: Math.abs((formData.nuevo_stock ?? 0) - lote.stock),
      });
      setSuccess(true);
      setTimeout(() => router.push(`/lotes/${id}`), 1500);
    } catch (err: unknown) {
      console.error('Error registrando ajuste:', err);
      setError(getErrorMessage(err, 'Error al registrar el ajuste'));
      setSaving(false);
    }
  };

  if (loading) return <Loading text="Cargando lote..." />;
  if (error && !lote) return <ErrorAlert error={error} />;

  const diferencia = lote ? (formData.nuevo_stock ?? 0) - lote.stock : 0;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Ajuste de Inventario</h1>
        <Link href={`/lotes/${id}`} className="btn btn-secondary">
          ← Volver
        </Link>
      </div>

      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}
      {success && <Alert variant="success">✅ Ajuste registrado correctamente. Redirigiendo...</Alert>}

      <Card className="shadow-sm mb-4">
        <Card.Header>
          <strong>Lote ID: {id}</strong>
        </Card.Header>
        <Card.Body>
          {lote && (
            <div className="mb-3">
              <p><strong>Número de Lote:</strong> {lote.numero_lote}</p>
              <p><strong>Stock Actual:</strong> <Badge bg="info">{lote.stock} unidades</Badge></p>
            </div>
          )}
        </Card.Body>
      </Card>

      <Card className="shadow-sm">
        <Card.Header>
          <strong>Registrar Ajuste</strong>
        </Card.Header>
        <Card.Body>
          <Alert variant="info">
            <strong>ℹ️ Información:</strong> El ajuste se usa para corregir diferencias entre el stock real y el registrado en el sistema.
          </Alert>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Nuevo Stock *</Form.Label>
              <Form.Control
                type="number"
                name="nuevo_stock"
                value={formData.nuevo_stock}
                onChange={handleChange}
                min="0"
                required
              />
              <Form.Text className="text-muted">
                Stock real contado físicamente
              </Form.Text>
            </Form.Group>

            {lote && (
              <Alert variant={diferencia >= 0 ? 'success' : 'warning'} className="mb-3">
                <strong>Diferencia:</strong> {diferencia >= 0 ? '+' : ''}{diferencia} unidades
                {diferencia > 0 && ' (aumento)'}
                {diferencia < 0 && ' (disminución)'}
                {diferencia === 0 && ' (sin cambios)'}
              </Alert>
            )}

            <Form.Group className="mb-3">
              <Form.Label>Motivo *</Form.Label>
              <Form.Select name="motivo" value={formData.motivo} onChange={handleChange} required>
                <option value="Ajuste de inventario físico">Ajuste de inventario físico</option>
                <option value="Diferencia encontrada en conteo">Diferencia encontrada en conteo</option>
                <option value="Corrección de error">Corrección de error</option>
                <option value="Producto roto/perdido">Producto roto/perdido</option>
                <option value="Otro">Otro</option>
              </Form.Select>
            </Form.Group>

            <div className="d-flex gap-2">
              <Button type="submit" variant="info" disabled={saving || diferencia === 0}>
                {saving ? 'Registrando...' : '🔧 Registrar Ajuste'}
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

