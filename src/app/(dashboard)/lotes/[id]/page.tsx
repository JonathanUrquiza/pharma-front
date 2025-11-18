'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Card, Badge, Row, Col, Alert } from 'react-bootstrap';
import { obtenerLote } from '@/libs/api/lotes';
import { Lote } from '@/interfaces/Lote';
import Loading from '@/components/ui/Loading';
import ErrorAlert from '@/components/ui/ErrorAlert';
import Link from 'next/link';
import { getErrorMessage } from '@/libs/utils/errorHandler';

export default function LoteDetallePage() {
  const params = useParams();
  const id = Number(params.id);
  
  const [lote, setLote] = useState<Lote | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadLote();
  }, [id]);

  const loadLote = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await obtenerLote(id);
      setLote(data);
    } catch (err: unknown) {
      console.error('Error cargando lote:', err);
      setError(getErrorMessage(err, 'Error al cargar el lote'));
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading text="Cargando lote..." />;
  if (error) return <ErrorAlert error={error} />;
  if (!lote) return <ErrorAlert error="Lote no encontrado" />;

  const fechaVenc = new Date(lote.fecha_venc);
  const hoy = new Date();
  const diasRestantes = Math.ceil((fechaVenc.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));

  const getAlertaBadge = () => {
    if (diasRestantes < 0) {
      return <Badge bg="danger">Vencido</Badge>;
    } else if (diasRestantes <= 7) {
      return <Badge bg="danger">{diasRestantes} días</Badge>;
    } else if (diasRestantes <= 30) {
      return <Badge bg="warning">{diasRestantes} días</Badge>;
    } else {
      return <Badge bg="info">{diasRestantes} días</Badge>;
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Detalle del Lote</h1>
        <Link href="/lotes" className="btn btn-secondary">
          ← Volver
        </Link>
      </div>

      <Row>
        <Col xs={12} md={6} className="mb-4">
          <Card className="shadow-sm">
            <Card.Header>
              <strong>Información del Lote</strong>
            </Card.Header>
            <Card.Body>
              <p><strong>ID:</strong> {lote.id}</p>
              <p><strong>Número de Lote:</strong> <code>{lote.numero_lote}</code></p>
              <p>
                <strong>Producto:</strong>{' '}
                <Link href={`/productos/${lote.producto}`} className="text-primary">
                  #{lote.producto} {lote.producto_detalle?.nombre && `- ${lote.producto_detalle.nombre}`}
                </Link>
              </p>
              <p><strong>Fecha de Vencimiento:</strong> {lote.fecha_venc}</p>
              <p>
                <strong>Días Restantes:</strong> {getAlertaBadge()}
              </p>
              <p>
                <strong>Stock:</strong>{' '}
                <Badge bg={lote.stock > 0 ? 'success' : 'secondary'} className="fs-5">
                  {lote.stock} unidades
                </Badge>
              </p>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} md={6} className="mb-4">
          <Card className="shadow-sm">
            <Card.Header>
              <strong>Acciones</strong>
            </Card.Header>
            <Card.Body>
              <div className="d-grid gap-2">
                <Link href={`/lotes/${id}/ingreso`} className="btn btn-success">
                  📥 Registrar Ingreso
                </Link>
                <Link href={`/lotes/${id}/egreso`} className="btn btn-warning">
                  📤 Registrar Egreso
                </Link>
                <Link href={`/lotes/${id}/ajuste`} className="btn btn-info">
                  🔧 Ajuste de Inventario
                </Link>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {diasRestantes <= 30 && (
        <Alert variant={diasRestantes < 0 ? 'danger' : 'warning'} className="mt-3">
          <Alert.Heading>
            {diasRestantes < 0 ? '⚠️ Lote Vencido' : '⚠️ Lote Próximo a Vencer'}
          </Alert.Heading>
          <p>
            Este lote {diasRestantes < 0 ? 'ya está vencido' : `vencerá en ${diasRestantes} días`}.
            {diasRestantes < 0 && ' No se pueden realizar egresos de lotes vencidos.'}
          </p>
        </Alert>
      )}
    </div>
  );
}

