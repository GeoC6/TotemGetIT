import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { useCart } from '../../context/CartContext';
import ProductCard from './ProductCard';
import SearchBar from './SearchBar';
import ProductOptionsModal from './ProductOptionsModal';
import OfflineService from '../../services/OfflineService';
import logo from '../../assets/logo-getit.png';

const ITEMS_PER_PAGE = 9;
const EXCLUDED_CATEGORIES = ['All', 'Expenses', 'Saleable', 'PoS'];

const ProductListWithSidebar = () => {
    const { categories, sessionData, settings } = useAppContext();
    const { addItem } = useCart();
    const navigate = useNavigate();

    const [selectedCategoryId, setSelectedCategoryId] = useState('all');
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [displayProducts, setDisplayProducts] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [isOffline, setIsOffline] = useState(!navigator.onLine);

    useEffect(() => {
        if (!sessionData || !sessionData.authenticated) {
            navigate('/login', { replace: true });
        }
    }, [sessionData, navigate]);

    useEffect(() => {
        const handleOnline = () => setIsOffline(false);
        const handleOffline = () => setIsOffline(true);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    const getFilteredCategories = useCallback(() => {
        if (!categories || !Array.isArray(categories)) {
            return [];
        }

        return categories.filter(category => {
            const nameMatch = !EXCLUDED_CATEGORIES.some(excluded =>
                category.name && category.name.toLowerCase().includes(excluded.toLowerCase())
            );

            const idMatch = !EXCLUDED_CATEGORIES.some(excluded =>
                category.id && category.id.toString().toLowerCase().includes(excluded.toLowerCase())
            );

            return nameMatch && idMatch;
        });
    }, [categories]);

    const products = useMemo(() => {
        let loadedProducts = [];

        if (sessionData && sessionData.products && Array.isArray(sessionData.products)) {
            loadedProducts = sessionData.products.filter(product => product.is_totem);
        } else if (isOffline) {
            loadedProducts = OfflineService.getProducts().filter(product => product.is_totem);
        } else {
            loadedProducts = [];
        }

        return loadedProducts;
    }, [sessionData, isOffline]);

    const filterProducts = useCallback(() => {
        setLoading(true);

        try {
            const filtered = products.filter(product => {
                const matchesCategory = selectedCategoryId === 'all' || product.category_id === parseInt(selectedCategoryId);
                const matchesSearch = !searchQuery ||
                    (product.name && product.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
                    (product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase()));

                return matchesCategory && matchesSearch;
            });

            setFilteredProducts(filtered);
            setTotalPages(Math.ceil(filtered.length / ITEMS_PER_PAGE));
            setCurrentPage(1);
        } catch (error) {
            console.error('Error al filtrar productos:', error);
            setFilteredProducts([]);
            setTotalPages(1);
        } finally {
            setLoading(false);
        }
    }, [selectedCategoryId, searchQuery, products]);

    useEffect(() => {
        filterProducts();
    }, [filterProducts]);

    useEffect(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        const end = start + ITEMS_PER_PAGE;
        setDisplayProducts(filteredProducts.slice(start, end));
    }, [currentPage, filteredProducts]);

    const handleSearchChange = (query) => {
        setSearchQuery(query);
    };

    const handleCategoryClick = (categoryId) => {
        setSelectedCategoryId(categoryId);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        document.querySelector('.products-grid')?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleAddToCart = (product) => {
        if (product.custom_attributes && product.custom_attributes.length > 0) {
            setSelectedProduct(product);
        } else {
            addItem(product);
        }
    };

    const handleModalSubmit = (selectedQuantities, totalPrice, attributesDescription) => {
        addItem({
            ...selectedProduct,
            price: totalPrice,
            customDescription: attributesDescription,
            selectedAttributes: selectedQuantities,
            id: `${selectedProduct.id}-custom-${Date.now()}`,
            hasOptions: true
        });
        setSelectedProduct(null);
        navigate('/');
    };

    const handleModalClose = () => {
        setSelectedProduct(null);
    };

    const getCategoryIcon = (categoryName) => {
        const name = categoryName.toLowerCase();

        if (name.includes('café y chocolate') || name.includes('chocolate')) {
            return (
                <svg viewBox="0 0 24 24" fill="none" className="w-12 h-12">
                    <path d="M8 3c-2.4 0-4.2 1.2-4.2 2.4v1.2c0 1.2 1.8 2.4 4.2 2.4s4.2-1.2 4.2-2.4V5.4C12.2 4.2 10.4 3 8 3z" fill="currentColor" opacity="0.3" />
                    <ellipse cx="8" cy="4.8" rx="4.2" ry="1.2" fill="currentColor" />
                    <path d="M3.8 4.8v7.2c0 1.2 1.8 2.4 4.2 2.4s4.2-1.2 4.2-2.4V4.8" stroke="currentColor" strokeWidth="1.5" fill="none" />
                    <path d="M12.2 7.2c1.2 0 2.4.6 2.4 1.8s-1.2 1.8-2.4 1.8" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                </svg>
            );
        } else if (name.includes('café')) {
            return (
                <svg viewBox="0 0 24 24" fill="none" className="w-12 h-12">
                    <path d="M6 6h12v6c0 1.8-1.2 3-3 3H9c-1.8 0-3-1.2-3-3V6z" fill="currentColor" opacity="0.3" />
                    <rect x="6" y="6" width="12" height="7.2" rx="1.2" stroke="currentColor" strokeWidth="1.5" fill="none" />
                    <path d="M18 8.4h1.2c.9 0 1.8.6 1.8 1.5s-.9 1.5-1.8 1.5H18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M8.4 3.6c0-.6.3-1.2.9-1.2m1.5 1.2c0-.6.3-1.2.9-1.2m1.5 1.2c0-.6.3-1.2.9-1.2" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
                    <path d="M7.5 15h7.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
            );
        } else if (name.includes('marraqueta')) {
            return (
                <svg viewBox="0 0 24 24" fill="none" className="w-12 h-12">
                    <ellipse cx="12" cy="12" rx="8.25" ry="5.25" fill="currentColor" opacity="0.3" />
                    <ellipse cx="12" cy="12" rx="8.25" ry="5.25" stroke="currentColor" strokeWidth="1.25" />
                    <line x1="12" y1="6.75" x2="12" y2="17.25" stroke="currentColor" strokeWidth="1.25" />
                </svg>
            );
        } else if (name.includes('completo')) {
            return (
                <svg viewBox="0 0 24 24" fill="none" className="w-12 h-12">
                    <ellipse cx="12" cy="13.125" rx="7.5" ry="3" fill="currentColor" opacity="0.3" />
                    <path d="M5.25 10.5c0-1.125 1.5-1.875 3-1.875h7.5c1.5 0 3 .75 3 1.875v.75h-13.5v-.75z" fill="currentColor" opacity="0.5" />
                    <rect x="5.25" y="11.25" width="13.5" height="1.125" fill="#FF6347" />
                    <rect x="5.25" y="12.375" width="13.5" height="1.125" fill="#90EE90" />
                    <path d="M5.25 13.5h13.5c0 1.5-1.5 2.625-3 2.625h-7.5c-1.5 0-3-1.125-3-2.625z" fill="currentColor" opacity="0.3" />
                </svg>
            );
        } else if (name.includes('bebida') || name.includes('frías')) {
            return (
                <svg viewBox="0 0 24 24" fill="none" className="w-12 h-12">
                    <rect x="6.75" y="4.5" width="10.5" height="15" rx="1.125" fill="currentColor" opacity="0.3" />
                    <rect x="6.75" y="4.5" width="10.5" height="15" rx="1.125" stroke="currentColor" strokeWidth="1.25" />
                    <path d="M6.75 8.25h10.5" stroke="currentColor" strokeWidth="1.25" />
                    <rect x="8.25" y="9.75" width="1.5" height="3" rx=".375" fill="white" opacity="0.6" />
                    <rect x="11.25" y="10.5" width="1.5" height="2.25" rx=".375" fill="white" opacity="0.6" />
                </svg>
            );
        } else if (name.includes('sandwich')) {
            return (
                <svg viewBox="0 0 24 24" fill="none" className="w-12 h-12">
                    <path d="M4.5 8.25c0-.75.75-1.5 1.5-1.5h12c.75 0 1.5.75 1.5 1.5v1.5h-15v-1.5z" fill="#D2691E" />
                    <rect x="4.5" y="9.75" width="15" height="1.125" fill="#90EE90" />
                    <rect x="4.5" y="10.875" width="15" height="1.5" fill="#FF6347" />
                    <rect x="4.5" y="12.375" width="15" height="1.125" fill="#FFE4B5" />
                    <path d="M4.5 13.5h15v1.5c0 .75-.75 1.5-1.5 1.5H6c-.75 0-1.5-.75-1.5-1.5v-1.5z" fill="#D2691E" />
                </svg>
            );
        }

        return (
            <svg viewBox="0 0 24 24" fill="none" className="w-12 h-12">
                <rect x="4.5" y="7.5" width="15" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
                <path d="M7.5 4.5v3m9-3v3" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            </svg>
        );
    };

    if (!sessionData || !sessionData.authenticated) {
        return null;
    }

    const currentCategory = selectedCategoryId === 'all'
        ? { name: 'Todos los productos' }
        : getFilteredCategories().find(cat => cat.id === parseInt(selectedCategoryId)) || { name: 'Productos' };

    const filteredCategories = getFilteredCategories();

    return (
        <div className="flex h-screen overflow-hidden bg-gray-50">
            <div
                className="w-[320px] flex-shrink-0 shadow-2xl flex flex-col"
                style={{ backgroundColor: '#0E8164' }}
            >
                <div className="p-6 border-b border-green-800" style={{ backgroundColor: '#0a6b52' }}>
                    <img
                        src={logo}
                        alt="GetIT"
                        className="h-28 w-auto mx-auto mb-4"
                    />
                    <h2 className="text-2xl font-bold text-white text-center">Categorías</h2>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    <button
                        onClick={() => handleCategoryClick('all')}
                        className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all duration-300 ${selectedCategoryId === 'all'
                            ? 'bg-white text-green-700 shadow-xl transform scale-105'
                            : 'bg-green-700 hover:bg-green-600 text-white shadow-md hover:shadow-xl'
                            }`}
                        style={{
                            border: selectedCategoryId === 'all' ? '3px solid rgba(14, 129, 100, 0.3)' : 'none'
                        }}
                    >
                        <div className="flex-shrink-0">
                            <svg viewBox="0 0 24 24" fill="none" className="w-12 h-12">
                                <rect x="3" y="3" width="7" height="7" rx="1.5" fill="currentColor" opacity="0.7" />
                                <rect x="14" y="3" width="7" height="7" rx="1.5" fill="currentColor" opacity="0.5" />
                                <rect x="3" y="14" width="7" height="7" rx="1.5" fill="currentColor" opacity="0.3" />
                                <rect x="14" y="14" width="7" height="7" rx="1.5" fill="currentColor" opacity="0.9" />
                            </svg>
                        </div>
                        <span className="font-bold text-lg flex-1 text-left">Todos</span>
                    </button>

                    {filteredCategories.map((category, index) => (
                        <button
                            key={category.id}
                            onClick={() => handleCategoryClick(category.id)}
                            className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all duration-300 animate-slide-in ${selectedCategoryId === category.id
                                ? 'bg-white text-green-700 shadow-xl transform scale-105'
                                : 'bg-green-700 hover:bg-green-600 text-white shadow-md hover:shadow-xl'
                                }`}
                            style={{
                                animationDelay: `${index * 0.05}s`,
                                border: selectedCategoryId === category.id ? '3px solid rgba(14, 129, 100, 0.3)' : 'none'
                            }}
                        >
                            <div className="flex-shrink-0">
                                {getCategoryIcon(category.name)}
                            </div>
                            <span className="font-bold text-lg flex-1 text-left">{category.name}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex-1 flex flex-col overflow-hidden" style={{
                background: 'linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%)'
            }}>
                <div
                    className="shadow-xl"
                    style={{
                        backgroundColor: '#0E8164',
                        padding: '3rem 1.5rem'
                    }}
                >
                    <div className="max-w-7xl mx-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h1 className="text-4xl font-bold text-white">
                                {currentCategory.name}
                            </h1>
                        </div>

                        <SearchBar
                            onSearch={handleSearchChange}
                            placeholder="Buscar productos..."
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8" style={{
                    backgroundColor: '#f5f5f5',
                    position: 'relative'
                }}>
                    <div style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: '200px',
                        background: 'linear-gradient(to bottom, rgba(245, 245, 245, 0) 0%, rgba(14, 129, 100, 0.08) 100%)',
                        pointerEvents: 'none',
                        zIndex: 0
                    }}></div>
                    <div className="max-w-7xl mx-auto" style={{ position: 'relative', zIndex: 1 }}>
                        {loading ? (
                            <div className="flex items-center justify-center h-64">
                                <div className="animate-spin rounded-full h-14 w-14 border-b-4" style={{ borderColor: settings.button_color }}></div>
                            </div>
                        ) : displayProducts.length === 0 && products.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-64 text-center">
                                <svg className="w-24 h-24 text-gray-300 mb-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                </svg>
                                <h3 className="text-2xl font-medium text-gray-900 mb-2">
                                    No hay productos disponibles
                                </h3>
                                <p className="text-lg text-gray-600">
                                    {isOffline
                                        ? 'Conéctate para cargar los productos desde el servidor.'
                                        : 'Intenta cambiar tu búsqueda o seleccionar otra categoría.'}
                                </p>
                            </div>
                        ) : filteredProducts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-64 text-center">
                                <svg className="w-24 h-24 text-gray-300 mb-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <h3 className="text-2xl font-medium text-gray-900 mb-2">No se encontraron productos</h3>
                                <p className="text-lg text-gray-600">
                                    Intenta cambiar tu búsqueda
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="products-grid">
                                    <div className="grid grid-cols-3 gap-6">
                                        {displayProducts.map((product, index) => (
                                            <div
                                                key={product.id}
                                                className="animate-fade-in-up"
                                                style={{ animationDelay: `${index * 0.05}s` }}
                                            >
                                                <ProductCard
                                                    product={product}
                                                    onAddToCart={handleAddToCart}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {totalPages > 1 && (
                                    <div className="mt-12 flex justify-center">
                                        <nav className="flex items-center space-x-2">
                                            <button
                                                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                                                disabled={currentPage === 1}
                                                className="px-6 py-3 text-lg rounded-xl border-2 border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 font-medium"
                                            >
                                                Anterior
                                            </button>

                                            <div className="flex items-center space-x-2">
                                                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                                                    let pageNum;
                                                    if (totalPages <= 5) {
                                                        pageNum = i + 1;
                                                    } else if (currentPage <= 3) {
                                                        pageNum = i + 1;
                                                    } else if (currentPage >= totalPages - 2) {
                                                        pageNum = totalPages - 4 + i;
                                                    } else {
                                                        pageNum = currentPage - 2 + i;
                                                    }

                                                    return (
                                                        <button
                                                            key={pageNum}
                                                            onClick={() => handlePageChange(pageNum)}
                                                            className={`w-14 h-14 flex items-center justify-center rounded-xl transition-all duration-200 font-bold text-lg ${currentPage === pageNum
                                                                ? 'text-white shadow-xl transform scale-105'
                                                                : 'border-2 border-gray-300 text-gray-700 hover:bg-gray-50'
                                                                }`}
                                                            style={{
                                                                backgroundColor: currentPage === pageNum ? settings.button_color : 'transparent'
                                                            }}
                                                        >
                                                            {pageNum}
                                                        </button>
                                                    );
                                                })}

                                                {totalPages > 5 && currentPage < totalPages - 2 && (
                                                    <>
                                                        <span className="px-2 text-gray-500 text-lg">...</span>
                                                        <button
                                                            onClick={() => handlePageChange(totalPages)}
                                                            className="w-14 h-14 flex items-center justify-center rounded-xl border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors duration-200 font-bold text-lg"
                                                        >
                                                            {totalPages}
                                                        </button>
                                                    </>
                                                )}
                                            </div>

                                            <button
                                                onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                                                disabled={currentPage === totalPages}
                                                className="px-6 py-3 text-lg rounded-xl border-2 border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 font-medium"
                                            >
                                                Siguiente
                                            </button>
                                        </nav>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

            {selectedProduct && (
                <ProductOptionsModal
                    product={selectedProduct}
                    onClose={handleModalClose}
                    onSubmit={handleModalSubmit}
                />
            )}

            <style>{`
                @keyframes fade-in-up {
                    0% {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes slide-in {
                    0% {
                        opacity: 0;
                        transform: translateX(-20px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }

                .animate-fade-in-up {
                    animation: fade-in-up 0.6s ease-out both;
                }

                .animate-slide-in {
                    animation: slide-in 0.4s ease-out both;
                }

                ::-webkit-scrollbar {
                    width: 8px;
                }

                ::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 4px;
                }

                ::-webkit-scrollbar-thumb {
                    background: #c1c1c1;
                    border-radius: 4px;
                }

                ::-webkit-scrollbar-thumb:hover {
                    background: #a1a1a1;
                }
            `}</style>
        </div>
    );
};

export default ProductListWithSidebar;