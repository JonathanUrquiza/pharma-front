// Type guard for axios errors
export interface AxiosErrorResponse {
  response?: {
    status?: number;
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
    if (error.response?.data?.detail) {
      return error.response.data.detail;
    }
    if (error.message) {
      return error.message;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return defaultMessage;
}

