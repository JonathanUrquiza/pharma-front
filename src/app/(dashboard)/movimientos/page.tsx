'use client';

import { useEffect, useState } from 'react';
import { Card, Table, Badge, Form, Row, Col } from 'react-bootstrap';
import { listarMovimientos } from '@/libs/api/movimientos';
import { Movimiento, TipoMovimiento, MovimientoFilters } from '@/interfaces/Movimiento';
import Loading from '@/components/ui/Loading';
import ErrorAlert from '@/components/ui/ErrorAlert';
import EmptyState from '@/components/ui/EmptyState';
import { getErrorMessage } from '@/libs/utils/errorHandler';

export default function MovimientosPage() {
  const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tipoFilter, setTipoFilter] = useState<TipoMovimiento | ''>('');
  const [sortBy, setSortBy] = useState('-aplicado_en');

  useEffect(() => {
    loadMovimientos();
  }, [tipoFilter, sortBy]);

  const loadMovimientos = async () => {
    try {
      setLoading(true);
      setError(null);
      const filters: MovimientoFilters = { ordering: sortBy };
      if (tipoFilter) filters.tipo = tipoFilter;
      
      const data = await listarMovimientos(filters);
      setMovimientos(data);
    } catch (err: unknown) {
      console.error('Error cargando movimientos:', err);
      setError(getErrorMessage(err, 'Error al cargar movimientos'));
    } finally {
      setLoading(false);
    }
  };

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleString('es-ES');
  };

  const getTipoBadge = (tipo: TipoMovimiento) => {
    const variants = {
      INGRESO: 'success',
      EGRESO: 'warning',
      AJUSTE: 'info',
    };
    return <Badge bg={variants[tipo]}>{tipo}</Badge>;
  };

  if (loading) return <Loading text="Cargando movimientos..." />;

  return (
    <div>
      <h1 className="mb-4">📊 Historial de Movimientos</h1>

      {error && <ErrorAlert error={error} onClose={() => setError(null)} />}

      <Card className="shadow-sm mb-4">
        <Card.Body>
          <Row>
            <Col xs={12} md={6} className="mb-2">
              <Form.Label>Filtrar por Tipo</Form.Label>
              <Form.Select
                value={tipoFilter}
                onChange={(e) => setTipoFilter(e.target.value as TipoMovimiento | '')}
              >
                <option value="">Todos los tipos</option>
                <option value="INGRESO">Ingresos</option>
                <option value="EGRESO">Egresos</option>
                <option value="AJUSTE">Ajustes</option>
              </Form.Select>
            </Col>
            <Col xs={12} md={6} className="mb-2">
              <Form.Label>Ordenar por</Form.Label>
              <Form.Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="-aplicado_en">Más recientes primero</option>
                <option value="aplicado_en">Más antiguos primero</option>
              </Form.Select>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {movimientos.length === 0 ? (
        <EmptyState message="No hay movimientos registrados" icon="📊" />
      ) : (
        <>
          <Card className="shadow-sm">
            <Card.Body className="p-0">
              <div className="table-responsive">
                <Table hover className="mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Fecha</th>
                      <th>Tipo</th>
                      <th>Lote</th>
                      <th>Cantidad</th>
                      <th>Stock Antes</th>
                      <th>Stock Después</th>
                      <th>Motivo</th>
                      <th>Documento</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movimientos.map((mov) => (
                      <tr key={mov.id}>
                        <td>{mov.id}</td>
                        <td>
                          <small>{formatearFecha(mov.aplicado_en)}</small>
                        </td>
                        <td>{getTipoBadge(mov.tipo)}</td>
                        <td>
                          <Badge bg="secondary">#{mov.lote}</Badge>
                        </td>
                        <td>
                          <strong
                            className={
                              mov.tipo === 'INGRESO'
                                ? 'text-success'
                                : mov.tipo === 'EGRESO'
                                ? 'text-danger'
                                : 'text-info'
                            }
                          >
                            {mov.tipo === 'INGRESO' ? '+' : mov.tipo === 'EGRESO' ? '-' : '±'}
                            {mov.cantidad}
                          </strong>
                        </td>
                        <td>{mov.stock_anterior}</td>
                        <td>{mov.stock_nuevo}</td>
                        <td>
                          <small>{mov.motivo}</small>
                        </td>
                        <td>
                          {mov.documento_ref ? (
                            <code>{mov.documento_ref}</code>
                          ) : (
                            <span className="text-muted">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>

          <div className="mt-3 text-muted">
            <small>Total: {movimientos.length} movimientos</small>
          </div>
        </>
      )}
    </div>
  );
}

