import { Spinner, Container } from 'react-bootstrap';

interface LoadingProps {
  text?: string;
}

export default function Loading({ text = 'Cargando...' }: LoadingProps) {
  return (
    <Container className="d-flex flex-column justify-content-center align-items-center py-5">
      <Spinner animation="border" role="status" variant="primary">
        <span className="visually-hidden">{text}</span>
      </Spinner>
      <p className="text-muted mt-3">{text}</p>
    </Container>
  );
}

