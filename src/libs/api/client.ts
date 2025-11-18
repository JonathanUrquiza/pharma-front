import axios from "axios";

// Conectar DIRECTAMENTE al backend (sin proxy de Next.js)
// Esto requiere que el backend tenga CORS configurado correctamente
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: false, // No enviar cookies
});

// Sin autenticación - las peticiones van directamente sin tokens

export default apiClient;