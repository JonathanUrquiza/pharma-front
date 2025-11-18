'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { crearLote } from '@/libs/api/lotes';
import { listarProductos } from '@/libs/api/productos';
import { LoteInput } from '@/interfaces/Lote';
import { Producto } from '@/interfaces/Producto';
import Link from 'next/link';
import { getErrorMessage } from '@/libs/utils/errorHandler';
import Loading from '@/components/ui/Loading';

function NuevoLoteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productoIdParam = searchParams.get('producto');
  
  const [loading, setLoading] = useState(false);
  const [loadingProductos, setLoadingProductos] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [formData, setFormData] = useState<LoteInput>({
    producto: productoIdParam ? Number(productoIdParam) : 0,
    numero_lote: '',
    fecha_venc: '',
    stock: 0,
  });

  useEffect(() => {
    loadProductos();
  }, []);

  const loadProductos = async () => {
    try {
      setLoadingProductos(true);
      const data = await listarProductos();
      setProductos(data);
    } catch (err: unknown) {
      console.error('Error cargando productos:', err);
      setError(getErrorMessage(err, 'Error al cargar la lista de productos'));
    } finally {
      setLoadingProductos(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.name === 'producto' || e.target.name === 'stock' 
        ? Number(e.target.value) 
        : e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const nuevoLote = await crearLote({
        ...formData,
        stock: Number(formData.stock),
      });
      router.push(`/lotes/${nuevoLote.id}`);
    } catch (err: unknown) {
      console.error('Error creando lote:', err);
      setError(getErrorMessage(err, 'Error al crear el lote'));
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Nuevo Lote</h1>
        <Link href="/lotes" className="btn btn-secondary">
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
              <Form.Label>Producto *</Form.Label>
              <Form.Select
                name="producto"
                value={formData.producto}
                onChange={handleChange}
                required
                disabled={loadingProductos}
              >
                <option value={0}>Seleccionar producto...</option>
                {productos.map((producto) => (
                  <option key={producto.id} value={producto.id}>
                    {producto.nombre} (GTIN: {producto.gtin})
                  </option>
                ))}
              </Form.Select>
              {loadingProductos && (
                <Form.Text className="text-muted">Cargando productos...</Form.Text>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Número de Lote *</Form.Label>
              <Form.Control
                type="text"
                name="numero_lote"
                value={formData.numero_lote}
                onChange={handleChange}
                placeholder="Ej: LOT2024001"
                required
              />
              <Form.Text className="text-muted">
                Identificador único del lote del fabricante
              </Form.Text>
            </Form.Group>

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

            <Form.Group className="mb-3">
              <Form.Label>Stock Inicial *</Form.Label>
              <Form.Control
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                min="0"
                required
              />
              <Form.Text className="text-muted">
                Cantidad inicial de unidades en el lote
              </Form.Text>
            </Form.Group>

            <div className="d-flex gap-2">
              <Button type="submit" variant="primary" disabled={loading || loadingProductos}>
                {loading ? 'Guardando...' : 'Guardar Lote'}
              </Button>
              <Link href="/lotes" className="btn btn-secondary">
                Cancelar
              </Link>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}

export default function NuevoLotePage() {
  return (
    <Suspense fallback={<Loading text="Cargando..." />}>
      <NuevoLoteContent />
    </Suspense>
  );
}

