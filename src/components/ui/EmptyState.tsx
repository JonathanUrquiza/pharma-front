import { Container } from 'react-bootstrap';

interface EmptyStateProps {
  message: string;
  icon?: string;
}

export default function EmptyState({ message, icon = '📭' }: EmptyStateProps) {
  return (
    <Container className="text-center py-5">
      <div style={{ fontSize: '4rem' }}>{icon}</div>
      <h4 className="text-muted mt-3">{message}</h4>
    </Container>
  );
}

