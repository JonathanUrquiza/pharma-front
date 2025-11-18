'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { crearProducto } from '@/libs/api/productos';
import { ProductoInput } from '@/interfaces/Producto';
import Link from 'next/link';
import { getErrorMessage } from '@/libs/utils/errorHandler';

export default function NuevoProductoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<ProductoInput>({
    gtin: '',
    nombre: '',
    laboratorio: '',
    estado: 'activo',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    const name = e.target.name;
    
    // Validar GTIN solo números
    if (name === 'gtin') {
      const numericValue = value.replace(/\D/g, '');
      setFormData({
        ...formData,
        [name]: numericValue,
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const validateForm = (): boolean => {
    if (!formData.gtin || formData.gtin.length !== 13) {
      setError('El GTIN debe tener exactamente 13 dígitos');
      return false;
    }
    if (!formData.nombre || formData.nombre.trim().length === 0) {
      setError('El nombre del producto es requerido');
      return false;
    }
    if (!formData.laboratorio || formData.laboratorio.trim().length === 0) {
      setError('El laboratorio es requerido');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      await crearProducto(formData);
      setSuccess(true);
      // Redirigir después de 1 segundo para mostrar mensaje de éxito
      setTimeout(() => {
        router.push('/productos');
      }, 1000);
    } catch (err: unknown) {
      console.error('Error creando producto:', err);
      setError(getErrorMessage(err, 'Error al crear el producto'));
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1>➕ Nuevo Producto</h1>
          <p className="text-muted mb-0">Registra un nuevo producto en el inventario</p>
        </div>
        <Link href="/productos" className="btn btn-secondary">
          ← Volver a Productos
        </Link>
      </div>

      {success && (
        <Alert variant="success" dismissible onClose={() => setSuccess(false)}>
          ✅ Producto creado exitosamente. Redirigiendo...
        </Alert>
      )}

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          <strong>Error:</strong> {error}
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
                isInvalid={formData.gtin.length > 0 && formData.gtin.length !== 13}
              />
              <Form.Text className="text-muted">
                Código EAN-13 (13 dígitos numéricos)
              </Form.Text>
              {formData.gtin.length > 0 && formData.gtin.length !== 13 && (
                <Form.Text className="text-danger">
                  El GTIN debe tener exactamente 13 dígitos ({formData.gtin.length}/13)
                </Form.Text>
              )}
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

