// Type guard for axios errors
export interface AxiosErrorResponse {
  response?: {
    status?: number;
    statusText?: string;
    data?: {
      detail?: string;
      [key: string]: unknown;
    };
  };
  message?: string;
}

export function isAxiosError(error: unknown): error is AxiosErrorResponse {
  return (
    typeof error === 'object' &&
    error !== null &&
    ('response' in error || 'message' in error)
  );
}

export function getErrorMessage(error: unknown, defaultMessage = 'Ha ocurrido un error'): string {
  if (isAxiosError(error)) {
    const responseData = error.response?.data;
    
    // Si hay un mensaje de detalle directo
    if (responseData?.detail) {
      return String(responseData.detail);
    }
    
    // Si es un error 400 con campos de validación (formato Django REST Framework)
    if (error.response?.status === 400 && responseData) {
      const errorMessages: string[] = [];
      
      // Recorrer todos los campos del error
      for (const [field, messages] of Object.entries(responseData)) {
        if (Array.isArray(messages)) {
          // Si es un array de mensajes
          messages.forEach((msg: unknown) => {
            errorMessages.push(`${field}: ${String(msg)}`);
          });
        } else if (typeof messages === 'string') {
          // Si es un string directo
          errorMessages.push(`${field}: ${messages}`);
        } else {
          // Si es otro tipo de objeto
          errorMessages.push(`${field}: ${JSON.stringify(messages)}`);
        }
      }
      
      if (errorMessages.length > 0) {
        return errorMessages.join(' | ');
      }
    }
    
    // Si hay un mensaje genérico
    if (error.message) {
      return error.message;
    }
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return defaultMessage;
}

