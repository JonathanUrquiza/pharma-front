'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { isAxiosError, getErrorMessage } from '@/libs/utils/errorHandler';
import { register } from '@/libs/api/auth';
import { RegisterCredentials } from '@/interfaces/RegisterCredentials';
import Link from 'next/link';

export default function RegisterPage() {
    const router = useRouter();

    const [formData, setFormData] = useState<RegisterCredentials>({
        username: '',
        password: '',
        email: '',
        first_name: '',
        last_name: '',
    });
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [success, setSuccess] = useState<boolean>(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        if (error) setError('');
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');
        setSuccess(false);
        setLoading(true);

        try {
            await register(formData);
            setSuccess(true);
            
            // Redirigir al login después de 2 segundos
            setTimeout(() => {
                router.push('/login');
            }, 2000);
        } catch (err: unknown) {
            console.error('Error en registro:', err);

            if (isAxiosError(err)) {
                if (err.response?.status === 400 && err.response.data) {
                    const errorData = err.response.data as Record<string, unknown>;
                    if (errorData.username) {
                        setError(`Usuario: ${Array.isArray(errorData.username) ? errorData.username[0] : String(errorData.username)}`);
                    } else if (errorData.email) {
                        setError(`Email: ${Array.isArray(errorData.email) ? errorData.email[0] : String(errorData.email)}`);
                    } else if (errorData.password) {
                        setError(`Contraseña: ${Array.isArray(errorData.password) ? errorData.password[0] : String(errorData.password)}`);
                    } else {
                        setError(getErrorMessage(err, 'Error al registrar usuario. Por favor verifica los datos.'));
                    }
                } else if (err.response?.status === 404) {
                    setError('El endpoint de registro no está disponible. Verifica la configuración del backend.');
                } else if (err.code === 'ERR_NETWORK' || err.message.includes('Network Error')) {
                    setError('No se pudo conectar con el servidor. Verifica que el backend esté corriendo en http://localhost:8000');
                } else {
                    setError(getErrorMessage(err, 'Error al registrar usuario. Por favor intenta de nuevo.'));
                }
            } else {
                setError(getErrorMessage(err, 'Error al registrar usuario. Por favor intenta de nuevo.'));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
            <Row className="w-100">
                <Col xs={12} sm={10} md={8} lg={6} xl={4} className="mx-auto">
                    <Card className="shadow">
                        <Card.Body className="p-5">
                            <div className="text-center mb-4">
                                <h2 className="mb-2">💊 PharmaMaster</h2>
                                <h4 className="text-muted">Crear Cuenta</h4>
                            </div>

                            {success && (
                                <Alert variant="success" className="mb-3">
                                    ✅ Usuario registrado exitosamente. Redirigiendo al login...
                                </Alert>
                            )}

                            {error && (
                                <Alert variant="danger" dismissible onClose={() => setError('')}>
                                    {error}
                                </Alert>
                            )}

                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Usuario *</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        placeholder="Ingresa tu usuario"
                                        required
                                        disabled={loading}
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Contraseña *</Form.Label>
                                    <Form.Control
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Ingresa tu contraseña"
                                        required
                                        minLength={8}
                                        disabled={loading}
                                    />
                                    <Form.Text className="text-muted">
                                        Mínimo 8 caracteres
                                    </Form.Text>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Email</Form.Label>
                                    <Form.Control
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="email@ejemplo.com"
                                        disabled={loading}
                                    />
                                </Form.Group>

                                <Row>
                                    <Col xs={12} md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Nombre</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="first_name"
                                                value={formData.first_name}
                                                onChange={handleChange}
                                                placeholder="Nombre"
                                                disabled={loading}
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col xs={12} md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Apellido</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="last_name"
                                                value={formData.last_name}
                                                onChange={handleChange}
                                                placeholder="Apellido"
                                                disabled={loading}
                                            />
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <Button
                                    type="submit"
                                    variant="primary"
                                    className="w-100 mb-3"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <Spinner animation="border" size="sm" className="me-2" />
                                            Registrando...
                                        </>
                                    ) : (
                                        'Registrarse'
                                    )}
                                </Button>

                                <div className="text-center">
                                    <small className="text-muted">
                                        ¿Ya tienes cuenta?{' '}
                                        <Link href="/login">Inicia sesión</Link>
                                    </small>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}

