import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import logo from '../../assets/logo-getit.png';
import logoPosgo from '../../assets/logo-posgo.png';
import tarjetaImg from '../../assets/tarjeta.png';

const PaymentMethodScreen = () => {
    const { total } = useCart();
    const navigate = useNavigate();
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => setVisible(true), 50);
        return () => clearTimeout(t);
    }, []);

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f5f5f5' }}>

            {/* Header — igual que CategorySelectionScreen */}
            <div style={{
                background: 'white',
                padding: '1.5rem',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
                position: 'relative'
            }}>
                <img src={logo} alt="GetIT" style={{ height: '100px', width: 'auto' }} />
                <div style={{ position: 'absolute', right: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <img src={logoPosgo} alt="PosGo" style={{ height: '80px', width: 'auto' }} />
                    <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#db2113', fontFamily: 'Quicksand, sans-serif' }}>PosGo.cl</span>
                </div>
            </div>

            {/* Contenido */}
            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '3rem 4rem',
                gap: '3rem'
            }}>
                {/* Título y monto */}
                <div style={{
                    textAlign: 'center',
                    opacity: visible ? 1 : 0,
                    transform: visible ? 'translateY(0)' : 'translateY(-30px)',
                    transition: 'opacity 0.5s ease, transform 0.5s ease'
                }}>
                    <h1 style={{
                        fontFamily: "'Montserrat', sans-serif",
                        fontSize: '5rem',
                        fontWeight: 900,
                        color: '#0E8164',
                        margin: '0 0 1rem 0',
                        lineHeight: 1.1
                    }}>
                        Tu Orden Total
                    </h1>
                    <p style={{
                        fontSize: '4rem',
                        fontWeight: 800,
                        color: '#1a1a1a',
                        margin: 0
                    }}>
                        ${total.toLocaleString()}
                    </p>
                </div>

                {/* Card grande — ocupa el ancho disponible */}
                <button
                    onClick={() => navigate('/operate-card')}
                    style={{
                        background: 'white',
                        border: '4px solid transparent',
                        borderRadius: '28px',
                        padding: '4rem 0',
                        cursor: 'pointer',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                        transition: 'all 0.2s ease, opacity 0.6s ease 0.2s, transform 0.6s ease 0.2s',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '2.5rem',
                        width: '100%',
                        maxWidth: '700px',
                        opacity: visible ? 1 : 0,
                        transform: visible ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.95)'
                    }}
                    onMouseEnter={e => {
                        e.currentTarget.style.borderColor = '#0E8164';
                        e.currentTarget.style.transform = 'translateY(-6px)';
                        e.currentTarget.style.boxShadow = '0 16px 40px rgba(14,129,100,0.2)';
                    }}
                    onMouseLeave={e => {
                        e.currentTarget.style.borderColor = 'transparent';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
                    }}
                >
                    <img src={tarjetaImg} alt="Tarjeta" style={{ height: '220px', width: 'auto', objectFit: 'contain' }} />
                    <span style={{ fontSize: '3.5rem', fontWeight: 800, color: '#0E8164' }}>Tarjeta</span>
                </button>
            </div>

            {/* Bottom bar fijo */}
            <div style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'white',
                padding: '1rem 2rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: '0 -4px 16px rgba(0,0,0,0.08)',
                zIndex: 40
            }}>
                <button
                    onClick={() => navigate('/payment')}
                    style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        background: '#0E8164',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
                    </svg>
                </button>

                <button
                    onClick={() => navigate('/')}
                    style={{
                        background: '#e5e7eb',
                        border: 'none',
                        borderRadius: '28px',
                        padding: '0.9rem 2rem',
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        color: '#6b7280',
                        cursor: 'pointer'
                    }}
                >
                    Volver al menú
                </button>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@900&display=swap');
            `}</style>
        </div>
    );
};

export default PaymentMethodScreen;
