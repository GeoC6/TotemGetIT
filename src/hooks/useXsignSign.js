import { useState } from "react";
import axios from "axios";

// Función para enviar la solicitud a XSign
const executeXsignSign = async (cuerpo, url) => {
    console.log("Enviando solicitud a XSign con cuerpo:", cuerpo);
    try {
        const response = await axios.post(
            `${url}/sign/39?getTED=false&sendDTE=true`,
            cuerpo,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'withCredentials': 'true',
                    'Access-Control-Allow-Origin': '*',
                    'Accept': '*/*',
                    'cache-control': 'no-cache',
                },
            }
        );

        if (response.status !== 200) {
            console.error("Respuesta no exitosa de XSign:", response.status, response.data);
            throw new Error('Error al firmar el DTE: ' + (response.data.error || `Código de estado ${response.status}`));
        }

        console.log("Respuesta de XSign:", response.data);
        return response.data;
    } catch (error) {
        if (error.response) {
            // Error HTTP (respuesta del servidor con código de error)
            console.error("Error HTTP al firmar el DTE:", error.response.status, error.response.data);
            throw new Error('Error al firmar el DTE: ' + (error.response.data.error || error.response.statusText || `Código de estado ${error.response.status}`));
        } else if (error.request) {
            // Error de red (no se recibió respuesta del servidor)
            console.error("Error de red al firmar el DTE:", error.request);
            throw new Error('Error al firmar el DTE: No se pudo conectar con el servidor XSign. Verifica que esté corriendo en ' + url + ' y que no haya problemas de CORS o red.');
        } else {
            // Error genérico (problema al configurar la solicitud)
            console.error("Error al configurar la solicitud a XSign:", error.message);
            throw new Error('Error al firmar el DTE: ' + error.message);
        }
    }
};

// Hook personalizado para firmar DTEs con XSign
const useXsignSign = (url) => {
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const signDte = async (dtePayload) => {
        if (!dtePayload) {
            throw new Error('No se proporcionó un cuerpo para firmar el DTE');
        }

        setIsLoading(true);
        setError(null);
        setData(null);

        try {
            const response = await executeXsignSign(dtePayload, url);
            setData(response);
            return { data: response };
        } catch (err) {
            setError(err);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    return { signDte, data, error, isLoading };
};

export default useXsignSign;