'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { obtenerProducto, actualizarProducto } from '@/libs/api/productos';
import { Producto, ProductoInput } from '@/interfaces/Producto';
import Loading from '@/components/ui/Loading';
import ErrorAlert from '@/components/ui/ErrorAlert';
import Link from 'next/link';
import { getErrorMessage } from '@/libs/utils/errorHandler';

export default function EditarProductoPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  
  const [producto, setProducto] = useState<Producto | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<ProductoInput>({
    gtin: '',
    nombre: '',
    laboratorio: '',
    estado: 'activo',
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
      setFormData({
        gtin: data.gtin,
        nombre: data.nombre,
        laboratorio: data.laboratorio,
        estado: data.estado,
      });
    } catch (err: unknown) {
      console.error('Error cargando producto:', err);
      setError(getErrorMessage(err, 'Error al cargar el producto'));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      await actualizarProducto(id, formData);
      router.push(`/productos/${id}`);
    } catch (err: unknown) {
      console.error('Error actualizando producto:', err);
      setError(getErrorMessage(err, 'Error al actualizar el producto'));
      setSaving(false);
    }
  };

  if (loading) return <Loading text="Cargando producto..." />;
  if (error && !producto) return <ErrorAlert error={error} />;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Editar Producto</h1>
        <Link href={`/productos/${id}`} className="btn btn-secondary">
          ← Volver
        </Link>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Card className="shadow-sm">
        <Card.Header>
          <strong>Producto ID: {id}</strong>
        </Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>GTIN (Código de Barras) *</Form.Label>
              <Form.Control
                type="text"
                name="gtin"
                value={formData.gtin}
                onChange={handleChange}
                placeholder="7798140250159"
                required
                maxLength={13}
                pattern="[0-9]{13}"
              />
              <Form.Text className="text-muted">
                Código EAN-13 (13 dígitos)
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Nombre del Producto *</Form.Label>
              <Form.Control
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Ej: Aspirina 500mg x 20"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Laboratorio *</Form.Label>
              <Form.Control
                type="text"
                name="laboratorio"
                value={formData.laboratorio}
                onChange={handleChange}
                placeholder="Ej: Bayer"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Estado *</Form.Label>
              <Form.Select
                name="estado"
                value={formData.estado}
                onChange={handleChange}
                required
              >
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </Form.Select>
            </Form.Group>

            <div className="d-flex gap-2">
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar Cambios'}
              </Button>
              <Link href={`/productos/${id}`} className="btn btn-secondary">
                Cancelar
              </Link>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}

