'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { crearProducto } from '@/libs/api/productos';
import { ProductoInput } from '@/interfaces/Producto';
import Link from 'next/link';

export default function NuevoProductoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<ProductoInput>({
    gtin: '',
    nombre: '',
    laboratorio: '',
    estado: 'activo',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await crearProducto(formData);
      router.push('/productos');
    } catch (err: any) {
      console.error('Error creando producto:', err);
      setError(err.response?.data?.detail || 'Error al crear el producto');
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Nuevo Producto</h1>
        <Link href="/productos" className="btn btn-secondary">
          ← Volver
        </Link>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Card className="shadow-sm">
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
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Guardando...' : 'Guardar Producto'}
              </Button>
              <Link href="/productos" className="btn btn-secondary">
                Cancelar
              </Link>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}

