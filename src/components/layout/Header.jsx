import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { useCart } from '../../context/CartContext';
import OfflineService from '../../services/OfflineService';
import ConnectionStatusGroup from '../ui/ConnectionStatusGroup';
import TechDigitalLogo from '../../assets/logo-techdigital.png';
import connectionService from '../../services/ConnectionService';

const Header = ({ onLogout }) => {
    const { settings, sessionData, clearSessionData } = useAppContext();
    const { clearCart } = useCart();
    const navigate = useNavigate();
    const [showPinModal, setShowPinModal] = useState(false);
    const [showClosingDataModal, setShowClosingDataModal] = useState(false);
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');
    const [closingData, setClosingData] = useState(null);
    const [isOnline, setIsOnline] = useState(connectionService.getConnectionStatus());
    const [isFullscreen, setIsFullscreen] = useState(false);

    // DEBUG: Verificar sessionData constantemente
    useEffect(() => {
        console.log('DEBUG sessionData completo:', sessionData);
        if (sessionData) {
            console.log('sessionData.session_id:', sessionData.session_id);
            console.log('typeof session_id:', typeof sessionData.session_id);
            console.log('Todas las propiedades:', Object.keys(sessionData));
            console.log('Valores de propiedades:', Object.entries(sessionData));
        } else {
            console.log('sessionData es null/undefined');
        }
    }, [sessionData]);

    // Función para detectar si el logo es PNG
    const isPngLogo = (logoUrl) => {
        if (!logoUrl) return false;
        const lowerUrl = logoUrl.toLowerCase();
        return lowerUrl.includes('.png') ||
            lowerUrl.includes('data:image/png') ||
            lowerUrl.startsWith('data:image/png');
    };

    // Función para detectar si es una imagen con transparencia (PNG/SVG/WebP)
    const hasTransparency = (logoUrl) => {
        if (!logoUrl) return false;
        const lowerUrl = logoUrl.toLowerCase();
        return lowerUrl.includes('.png') ||
            lowerUrl.includes('.svg') ||
            lowerUrl.includes('.webp') ||
            lowerUrl.includes('data:image/png') ||
            lowerUrl.includes('data:image/svg') ||
            lowerUrl.includes('data:image/webp') ||
            lowerUrl.startsWith('data:image/png') ||
            lowerUrl.startsWith('data:image/svg') ||
            lowerUrl.startsWith('data:image/webp');
    };

    // Detectar cambios en el estado de conexión usando ConnectionService
    useEffect(() => {
        const unsubscribe = connectionService.subscribe((status) => {
            setIsOnline(status);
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
            console.log('Modo pantalla completa cambiado:', isCurrentlyFullscreen);
        };

        handleFullscreenChange();

        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
        document.addEventListener('mozfullscreenchange', handleFullscreenChange);
        document.addEventListener('MSFullscreenChange', handleFullscreenChange);

        const handleResize = () => {
            const screenWidth = window.screen ? window.screen.width : window.innerWidth;
            const screenHeight = window.screen ? window.screen.height : window.innerHeight;
            const isF11Fullscreen = window.innerWidth === screenWidth && window.innerHeight === screenHeight;
            setIsFullscreen(isF11Fullscreen);
            console.log('Modo F11 detectado (resize):', isF11Fullscreen);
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

    const handleLogout = () => {
        setShowPinModal(true);
    };

    // MÉTODO CONFIRMPIN CON DEBUG DETALLADO
    const confirmPin = async () => {
        if (!isOnline) {
            setError('No puedes cerrar la sesión en modo offline. Conéctate a internet para continuar.');
            return;
        }

        try {
            // USAR NUEVA FUNCIÓN DEL OFFLINESERVICE
            const result = await OfflineService.closeSession(sessionData.session_id, pin, false);

            if (result.success) {
                setClosingData(result.closing_data);
                setShowPinModal(false);
                setShowClosingDataModal(true);
                console.log('Datos económicos recibidos:', result.closing_data);
            } else {
                throw new Error(result.message || 'Error desconocido al cerrar la sesión');
            }
        } catch (error) {
            console.error('Error final:', error);
            setError(error.message);
        }
    };

    const confirmClosing = async () => {
        if (!isOnline) {
            setError('No puedes cerrar la sesión en modo offline. Conéctate a internet para continuar.');
            setShowClosingDataModal(false);
            return;
        }

        try {
            // USAR NUEVA FUNCIÓN DEL OFFLINESERVICE
            const result = await OfflineService.closeSession(sessionData.session_id, pin, true);

            if (result.success) {
                clearCart();
                clearSessionData();
                OfflineService.clearSessionInfo();
                OfflineService.clearProducts();
                OfflineService.clearConfigs(); // NUEVO: También limpiar configuraciones
                onLogout();
                navigate('/login', { replace: true });
                setShowClosingDataModal(false);
                setPin('');
                setError('');
            } else {
                throw new Error(result.message || 'Error desconocido al finalizar el cierre de la sesión');
            }
        } catch (error) {
            console.error('Error al finalizar el cierre de la sesión:', error);
            setError(error.message);
        }
    };

    return (
        <>
            <header className="shadow-sm" style={{ backgroundColor: 'var(--header_color, #343a40)' }}>
                <div className="px-4">
                    <div className="flex items-center justify-between h-16">
                        {/* Left: Store Name and Logos */}
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={() => navigate('/')}
                                className="flex items-center focus:outline-none px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 shadow-md text-white hover:scale-105"
                                style={{ backgroundColor: 'var(--card_color, #007bff)', border: 'none' }}
                            >
                                <div className="font-black text-2xl tracking-tight"
                                    style={{
                                        textShadow: `
                                            -1px -1px 0 rgba(0,0,0,0.5),
                                            1px -1px 0 rgba(0,0,0,0.5),
                                            -1px 1px 0 rgba(0,0,0,0.5),
                                            1px 1px 0 rgba(0,0,0,0.5)
                                         `
                                    }}>
                                    {settings.storeName}
                                </div>
                            </button>

                            <div className="flex items-center space-x-3">
                                {settings.logo ? (
                                    <img
                                        src={settings.logo}
                                        alt="Logo de la Empresa"
                                        className={`object-contain rounded transition-transform duration-200 hover:scale-105 ${hasTransparency(settings.logo)
                                            ? 'h-14 w-20'
                                            : 'h-10 w-10 bg-white p-1'
                                            }`}
                                        style={{
                                            backgroundColor: hasTransparency(settings.logo) ? 'transparent' : 'white',
                                            padding: hasTransparency(settings.logo) ? '2px' : '4px',
                                            maxHeight: hasTransparency(settings.logo) ? '56px' : '40px',
                                            maxWidth: hasTransparency(settings.logo) ? '80px' : '40px',
                                            ...(isPngLogo(settings.logo) && {
                                                backgroundColor: 'transparent',
                                                boxShadow: 'none',
                                                border: 'none'
                                            })
                                        }}
                                        onLoad={(e) => {
                                            console.log('Logo cargado:', settings.logo.substring(0, 50) + '...');
                                            console.log('Es PNG:', isPngLogo(settings.logo));
                                            console.log('Tiene transparencia:', hasTransparency(settings.logo));
                                        }}
                                    />
                                ) : (
                                    <div className="h-10 w-10 bg-gray-200 rounded flex items-center justify-center text-gray-500 text-sm">
                                        Sin Logo
                                    </div>
                                )}

                                <img
                                    src={TechDigitalLogo}
                                    alt="Logo Techdigital"
                                    className="h-10 w-auto object-contain bg-white p-1 rounded transition-transform duration-200 hover:scale-105"
                                />
                            </div>
                        </div>

                        {/* Right: Action Buttons */}
                        <div className="flex items-center space-x-3">
                            {!isFullscreen && (
                                <button
                                    onClick={handleLogout}
                                    className="px-4 py-2 rounded-md text-sm font-bold transition-all duration-200 shadow-md text-white hover:scale-105 hover:shadow-lg"
                                    style={{ backgroundColor: '#D53F4F', border: 'none' }}
                                >
                                    Cerrar sesión
                                </button>
                            )}
                            <ConnectionStatusGroup />
                        </div>
                    </div>
                </div>
            </header>

            {/* Modal para ingresar el PIN */}
            {showPinModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full animate-fade-in">
                        <h2 className="text-lg font-semibold mb-4">Confirmar Cierre de Sesión</h2>
                        <p className="text-sm text-gray-600 mb-4">Por favor, ingresa el PIN para cerrar la sesión.</p>
                        <input
                            type="text"
                            value={pin}
                            onChange={(e) => setPin(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2"
                            style={{ focusRingColor: 'var(--button_color)' }}
                            placeholder="Ingresa el PIN"
                        />
                        {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
                        <div className="flex justify-end space-x-2">
                            <button
                                onClick={() => {
                                    setShowPinModal(false);
                                    setPin('');
                                    setError('');
                                }}
                                className="px-4 py-2 rounded-md text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors duration-200"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={confirmPin}
                                className="px-4 py-2 rounded-md text-sm font-medium text-white transition-all duration-200 hover:scale-105"
                                style={{ backgroundColor: 'var(--button_color)' }}
                            >
                                Confirmar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal para mostrar los datos económicos */}
            {(() => {
                console.log('Modal de cierre - closingData:', closingData, 'showClosingDataModal:', showClosingDataModal);
                return showClosingDataModal && closingData ? (
                    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-lg shadow-lg max-w-lg w-full animate-fade-in">
                            <h2 className="text-lg font-semibold mb-4">Resumen de Cierre</h2>
                            <div className="space-y-2 mb-4 p-4 bg-gray-50 rounded-lg">
                                <p className="flex justify-between">
                                    <strong>Total Pagos:</strong>
                                    <span>${closingData.total_payments || 0}</span>
                                </p>
                                <p className="flex justify-between">
                                    <strong>Número de Órdenes:</strong>
                                    <span>{closingData.order_count || 0}</span>
                                </p>
                            </div>
                            {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
                            <div className="flex flex-col space-y-2">
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => {
                                            setShowClosingDataModal(false);
                                            setPin('');
                                            setError('');
                                        }}
                                        className="flex-1 py-2 px-4 rounded-md text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors duration-200"
                                    >
                                        Cancelar
                                    </button>
                                </div>
                                <button
                                    onClick={confirmClosing}
                                    className="w-full py-2 px-4 rounded-md text-sm font-medium text-white transition-all duration-200 hover:scale-105"
                                    style={{ backgroundColor: '#D53F4F' }}
                                >
                                    Cerrar Sesión Total
                                </button>
                            </div>
                        </div>
                    </div>
                ) : null;
            })()}

            {/* Estilos CSS adicionales */}
            <style jsx>{`
                @keyframes fade-in {
                    0% {
                        opacity: 0;
                        transform: scale(0.9);
                    }
                    100% {
                        opacity: 1;
                        transform: scale(1);
                    }
                }
                
                .animate-fade-in {
                    animation: fade-in 0.3s ease-out;
                }
            `}</style>
        </>
    );
};

export default Header;