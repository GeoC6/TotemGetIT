import React, { useEffect, useCallback, useState } from 'react';
import { FiWifi, FiWifiOff } from 'react-icons/fi';
import axios from 'axios';
import { useTbkConnection } from '../../context/TbkConnectionContext';

// Variable global para mantener el estado entre renders
let globalTbkStatus = null;
let lastCheckTime = 0;

const GoTbkConnectionStatus = () => {
    const { isConnected, setIsConnected } = useTbkConnection();
    const [isFullscreen, setIsFullscreen] = useState(false);

    const checkConnection = useCallback(async () => {
        try {
            const response = await axios.get('http://localhost:8001/ping', {
                timeout: 2000,
            });

            if (response.status === 200) {
                globalTbkStatus = true;
                lastCheckTime = Date.now();
                if (!isConnected) {
                    console.log('Conexión TBK establecida, actualizando estado a conectado...');
                    setIsConnected(true);
                }
            }
        } catch (error) {
            console.error('Error al hacer ping al servidor TBK:', error.message);
            globalTbkStatus = false;
            lastCheckTime = Date.now();
            if (isConnected) {
                console.log('Conexión TBK perdida, actualizando estado a desconectado...');
                setIsConnected(false);
            }
        }
    }, [isConnected, setIsConnected]);

    // Inicialización mejorada del estado
    useEffect(() => {
        // 1. Si tenemos un estado global reciente (menos de 10 segundos), usarlo
        const now = Date.now();
        const isRecentCheck = lastCheckTime && (now - lastCheckTime) < 10000; // 10 segundos

        if (globalTbkStatus !== null && isRecentCheck) {
            // Usar el estado global conocido inmediatamente
            console.log(`Usando estado TBK conocido: ${globalTbkStatus ? 'conectado' : 'desconectado'}`);
            setIsConnected(globalTbkStatus);

            // Programar verificación normal después de un tiempo
            const delayedCheck = setTimeout(checkConnection, 2000);
            const intervalId = setInterval(checkConnection, 5000);

            return () => {
                clearTimeout(delayedCheck);
                clearInterval(intervalId);
            };
        } else {
            // 2. Si no hay estado conocido reciente, verificar inmediatamente
            console.log('Estado TBK desconocido, verificando inmediatamente...');

            // Ping inmediato
            checkConnection();

            // Continuar con pings regulares
            const intervalId = setInterval(checkConnection, 5000);

            return () => {
                clearInterval(intervalId);
            };
        }
    }, [checkConnection, setIsConnected]);

    useEffect(() => {
        const handleFullscreenChange = () => {
            const isCurrentlyFullscreen = !!(
                document.fullscreenElement ||
                document.webkitFullscreenElement ||
                document.mozFullScreenElement ||
                document.msFullscreenElement
            );
            setIsFullscreen(isCurrentlyFullscreen);
        };

        handleFullscreenChange();

        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
        document.addEventListener('mozfullscreenchange', handleFullscreenChange);
        document.addEventListener('MSFullscreenChange', handleFullscreenChange);

        const handleResize = () => {
            const isF11Fullscreen =
                window.innerWidth === window.screen.width &&
                window.innerHeight === window.screen.height;
            setIsFullscreen(isF11Fullscreen);
        };

        window.addEventListener('resize', handleResize);
        handleResize();

        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
            document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
            document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
            document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    if (isFullscreen) return null;

    return (
        <div
            className="flex items-center px-3 py-1 rounded text-white text-xs"
            style={{
                backgroundColor: isConnected ? '#4CAF50' : '#F44336',
            }}
        >
            <span className="mr-1">GoTbk</span>
            {isConnected ? <FiWifi size={16} /> : <FiWifiOff size={16} />}
        </div>
    );
};

export default GoTbkConnectionStatus;