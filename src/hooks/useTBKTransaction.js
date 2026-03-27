import { useState } from 'react';
import axios from 'axios';

export const useTBKTransaction = () => {
    const [isFetching, setIsFetching] = useState(false);
    const [isError, setIsError] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [data, setData] = useState(null);

    const executeTransaction = async (params) => {
        setIsFetching(true);
        setIsError(false);
        setErrorMessage('');
        setData(null);

        try {
            // Asumimos que el servidor TBK está en el mismo puerto que el sistema de helados
            const response = await axios.post('http://localhost:8001/sell', params);
            if (response.status !== 200) {
                throw new Error('Error en la transacción');
            }
            setData(response.data);
            return response.data;
        } catch (error) {
            setIsError(true);
            setErrorMessage(error.message || 'Error en la comunicación con el POS. Intente nuevamente.');
            throw error;
        } finally {
            setIsFetching(false);
        }
    };

    return { executeTransaction, isFetching, isError, errorMessage, data };
};