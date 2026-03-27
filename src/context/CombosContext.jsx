import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import CombosService from '../services/CombosService';
import { useAppContext } from './AppContext';

const CombosContext = createContext();

export const useCombos = () => useContext(CombosContext);

export const CombosProvider = ({ children }) => {
    const { sessionData } = useAppContext();
    const [showSuggestionsModal, setShowSuggestionsModal] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null);
    const [suggestedCombo, setSuggestedCombo] = useState(null);
    const [loading, setLoading] = useState(false);

    const suggestionsCache = useRef({});

    useEffect(() => {
        if (sessionData?.products?.length) {
            suggestionsCache.current = {};
            const totemProducts = sessionData.products.filter(p => p.is_totem);

            Promise.all(
                totemProducts.map(async (product) => {
                    try {
                        const result = await CombosService.getProductSuggestions(product.id);
                        if (result.success && result.hasSuggestions) {
                            const basicCombo = result.suggested_combos[0];
                            const detailResult = await CombosService.getComboDetail(basicCombo.id);
                            if (detailResult.success) {
                                suggestionsCache.current[product.id] = {
                                    ...basicCombo,
                                    image_base64: detailResult.combo.image_base64 || basicCombo.image_base64,
                                    products: detailResult.combo.products || []
                                };
                                return;
                            }
                        }
                        suggestionsCache.current[product.id] = null;
                    } catch {
                        suggestionsCache.current[product.id] = null;
                    }
                })
            );
        }
    }, [sessionData]);

    const checkSuggestions = useCallback(async (product) => {
        setLoading(true);

        try {
            if (product.id in suggestionsCache.current) {
                const cached = suggestionsCache.current[product.id];
                if (cached) {
                    setCurrentProduct(product);
                    setSuggestedCombo(cached);
                    setShowSuggestionsModal(true);
                    return true;
                }
                return false;
            }

            const result = await CombosService.getProductSuggestions(product.id);

            if (result.success && result.hasSuggestions) {
                const basicCombo = result.suggested_combos[0];
                const detailResult = await CombosService.getComboDetail(basicCombo.id);

                if (detailResult.success) {
                    const fullCombo = {
                        ...basicCombo,
                        image_base64: detailResult.combo.image_base64 || basicCombo.image_base64,
                        products: detailResult.combo.products || []
                    };

                    suggestionsCache.current[product.id] = fullCombo;

                    setCurrentProduct(product);
                    setSuggestedCombo(fullCombo);
                    setShowSuggestionsModal(true);
                    return true;
                }
                return false;
            } else {
                suggestionsCache.current[product.id] = null;
                return false;
            }
        } catch (error) {
            console.error('CombosContext ERROR:', error);
            return false;
        } finally {
            setLoading(false);
        }
    }, []);

    const closeSuggestionsModal = useCallback(() => {
        setShowSuggestionsModal(false);
        setCurrentProduct(null);
        setSuggestedCombo(null);
    }, []);

    const value = {
        showSuggestionsModal,
        currentProduct,
        suggestedCombo,
        loading,
        checkSuggestions,
        closeSuggestionsModal
    };

    return (
        <CombosContext.Provider value={value}>
            {children}
        </CombosContext.Provider>
    );
};

export default CombosContext;