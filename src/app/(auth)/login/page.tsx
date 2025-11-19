// Directiva para indicar que este es un Client Component (usa hooks de React)
'use client';

// Importar hooks de React para manejo de estado y eventos
import { useState, FormEvent } from 'react';
// Importar el hook personalizado de autenticación
import { useAuth } from '@/context/AuthContext';
// Importar el router de Next.js para navegación
import { useRouter } from 'next/navigation';
// Importar componentes de React-Bootstrap para el diseño
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { isAxiosError, getErrorMessage } from '@/libs/utils/errorHandler';
import Link from 'next/link';

// Componente principal de la página de login
export default function LoginPage() {
    // Obtener funciones y estado del contexto de autenticación
    const { login, isAuthenticated, isLoading } = useAuth();
    // Obtener el router para navegar entre páginas
    const router = useRouter();

    // Estado local para los datos del formulario (username y password)
    const [formData, setFormData] = useState({
        username: '', // Campo de usuario
        password: '', // Campo de contraseña
    });
    // Estado para almacenar mensajes de error
    const [error, setError] = useState<string>('');
    // Estado para controlar el loading mientras se envía el formulario
    const [loading, setLoading] = useState<boolean>(false);

    // Si el usuario ya está autenticado y terminó de cargar, redirigir al dashboard
    if (isAuthenticated && !isLoading) {
        router.push('/dashboard'); // Navegar a /dashboard
        return null; // No renderizar nada mientras redirige
    }

    // Función para manejar cambios en los inputs del formulario
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        // Actualizar el estado del formulario con el nuevo valor
        setFormData({
            ...formData, // Mantener los valores existentes
            [e.target.name]: e.target.value, // Actualizar solo el campo que cambió
        });
        // Si hay un error mostrado, limpiarlo cuando el usuario empiece a escribir
        if (error) setError('');
    };

    // Función para manejar el envío del formulario
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault(); // Prevenir el comportamiento por defecto del formulario (recargar página)
        setError(''); // Limpiar errores previos
        setLoading(true); // Activar estado de carga

        try {
            // Intentar hacer login con las credenciales del formulario
            await login(formData);
            // Si tiene éxito, el redirect al dashboard lo maneja el AuthContext automáticamente
        } catch (err: unknown) {
            // Si hay un error, mostrarlo en consola para debugging
            console.error('Error en login:', err);

            // Manejar diferentes tipos de errores del servidor
            if (isAxiosError(err)) {
                if (err.response?.status === 401) {
                    // Error 401 = credenciales incorrectas
                    setError('Usuario o contraseña incorrectos');
                } else if (err.response?.status === 404) {
                    // Error 404 = endpoint no encontrado
                    setError('El endpoint de login no está disponible. Verifica la configuración del backend.');
                } else if (err.code === 'ERR_NETWORK' || err.message.includes('Network Error')) {
                    // Error de red
                    setError('No se pudo conectar con el servidor. Verifica que el backend esté corriendo en http://localhost:8000');
                } else if (err.response?.status === 400) {
                    // Error 400 = datos inválidos
                    const errorData = err.response.data as any;
                    setError(errorData.message || errorData.detail || 'Datos inválidos. Verifica tus credenciales.');
                } else {
                    setError(getErrorMessage(err, 'Error al iniciar sesión. Por favor intenta de nuevo.'));
                }
            } else {
                setError(getErrorMessage(err, 'Error al iniciar sesión. Por favor intenta de nuevo.'));
            }
        } finally {
            // Sin importar si tuvo éxito o error, desactivar el loading
            setLoading(false);
        }
    };

    // Si está verificando la autenticación inicial, mostrar un spinner de carga
    if (isLoading) {
        return (
            // Container que ocupa toda la pantalla y centra el contenido
            <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
                {/* Spinner animado de Bootstrap */}
                <Spinner animation="border" role="status">
                    {/* Texto oculto para accesibilidad (lectores de pantalla) */}
                    <span className="visually-hidden">Cargando...</span>
                </Spinner>
            </Container>
        );
    }

    // Renderizar el formulario de login
    return (
        // Container principal con flexbox para centrar todo verticalmente y horizontalmente
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
            {/* Row de Bootstrap que ocupa todo el ancho */}
            <Row className="w-100">
                {/* Columna responsive: ancho según tamaño de pantalla (xs=12, sm=10, md=8, lg=6, xl=4) */}
                <Col xs={12} sm={10} md={8} lg={6} xl={4} className="mx-auto">
                    {/* Card de Bootstrap con sombra */}
                    <Card className="shadow">
                        {/* Cuerpo del card con padding de 5 */}
                        <Card.Body className="p-5">
                            {/* Encabezado centrado con título y subtítulo */}
                            <div className="text-center mb-4">
                                {/* Título principal de la aplicación */}
                                <h1 className="h3 mb-3 fw-bold text-primary">PharmaMaster</h1>
                                {/* Subtítulo con texto en gris */}
                                <p className="text-muted">Sistema de Gestión Farmacéutica</p>
                            </div>

                            {/* Alerta de error: solo se muestra si existe un error */}
                            {error && (
                                // Alert de Bootstrap, variant="danger" (rojo), dismissible permite cerrarlo
                                <Alert variant="danger" dismissible onClose={() => setError('')}>
                                    {error} {/* Mostrar el mensaje de error */}
                                </Alert>
                            )}

                            {/* Formulario de login */}
                            <Form onSubmit={handleSubmit}> {/* Al enviar, ejecuta handleSubmit */}
                                {/* Grupo de campo de usuario */}
                                <Form.Group className="mb-3" controlId="username">
                                    {/* Etiqueta del campo */}
                                    <Form.Label>Usuario</Form.Label>
                                    {/* Input de texto para el usuario */}
                                    <Form.Control
                                        type="text" // Tipo de input: texto
                                        name="username" // Nombre del campo (se usa en handleChange)
                                        placeholder="Ingresa tu usuario" // Texto de ayuda
                                        value={formData.username} // Valor controlado por el estado
                                        onChange={handleChange} // Función que se ejecuta al cambiar
                                        required // Campo obligatorio (validación HTML5)
                                        autoFocus // Foco automático al cargar la página
                                        disabled={loading} // Deshabilitar mientras se envía el form
                                    />
                                </Form.Group>

                                {/* Grupo de campo de contraseña */}
                                <Form.Group className="mb-4" controlId="password">
                                    {/* Etiqueta del campo */}
                                    <Form.Label>Contraseña</Form.Label>
                                    {/* Input de contraseña */}
                                    <Form.Control
                                        type="password" // Tipo password: oculta el texto
                                        name="password" // Nombre del campo
                                        placeholder="Ingresa tu contraseña" // Texto de ayuda
                                        value={formData.password} // Valor controlado
                                        onChange={handleChange} // Manejador de cambios
                                        required // Campo obligatorio
                                        disabled={loading} // Deshabilitar durante el envío
                                    />
                                </Form.Group>

                                {/* Botón de envío del formulario */}
                                <Button
                                    variant="primary" // Estilo azul de Bootstrap
                                    type="submit" // Tipo submit para enviar el form
                                    className="w-100" // Ancho del 100%
                                    disabled={loading} // Deshabilitar mientras carga
                                    size="lg" // Tamaño grande
                                >
                                    {/* Contenido condicional del botón */}
                                    {loading ? (
                                        // Si está cargando, mostrar spinner y texto
                                        <>
                                            {/* Spinner pequeño dentro del botón */}
                                            <Spinner
                                                as="span" // Renderizar como span (inline)
                                                animation="border" // Animación de borde giratorio
                                                size="sm" // Tamaño pequeño
                                                role="status" // Rol de accesibilidad
                                                aria-hidden="true" // Oculto para lectores de pantalla
                                                className="me-2" // Margen derecho
                                            />
                                            Iniciando sesión... {/* Texto mientras carga */}
                                        </>
                                    ) : (
                                        // Si no está cargando, mostrar texto normal
                                        'Iniciar Sesión'
                                    )}
                                </Button>

                                <div className="text-center mt-3">
                                    <small className="text-muted">
                                        ¿No tienes cuenta?{' '}
                                        <Link href="/register" className="text-decoration-none">
                                            Regístrate aquí
                                        </Link>
                                    </small>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>

                    {/* Footer con copyright */}
                    <div className="text-center mt-3 text-muted">
                        <small>
                            {/* Símbolo de copyright y año actual dinámico */}
                            &copy; {new Date().getFullYear()} PharmaMaster. Todos los derechos reservados.
                        </small>
                    </div>
                </Col>
            </Row>
        </Container>
    );
}

