import React, { useState, useEffect } from 'react';
import { FiWifi, FiWifiOff, FiLoader } from 'react-icons/fi';
import connectionService from '../../services/ConnectionService';

const ConnectionStatus = () => {
    const [isOnline, setIsOnline] = useState(connectionService.getConnectionStatus());
    const [isChecking, setIsChecking] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [lastCheckTime, setLastCheckTime] = useState(null);

    // Suscribirse a cambios de conectividad
    useEffect(() => {
        const unsubscribe = connectionService.subscribe((status) => {
            console.log('ConnectionStatus recibió cambio:', status);
            setIsOnline(status);
            setLastCheckTime(new Date());
            setIsChecking(false);
        });

        return unsubscribe;
    }, []);

    // Detectar cambios en el modo pantalla completa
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
            const screenWidth = window.screen?.width || window.innerWidth;
            const screenHeight = window.screen?.height || window.innerHeight;
            const isF11Fullscreen = window.innerWidth === screenWidth && window.innerHeight === screenHeight;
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

    // Función para verificar conectividad manualmente
    const handleManualCheck = async () => {
        setIsChecking(true);
        try {
            await connectionService.forceCheck();
        } catch (error) {
            console.error('Error en verificación manual:', error);
        }
        // setIsChecking(false) se ejecutará automáticamente cuando llegue la respuesta
    };

    if (isFullscreen) return null;

    const getStatusColor = () => {
        if (isChecking) return '#FF9800'; // Naranja para "verificando"
        return isOnline ? '#4CAF50' : '#F44336'; // Verde/Rojo
    };

    const getStatusIcon = () => {
        if (isChecking) return <FiLoader size={16} className="animate-spin" />;
        return isOnline ? <FiWifi size={16} /> : <FiWifiOff size={16} />;
    };

    const getStatusText = () => {
        if (isChecking) return 'Verificando...';
        return isOnline ? 'Conectado' : 'Sin conexión';
    };

    return (
        <div
            className="flex items-center px-3 py-1 rounded text-white text-xs cursor-pointer transition-all duration-200 hover:opacity-80"
            style={{ backgroundColor: getStatusColor() }}
            onClick={handleManualCheck}
            title={`${getStatusText()}${lastCheckTime ? ` - Última verificación: ${lastCheckTime.toLocaleTimeString()}` : ''}\nHaz clic para verificar manualmente`}
        >
            {getStatusIcon()}
            <span className="ml-1 hidden sm:inline">
                {getStatusText()}
            </span>
        </div>
    );
};

export default ConnectionStatus;