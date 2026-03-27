import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAppContext } from '../../context/AppContext';
import axios from 'axios';
import getitLogo from '../../assets/logo-getit.png';
import totemPago from '../../assets/Totem-Get-it-pago.png';

const MP_URL = 'http://localhost:8001';
const COUNTDOWN_SECONDS = 15;

const OperateCardScreen = () => {
    const { total, items, clearCart } = useCart();
    const { sessionData, settings } = useAppContext();
    const navigate = useNavigate();

    const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
    const [showErrorModal, setShowErrorModal] = useState(false);
    const [errorModalType, setErrorModalType] = useState('error');
    const [errorModalMessage, setErrorModalMessage] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    const PAYMENT_SESSION_KEY = `payment_session_${sessionData?.session_id || 'default'}`;

    const processRef = useRef(false);
    const navigationRef = useRef(false);
    const intentIdRef = useRef(null);
    const secondsLeftRef = useRef(COUNTDOWN_SECONDS);
    const countdownRef = useRef(null);
    const cancelledRef = useRef(false);
    const pollRef = useRef(null);

    useEffect(() => {
        return () => {
            sessionStorage.removeItem(PAYMENT_SESSION_KEY + '_started');
            sessionStorage.removeItem(PAYMENT_SESSION_KEY + '_completed');
            if (countdownRef.current) clearInterval(countdownRef.current);
            if (pollRef.current) clearInterval(pollRef.current);
        };
    }, [PAYMENT_SESSION_KEY]);

    const showError = useCallback((type, message) => {
        if (countdownRef.current) { clearInterval(countdownRef.current); countdownRef.current = null; }
        if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
        setErrorModalType(type);
        setErrorModalMessage(message);
        setShowErrorModal(true);
        setIsProcessing(false);
    }, []);

    const cancelPayment = useCallback(async (intentId) => {
        if (!intentId) return;
        try {
            await axios.post(`${MP_URL}/mp_cancel/${intentId}`, {}, { timeout: 5000 });
        } catch (e) {
            console.warn('Error al cancelar en MP:', e.message);
        }
    }, []);

    const handlePayment = useCallback(async () => {
        if (processRef.current || navigationRef.current) return;
        if (sessionStorage.getItem(PAYMENT_SESSION_KEY + '_completed') === 'true') return;

        processRef.current = true;
        cancelledRef.current = false;
        sessionStorage.setItem(PAYMENT_SESSION_KEY + '_started', 'true');
        setIsProcessing(true);

        secondsLeftRef.current = COUNTDOWN_SECONDS;
        setSecondsLeft(COUNTDOWN_SECONDS);

        const ticket = Math.floor(Math.random() * 90000) + 10000;
        const customerWhatsapp = sessionStorage.getItem('customer_whatsapp');
        const amount = Math.round(total);

        // Paso 1: Iniciar pago en MP
        let intentId;
        try {
            const mpRes = await axios.post(`${MP_URL}/mp_pay`, {
                amount: String(amount),
                reference: `POS-${ticket}`
            }, { timeout: 10000 });

            intentId = mpRes.data?.id;
            if (!intentId) throw new Error('MP no retornó ID de orden');
            intentIdRef.current = intentId;
            console.log('MP orden creada:', intentId);
        } catch (err) {
            console.error('Error iniciando MP:', err.message);
            showError('error', 'No se pudo conectar con el terminal de pago. Intente nuevamente.');
            processRef.current = false;
            return;
        }

        // Paso 2: Countdown de 15 segundos
        countdownRef.current = setInterval(() => {
            secondsLeftRef.current -= 1;
            setSecondsLeft(secondsLeftRef.current);

            if (secondsLeftRef.current <= 0) {
                clearInterval(countdownRef.current);
                countdownRef.current = null;
                if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
                if (!cancelledRef.current && !navigationRef.current) {
                    cancelledRef.current = true;
                    cancelPayment(intentIdRef.current);
                    showError('timeout', 'Tiempo de espera agotado. No se detectó ningún pago en el terminal.');
                }
            }
        }, 1000);

        // Paso 3: Polling de estado MP
        pollRef.current = setInterval(async () => {
            if (cancelledRef.current || navigationRef.current) {
                clearInterval(pollRef.current);
                pollRef.current = null;
                return;
            }

            try {
                const statusRes = await axios.get(`${MP_URL}/mp_status/${intentId}`, { timeout: 5000 });
                const status = statusRes.data?.status;
                console.log('MP status:', status);

                if (status === 'processed') {
                    clearInterval(pollRef.current); pollRef.current = null;
                    if (countdownRef.current) { clearInterval(countdownRef.current); countdownRef.current = null; }
                    if (cancelledRef.current || navigationRef.current) return;

                    // Paso 4: Crear orden en proxy
                    await doCreateOrder(intentId, ticket, customerWhatsapp, amount);

                } else if (status === 'canceled' || status === 'cancelled' || status === 'expired') {
                    clearInterval(pollRef.current); pollRef.current = null;
                    if (countdownRef.current) { clearInterval(countdownRef.current); countdownRef.current = null; }
                    if (!cancelledRef.current) {
                        cancelledRef.current = true;
                        showError('error', 'El pago fue cancelado en el terminal. Puede intentarlo nuevamente.');
                    }
                }
            } catch (e) {
                console.warn('Error polling MP:', e.message);
            }
        }, 1500);

        async function doCreateOrder(intentId, ticket, customerWhatsapp, amount) {
            const products = items.map((item) => {
                const itemId = String(item.id);
                const productId = itemId.includes('-') ? itemId.split('-')[0] : itemId;
                const basePrice = item.base_price || item.price;
                const qty = parseInt(item.quantity);
                const price = parseFloat(basePrice);

                const productData = {
                    product_id: parseInt(productId),
                    name: item.name,
                    price: price,
                    price_subtotal: price * qty,
                    qty: qty,
                    customization: item.customDescription || '',
                };

                if (item.selectedAttributes && Object.keys(item.selectedAttributes).length > 0) {
                    productData.selected_attributes = JSON.stringify(item.selectedAttributes);
                }
                return productData;
            });

            const orderBody = {
                session_id: parseInt(sessionData.session_id),
                amount: amount,
                ticket: ticket,
                intent_id: intentId,
                whatsapp_number: customerWhatsapp || null,
                session_data: {
                    company_data: {
                        name: sessionData.company_data?.name || 'AUTOSERVICIO',
                        vat: sessionData.company_data?.vat || '79861120-8',
                        street: sessionData.company_data?.street || 'N/A',
                        city: sessionData.company_data?.city || 'N/A',
                        turn: sessionData.company_data?.turn || 'COMERCIO',
                        acteco: sessionData.company_data?.acteco || '471100'
                    }
                },
                orders: [{
                    products: products,
                    payment: [{ id: 1 }]
                }]
            };

            try {
                const apiUrl = settings?.apiUrl || 'http://localhost:9000';
                const response = await axios.post(`${apiUrl}/api/autoservicio/create-order`, orderBody, {
                    timeout: 60000,
                    headers: { 'Content-Type': 'application/json' }
                });

                if (!response.data.success) {
                    throw new Error(response.data.error || 'Error desconocido');
                }

                sessionStorage.setItem(PAYMENT_SESSION_KEY + '_completed', 'true');
                navigationRef.current = true;
                clearCart();
                navigate('/thank-you', { replace: true });

            } catch (err) {
                console.error('Error creando orden:', err);
                cancelledRef.current = true;
                showError('error', err.response?.data?.error || err.message || 'Error al registrar la orden.');
            }
        }

    }, [total, items, sessionData, settings, clearCart, navigate,
        PAYMENT_SESSION_KEY, showError, cancelPayment]);

    useEffect(() => {
        const alreadyStarted = sessionStorage.getItem(PAYMENT_SESSION_KEY + '_started') === 'true';
        const alreadyCompleted = sessionStorage.getItem(PAYMENT_SESSION_KEY + '_completed') === 'true';
        if (alreadyCompleted || alreadyStarted || processRef.current) return;

        const timer = setTimeout(() => {
            if (!processRef.current) handlePayment();
        }, 300);

        return () => clearTimeout(timer);
    }, [PAYMENT_SESSION_KEY, handlePayment]);

    const handleModalClose = () => {
        setShowErrorModal(false);
        navigate('/payment-method');
    };

    return (
        <div style={{
            minHeight: '100vh',
            backgroundColor: '#f0f0f0',
            display: 'flex',
            flexDirection: 'column'
        }}>
            {/* Header */}
            <div style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
                position: 'relative'
            }}>
                <button
                    onClick={() => !isProcessing && navigate('/payment-method')}
                    disabled={isProcessing}
                    style={{
                        position: 'absolute',
                        left: '1.5rem',
                        background: 'none',
                        border: 'none',
                        cursor: isProcessing ? 'not-allowed' : 'pointer',
                        opacity: isProcessing ? 0.3 : 0.7,
                        padding: '0.5rem'
                    }}
                >
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
                    </svg>
                </button>

                <img src={getitLogo} alt="GetIT" style={{ height: '100px', width: 'auto' }} />
            </div>

            {/* Content */}
            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '3rem 4rem',
                gap: '3rem'
            }}>
                {/* Monto */}
                <div style={{
                    backgroundColor: 'white',
                    borderRadius: '20px',
                    padding: '1.5rem 5rem',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
                    textAlign: 'center'
                }}>
                    <div style={{ fontSize: '1.5rem', color: '#888', marginBottom: '0.5rem', fontWeight: '600' }}>
                        Total a pagar
                    </div>
                    <div style={{ fontSize: '4.5rem', fontWeight: '900', color: '#1a1a1a', lineHeight: 1 }}>
                        ${total.toLocaleString()}
                    </div>
                </div>

                {/* Imagen totem + texto superpuesto */}
                <div style={{ position: 'relative', display: 'inline-block' }}>
                    <img
                        src={totemPago}
                        alt="Inserte su tarjeta"
                        style={{
                            maxHeight: '1100px',
                            width: 'auto',
                            objectFit: 'contain',
                            display: 'block'
                        }}
                    />

                    {/* Instrucción sobre zona transparente inferior */}
                    <div style={{
                        position: 'absolute',
                        bottom: '2rem',
                        left: 0,
                        right: 0,
                        textAlign: 'center'
                    }}>
                        <p style={{
                            fontFamily: "'Montserrat', sans-serif",
                            fontSize: '3rem',
                            fontWeight: '900',
                            color: '#0E8164',
                            margin: 0,
                            lineHeight: '1.3'
                        }}>
                            Inserte su tarjeta<br />y siga las instrucciones.
                        </p>

                        {/* Countdown */}
                        {isProcessing && (
                            <div style={{
                                marginTop: '1rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.75rem',
                                color: secondsLeft <= 5 ? '#dc2626' : '#555'
                            }}>
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12,1A11,11 0 0,0 1,12A11,11 0 0,0 12,23A11,11 0 0,0 23,12A11,11 0 0,0 12,1M12,21A9,9 0 0,1 3,12A9,9 0 0,1 12,3A9,9 0 0,1 21,12A9,9 0 0,1 12,21M12.5,7H11V13L16.25,16.15L17,14.92L12.5,12.25V7Z" />
                                </svg>
                                <span style={{ fontSize: '2rem', fontWeight: '700' }}>
                                    {secondsLeft}s restantes
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal de error flotante */}
            {showErrorModal && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    backgroundColor: 'rgba(0,0,0,0.65)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 9999,
                    padding: '2rem'
                }}>
                    <div style={{
                        background: 'white',
                        borderRadius: '28px',
                        padding: '4rem 3rem',
                        maxWidth: '640px',
                        width: '100%',
                        textAlign: 'center',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
                    }}>
                        {/* Icono */}
                        <div style={{
                            width: '120px',
                            height: '120px',
                            borderRadius: '50%',
                            background: errorModalType === 'timeout'
                                ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                                : 'linear-gradient(135deg, #ef4444, #dc2626)',
                            margin: '0 auto 2rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            {errorModalType === 'timeout' ? (
                                <svg width="60" height="60" viewBox="0 0 24 24" fill="white">
                                    <path d="M12,1A11,11 0 0,0 1,12A11,11 0 0,0 12,23A11,11 0 0,0 23,12A11,11 0 0,0 12,1M12,21A9,9 0 0,1 3,12A9,9 0 0,1 12,3A9,9 0 0,1 21,12A9,9 0 0,1 12,21M12.5,7H11V13L16.25,16.15L17,14.92L12.5,12.25V7Z" />
                                </svg>
                            ) : (
                                <svg width="60" height="60" viewBox="0 0 24 24" fill="white">
                                    <path d="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z" />
                                </svg>
                            )}
                        </div>

                        <h2 style={{
                            fontFamily: "'Montserrat', sans-serif",
                            fontSize: '3rem',
                            fontWeight: '900',
                            color: '#1f2937',
                            marginBottom: '1rem'
                        }}>
                            {errorModalType === 'timeout' ? 'Tiempo Agotado' : 'Error en el Pago'}
                        </h2>

                        <p style={{
                            fontSize: '1.6rem',
                            color: '#6b7280',
                            marginBottom: '2.5rem',
                            lineHeight: '1.5'
                        }}>
                            {errorModalMessage}
                        </p>

                        <button
                            onClick={handleModalClose}
                            style={{
                                width: '100%',
                                padding: '1.5rem',
                                background: '#0E8164',
                                color: 'white',
                                border: 'none',
                                borderRadius: '16px',
                                fontSize: '1.75rem',
                                fontWeight: '700',
                                cursor: 'pointer'
                            }}
                        >
                            Volver e Intentar Nuevamente
                        </button>
                    </div>
                </div>
            )}
            <style>{`@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@900&display=swap');`}</style>
        </div>
    );
};

export default OperateCardScreen;
