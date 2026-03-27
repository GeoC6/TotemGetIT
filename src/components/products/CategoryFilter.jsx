import React from 'react';
import { useAppContext } from '../../context/AppContext';

const CategoryFilter = ({ categories, selectedCategory, onCategoryChange }) => {
    const { settings } = useAppContext();

    // Un único icono para todas las categorías
    const getCategoryIcon = () => (
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
            <path
                fillRule="evenodd"
                d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                clipRule="evenodd"
            />
        </svg>
    );

    return (
        <div
            className="w-64 h-full overflow-y-auto border-r border-gray-200 shadow-lg"
            style={{ backgroundColor: settings.box_color }}
        >
            {/* Header del sidebar */}
            <div
                className="p-6 border-b border-gray-200"
                style={{ backgroundColor: settings.card_color }}
            >
                <h2 className="text-xl font-bold text-gray-900">Categorías</h2>
                <p className="text-sm text-gray-600 mt-1">Selecciona una categoría</p>
            </div>

            {/* Lista de categorías */}
            <div className="p-4 space-y-2">
                {categories.map((category, index) => {
                    const isSelected = selectedCategory === category.id;

                    return (
                        <button
                            key={category.id}
                            onClick={() => onCategoryChange(category.id)}
                            className={`
                                w-full flex items-center p-4 rounded-xl text-left
                                transform transition-all duration-200
                                hover:scale-105 hover:shadow-lg
                                focus:outline-none focus:ring-2 focus:ring-offset-2
                                ${isSelected ? 'shadow-md' : 'hover:shadow-md'}
                                animate-slide-in-left
                            `}
                            style={{
                                backgroundColor: isSelected ? settings.button_color : settings.card_color,
                                color: isSelected ? 'white' : '#374151',
                                focusRingColor: settings.button_color,
                                animationDelay: `${index * 0.1}s`
                            }}
                        >
                            {/* Icono de la categoría */}
                            <div className={`mr-4 transition-transform duration-200 ${isSelected ? 'scale-110' : ''}`}>
                                {getCategoryIcon()}
                            </div>

                            {/* Texto de la categoría */}
                            <div className="flex-1">
                                <span className="font-medium text-lg block">
                                    {category.name}
                                </span>
                                {category.name !== 'Todos los productos' && (
                                    <span className={`text-sm ${isSelected ? 'text-white opacity-80' : 'text-gray-500'}`}>
                                        Ver productos
                                    </span>
                                )}
                            </div>

                            {/* Indicador de selección */}
                            {isSelected && (
                                <div className="ml-2">
                                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path
                                            fillRule="evenodd"
                                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Footer del sidebar */}
            <div className="p-4 border-t border-gray-200 mt-4">
                <div className="text-center">
                    <p className="text-xs text-gray-500">
                        {categories.length} categorías disponibles
                    </p>
                </div>
            </div>

            {/* Estilos CSS adicionales */}
            <style jsx>{`
                @keyframes slide-in-left {
                    0% {
                        opacity: 0;
                        transform: translateX(-20px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                
                .animate-slide-in-left {
                    animation: slide-in-left 0.5s ease-out both;
                }
            `}</style>
        </div>
    );
};

export default CategoryFilter;
