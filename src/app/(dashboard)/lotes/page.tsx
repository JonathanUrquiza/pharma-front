'use client';

import { useEffect, useState } from 'react';
import { Card, Table, Badge, Form, Row, Col } from 'react-bootstrap';
import { listarLotes } from '@/libs/api/lotes';
import { Lote } from '@/interfaces/Lote';
import Loading from '@/components/ui/Loading';
import ErrorAlert from '@/components/ui/ErrorAlert';
import EmptyState from '@/components/ui/EmptyState';
import Link from 'next/link';
import { getErrorMessage } from '@/libs/utils/errorHandler';

export default function LotesPage() {
  const [lotes, setLotes] = useState<Lote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState('-id');

  useEffect(() => {
    loadLotes();
  }, [sortBy]);

  const loadLotes = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await listarLotes({ ordering: sortBy });
      setLotes(data);
    } catch (err: unknown) {
      console.error('Error cargando lotes:', err);
      setError(getErrorMessage(err, 'Error al cargar lotes'));
    } finally {
      setLoading(false);
    }
  };

  const getAlertaBadge = (lote: Lote) => {
    const fechaVenc = new Date(lote.fecha_venc);
    const hoy = new Date();
    const diasRestantes = Math.ceil((fechaVenc.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));

    if (diasRestantes < 0) {
      return <Badge bg="danger">Vencido</Badge>;
    } else if (diasRestantes <= 30) {
      return <Badge bg="warning">Vence pronto</Badge>;
    } else if (lote.stock === 0) {
      return <Badge bg="secondary">Sin stock</Badge>;
    } else if (lote.stock < 10) {
      return <Badge bg="info">Stock bajo</Badge>;
    }
    return null;
  };

  if (loading) return <Loading text="Cargando lotes..." />;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>📦 Lotes</h1>
        <Link href="/lotes/nuevo" className="btn btn-primary">
          + Nuevo Lote
        </Link>
      </div>

      {error && <ErrorAlert error={error} onClose={() => setError(null)} />}

      {/* Filtros */}
      <Card className="shadow-sm mb-4">
        <Card.Body>
          <Row>
            <Col xs={12} md={6}>
              <Form.Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="-id">Más recientes primero</option>
                <option value="id">Más antiguos primero</option>
                <option value="fecha_venc">Vencimiento (próximo primero)</option>
                <option value="-fecha_venc">Vencimiento (lejano primero)</option>
                <option value="-stock">Mayor stock primero</option>
                <option value="stock">Menor stock primero</option>
              </Form.Select>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Tabla de lotes */}
      {lotes.length === 0 ? (
        <EmptyState message="No hay lotes registrados" icon="📦" />
      ) : (
        <Card className="shadow-sm">
          <Card.Body className="p-0">
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Número de Lote</th>
                    <th>Producto ID</th>
                    <th>Fecha de Vencimiento</th>
                    <th>Stock</th>
                    <th>Alertas</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {lotes.map((lote) => (
                    <tr key={lote.id}>
                      <td>{lote.id}</td>
                      <td>
                        <strong>{lote.numero_lote}</strong>
                      </td>
                      <td>
                        <Link href={`/productos/${lote.producto}`} className="text-primary">
                          #{lote.producto}
                        </Link>
                      </td>
                      <td>{lote.fecha_venc}</td>
                      <td>
                        <Badge bg={lote.stock > 0 ? 'success' : 'secondary'}>
                          {lote.stock} unidades
                        </Badge>
                      </td>
                      <td>{getAlertaBadge(lote)}</td>
                      <td>
                        <div className="d-flex gap-2">
                          <Link href={`/lotes/${lote.id}`} className="btn btn-sm btn-info">
                            Ver
                          </Link>
                          <Link href={`/lotes/${lote.id}/ingreso`} className="btn btn-sm btn-success">
                            Ingreso
                          </Link>
                          <Link href={`/lotes/${lote.id}/egreso`} className="btn btn-sm btn-warning">
                            Egreso
                          </Link>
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
        <small>Total: {lotes.length} lotes</small>
      </div>
    </div>
  );
}

