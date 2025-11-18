import { Alert } from 'react-bootstrap';

interface ErrorAlertProps {
  error: string | null;
  onClose?: () => void;
}

export default function ErrorAlert({ error, onClose }: ErrorAlertProps) {
  if (!error) return null;

  return (
    <Alert variant="danger" dismissible={!!onClose} onClose={onClose}>
      <Alert.Heading>Error</Alert.Heading>
      <p>{error}</p>
    </Alert>
  );
}

