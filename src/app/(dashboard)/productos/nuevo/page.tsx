'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Form, Button, Alert, Badge } from 'react-bootstrap';
import { crearProducto } from '@/libs/api/productos';
import { ProductoInput } from '@/interfaces/Producto';
import Link from 'next/link';
import { getErrorMessage, isAxiosError } from '@/libs/utils/errorHandler';
import { verifyTokenStatus } from '@/libs/api/auth';
import { useAuth } from '@/context/AuthContext';

export default function NuevoProductoPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [tokenStatus, setTokenStatus] = useState<ReturnType<typeof verifyTokenStatus> | null>(null);
  const [formData, setFormData] = useState<ProductoInput>({
    gtin: '',
    nombre: '',
    laboratorio: '',
    estado: 'activo',
  });

  useEffect(() => {
    // Verificar estado del token al cargar (solo para debug)
    if (process.env.NODE_ENV === 'development') {
      const status = verifyTokenStatus();
      setTokenStatus(status);
    }
    
    // Verificar autenticación usando el contexto
    if (!isLoading && !isAuthenticated) {
      setError('⚠️ No estás autenticado. Por favor, inicia sesión primero.');
    }
  }, [isAuthenticated, isLoading]);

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
      // Log de los datos que se van a enviar (solo en desarrollo)
      if (process.env.NODE_ENV === 'development') {
        console.log('📤 Enviando datos del producto:', formData);
      }
      
      await crearProducto(formData);
      setSuccess(true);
      // Redirigir después de 1 segundo para mostrar mensaje de éxito
      setTimeout(() => {
        router.push('/productos');
      }, 1000);
    } catch (err: unknown) {
      console.error('❌ Error creando producto:', err);
      
      // Log detallado del error (solo en desarrollo)
      if (process.env.NODE_ENV === 'development' && isAxiosError(err)) {
        console.error('📋 Detalles del error:', {
          status: err.response?.status,
          data: err.response?.data,
          message: err.message,
        });
      }
      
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

      {/* Estado del token (solo en desarrollo) */}
      {process.env.NODE_ENV === 'development' && tokenStatus && (
        <Alert variant={isAuthenticated ? 'info' : 'warning'} className="mb-3">
          <strong>Estado de Autenticación:</strong>
          <div className="mt-2">
            {user ? (
              <Badge bg="success" className="me-2">
                Sesión Django: ✅ Usuario: {user.username}
              </Badge>
            ) : (
              <>
                <Badge bg={tokenStatus.hasAccessToken ? 'success' : 'danger'} className="me-2">
                  Access Token: {tokenStatus.hasAccessToken ? '✅' : '❌'}
                </Badge>
                <Badge bg={tokenStatus.hasRefreshToken ? 'success' : 'danger'} className="me-2">
                  Refresh Token: {tokenStatus.hasRefreshToken ? '✅' : '❌'}
                </Badge>
                {tokenStatus.hasAccessToken && (
                  <small className="text-muted ms-2">
                    (Longitud: {tokenStatus.accessTokenLength} caracteres)
                  </small>
                )}
              </>
            )}
          </div>
        </Alert>
      )}

      {success && (
        <Alert variant="success" dismissible onClose={() => setSuccess(false)}>
          ✅ Producto creado exitosamente. Redirigiendo...
        </Alert>
      )}

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          <strong>Error:</strong> {error}
          {!isAuthenticated && !isLoading && (
            <div className="mt-2">
              <Link href="/login" className="btn btn-sm btn-primary">
                Ir a Login
              </Link>
            </div>
          )}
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

