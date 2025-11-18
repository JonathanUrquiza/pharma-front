'use client';

import { useEffect, useState } from 'react';
import { Button, Card, Table, Badge, Form, InputGroup, Row, Col } from 'react-bootstrap';
import { listarProductos, eliminarProducto } from '@/libs/api/productos';
import { Producto } from '@/interfaces/Producto';
import Loading from '@/components/ui/Loading';
import ErrorAlert from '@/components/ui/ErrorAlert';
import EmptyState from '@/components/ui/EmptyState';
import Link from 'next/link';
import { getErrorMessage } from '@/libs/utils/errorHandler';

export default function ProductosPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('-id');

  useEffect(() => {
    loadProductos();
  }, [sortBy]);

  const loadProductos = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await listarProductos({ ordering: sortBy, search: searchTerm });
      setProductos(data);
    } catch (err: unknown) {
      console.error('Error cargando productos:', err);
      setError(getErrorMessage(err, 'Error al cargar productos'));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number, nombre: string) => {
    if (!confirm(`¿Estás seguro de eliminar el producto "${nombre}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    try {
      await eliminarProducto(id);
      setProductos(productos.filter(p => p.id !== id));
    } catch (err: unknown) {
      alert(getErrorMessage(err, 'Error al eliminar el producto'));
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadProductos();
  };

  const calcularStockTotal = (producto: Producto): number => {
    if (!producto.lotes) return 0;
    return producto.lotes.reduce((sum, lote) => sum + lote.stock, 0);
  };

  if (loading) return <Loading text="Cargando productos..." />;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>💊 Productos</h1>
        <Link href="/productos/nuevo" className="btn btn-primary">
          + Nuevo Producto
        </Link>
      </div>

      {error && <ErrorAlert error={error} onClose={() => setError(null)} />}

      {/* Filtros y búsqueda */}
      <Card className="shadow-sm mb-4">
        <Card.Body>
          <Form onSubmit={handleSearch}>
            <Row>
              <Col xs={12} md={6} className="mb-2">
                <InputGroup>
                  <Form.Control
                    type="text"
                    placeholder="Buscar por nombre o GTIN..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <Button type="submit" variant="primary">
                    🔍 Buscar
                  </Button>
                </InputGroup>
              </Col>
              <Col xs={12} md={6} className="mb-2">
                <Form.Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="-id">Más recientes primero</option>
                  <option value="id">Más antiguos primero</option>
                  <option value="nombre">Nombre (A-Z)</option>
                  <option value="-nombre">Nombre (Z-A)</option>
                </Form.Select>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {/* Tabla de productos */}
      {productos.length === 0 ? (
        <EmptyState message="No hay productos registrados" icon="💊" />
      ) : (
        <Card className="shadow-sm">
          <Card.Body className="p-0">
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>GTIN</th>
                    <th>Nombre</th>
                    <th>Laboratorio</th>
                    <th>Estado</th>
                    <th>Stock Total</th>
                    <th>Lotes</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productos.map((producto) => (
                    <tr key={producto.id}>
                      <td>{producto.id}</td>
                      <td>
                        <code>{producto.gtin}</code>
                      </td>
                      <td>
                        <strong>{producto.nombre}</strong>
                      </td>
                      <td>{producto.laboratorio}</td>
                      <td>
                        <Badge bg={producto.estado === 'activo' ? 'success' : 'secondary'}>
                          {producto.estado}
                        </Badge>
                      </td>
                      <td>
                        <Badge bg="info">{calcularStockTotal(producto)}</Badge>
                      </td>
                      <td>
                        <Badge bg="secondary">{producto.lotes?.length || 0}</Badge>
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          <Link href={`/productos/${producto.id}`} className="btn btn-sm btn-info">
                            Ver
                          </Link>
                          <Link href={`/productos/${producto.id}/editar`} className="btn btn-sm btn-warning">
                            Editar
                          </Link>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleDelete(producto.id, producto.nombre)}
                          >
                            Eliminar
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      )}

      <div className="mt-3 text-muted">
        <small>Total: {productos.length} productos</small>
      </div>
    </div>
  );
}

