import React from 'react';
import { createPortal } from 'react-dom';
import logo from '../../assets/logo-getit.png';
import logoPosgo from '../../assets/logo-posgo.png';

const ProductSuggestionsModal = ({
    product,
    suggestedCombo,
    onSelectProduct,
    onSelectCombo,
    onClose
}) => {
    console.log('═══════════════════════════════════════════════');
    console.log('ProductSuggestionsModal: Renderizando');
    console.log('Producto:', product.name);
    console.log('Combo:', suggestedCombo.name);
    console.log('Productos en combo:', suggestedCombo.products?.length || 0);
    suggestedCombo.products?.forEach((p, i) => {
        console.log(`  ${i + 1}. ${p.name} - Tiene imagen:`, !!p.image_base64);
    });
    console.log('═══════════════════════════════════════════════');

    const formatPrice = (price) => {
        return `$${Math.round(price).toLocaleString('es-CL')}`;
    };

    const getMimeType = (b64) => b64?.startsWith('iVBOR') ? 'image/png' : 'image/jpeg';

    const getImageSrc = (prod) => {
        if (prod.image_base64) {
            console.log('getImageSrc: Usando base64 para', prod.name);
            return `data:${getMimeType(prod.image_base64)};base64,${prod.image_base64}`;
        }
        if (prod.id) {
            console.log('getImageSrc: Usando URL para producto ID', prod.id);
            return `http://localhost:9000/images/products/${prod.id}`;
        }
        console.log('getImageSrc: No hay imagen para', prod.name);
        return null;
    };

    const productImage = getImageSrc(product);
    const discountPercent = Math.round(suggestedCombo.discount_percent);
    const comboProducts = suggestedCombo.products || [];

    const modalContent = (
        <div className="suggestions-fullscreen">
            <div className="suggestions-header">
                <img src={logo} alt="GetIT" className="suggestions-logo" />
                <div className="suggestions-posgo">
                    <img src={logoPosgo} alt="PosGo" className="suggestions-posgo-logo" />
                    <span className="suggestions-posgo-text">PosGo.cl</span>
                </div>
            </div>

            <div className="suggestions-body">
                <div className="product-main-section" onClick={onSelectProduct}>
                    <h2 className="product-main-title">{product.name}</h2>

                    <div className="product-main-card">
                        <div className="product-price-top">
                            {formatPrice(product.price)}
                        </div>

                        {productImage && (
                            <div className="product-image-wrapper">
                                <img
                                    src={productImage}
                                    alt={product.name}
                                    className="product-main-image"
                                />
                            </div>
                        )}

                        <div className="product-name-bottom">
                            {product.name}
                        </div>
                    </div>
                </div>

                <div className="combo-section">
                    <h3 className="combo-section-title">EN COMBO</h3>

                    <div className="combo-options">
                        <div className="combo-option" onClick={onSelectCombo}>
                            <div className="combo-discount-badge">
                                -{discountPercent}%
                            </div>

                            <div className="combo-price">
                                {formatPrice(suggestedCombo.combo_price)}
                            </div>

                            <div className="combo-images-container">
                                {comboProducts.length > 0 && (
                                    <div className="combo-images-stacked">
                                        {comboProducts.map((prod, index) => {
                                            const imgSrc = getImageSrc(prod);
                                            if (!imgSrc) return null;

                                            return (
                                                <img
                                                    key={index}
                                                    src={imgSrc}
                                                    alt={prod.name}
                                                    className="combo-product-image"
                                                />
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            <div className="combo-description">
                                {comboProducts.map(p => p.name).join(' + ')}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="suggestions-footer">
                <button className="btn-back" onClick={onClose}>
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                        <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Volver al menú
                </button>

                <button className="btn-checkout" onClick={onSelectCombo}>
                    ir a pagar
                </button>
            </div>

            <style>{`
                * {
                    box-sizing: border-box;
                }

                .suggestions-fullscreen {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: #f5f5f5;
                    z-index: 9999;
                    display: flex;
                    flex-direction: column;
                    animation: slideIn 0.3s ease;
                }

                @keyframes slideIn {
                    from {
                        opacity: 0;
                    }
                    to {
                        opacity: 1;
                    }
                }

                .suggestions-header {
                    background: white;
                    padding: 1.5rem;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.07);
                    flex-shrink: 0;
                    position: relative;
                }

                .suggestions-logo {
                    height: 100px;
                    width: auto;
                }

                .suggestions-posgo {
                    position: absolute;
                    right: 1.5rem;
                    display: flex;
                    align-items: center;
                    gap: 0.4rem;
                }

                .suggestions-posgo-logo {
                    height: 80px;
                    width: auto;
                }

                .suggestions-posgo-text {
                    font-size: 1.5rem;
                    font-weight: 700;
                    color: #db2113;
                    font-family: Quicksand, sans-serif;
                }

                .suggestions-body {
                    flex: 1;
                    overflow-y: auto;
                    padding: 2rem 3rem;
                }

                .product-main-section {
                    max-width: 600px;
                    margin: 0 auto 3rem;
                    cursor: pointer;
                }

                .product-main-title {
                    font-size: 3rem;
                    font-weight: 900;
                    color: #0E8164;
                    text-align: center;
                    margin: 0 0 2rem 0;
                    line-height: 1.2;
                }

                .product-main-card {
                    background: white;
                    border-radius: 20px;
                    padding: 2rem;
                    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
                    transition: all 0.3s ease;
                }

                .product-main-section:hover .product-main-card {
                    transform: translateY(-4px);
                    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
                }

                .product-price-top {
                    font-size: 2.5rem;
                    font-weight: 900;
                    color: #0E8164;
                    text-align: center;
                    margin-bottom: 1.5rem;
                }

                .product-image-wrapper {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    margin-bottom: 1.5rem;
                }

                .product-main-image {
                    width: 100%;
                    max-width: 400px;
                    height: 300px;
                    object-fit: cover;
                    border-radius: 16px;
                }

                .product-name-bottom {
                    font-size: 1.75rem;
                    font-weight: 700;
                    color: #0E8164;
                    text-align: center;
                }

                .combo-section {
                    max-width: 800px;
                    margin: 0 auto;
                }

                .combo-section-title {
                    font-size: 2.5rem;
                    font-weight: 900;
                    color: #FF9500;
                    text-align: center;
                    margin: 0 0 2rem 0;
                }

                .combo-options {
                    display: flex;
                    justify-content: center;
                    gap: 2rem;
                }

                .combo-option {
                    background: white;
                    border-radius: 20px;
                    padding: 2rem 1.5rem;
                    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
                    cursor: pointer;
                    transition: all 0.3s ease;
                    position: relative;
                    flex: 1;
                    max-width: 350px;
                }

                .combo-option:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 8px 24px rgba(255, 149, 0, 0.3);
                }

                .combo-discount-badge {
                    position: absolute;
                    top: -12px;
                    right: 20px;
                    background: #DC2626;
                    color: white;
                    padding: 8px 20px;
                    border-radius: 20px;
                    font-weight: 900;
                    font-size: 1.25rem;
                    box-shadow: 0 4px 12px rgba(220, 38, 38, 0.4);
                }

                .combo-price {
                    font-size: 2rem;
                    font-weight: 900;
                    color: #0E8164;
                    text-align: center;
                    margin-bottom: 1.5rem;
                }

                .combo-images-container {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    margin-bottom: 1.5rem;
                    height: 200px;
                }

                .combo-images-stacked {
                    position: relative;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    width: 100%;
                    height: 100%;
                }

                .combo-product-image {
                    position: absolute;
                    width: 140px;
                    height: 140px;
                    object-fit: cover;
                    border-radius: 0;
                    box-shadow: none;
                    transition: all 0.3s ease;
                    background: transparent;
                }

                .combo-product-image:first-child {
                    left: 10%;
                    z-index: 2;
                }

                .combo-product-image:last-child {
                    right: 10%;
                    z-index: 1;
                }

                .combo-option:hover .combo-product-image {
                    transform: scale(1.05);
                }

                .combo-description {
                    font-size: 1.25rem;
                    font-weight: 700;
                    color: #0E8164;
                    text-align: center;
                    line-height: 1.4;
                }

                .suggestions-footer {
                    background: white;
                    padding: 1.5rem 3rem;
                    box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.08);
                    flex-shrink: 0;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .btn-back {
                    padding: 1.25rem 2rem;
                    background: #0E8164;
                    color: white;
                    border: none;
                    border-radius: 16px;
                    font-size: 1.25rem;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }

                .btn-back:hover {
                    background: #0a6b52;
                    transform: translateY(-2px);
                    box-shadow: 0 6px 16px rgba(14, 129, 100, 0.3);
                }

                .btn-checkout {
                    padding: 1.25rem 3rem;
                    background: #f3f4f6;
                    color: #9ca3af;
                    border: none;
                    border-radius: 16px;
                    font-size: 1.25rem;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .btn-checkout:hover {
                    background: #e5e7eb;
                    transform: translateY(-2px);
                }

                @media (max-width: 768px) {
                    .suggestions-body {
                        padding: 1.5rem;
                    }

                    .product-main-title {
                        font-size: 2rem;
                    }

                    .combo-section-title {
                        font-size: 2rem;
                    }

                    .combo-options {
                        flex-direction: column;
                    }

                    .suggestions-footer {
                        flex-direction: column;
                        gap: 1rem;
                    }

                    .btn-back,
                    .btn-checkout {
                        width: 100%;
                        justify-content: center;
                    }

                    .combo-product-image:first-child {
                        left: 5%;
                    }

                    .combo-product-image:last-child {
                        right: 5%;
                    }
                }
            `}</style>
        </div>
    );

    return createPortal(modalContent, document.body);
};

export default ProductSuggestionsModal;