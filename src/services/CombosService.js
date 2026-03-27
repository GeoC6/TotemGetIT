import axios from 'axios';

const API_BASE_URL = 'http://localhost:9000/api';

const CombosService = {
    async getProductSuggestions(productId) {
        console.log('═══════════════════════════════════════════════');
        console.log('CombosService: Verificando sugerencias para producto:', productId);
        console.log('URL completa:', `${API_BASE_URL}/products/${productId}/suggestions`);

        try {
            const response = await axios.get(
                `${API_BASE_URL}/products/${productId}/suggestions`,
                {
                    timeout: 5000,
                    headers: { 'Content-Type': 'application/json' }
                }
            );

            console.log('CombosService: Respuesta recibida:', response.status);
            const result = response?.data;
            console.log('CombosService: Data:', JSON.stringify(result, null, 2));

            if (result && result.success) {
                const hasCombos = result.suggested_combos?.length > 0;

                if (hasCombos) {
                    console.log('✅ CombosService: Combo sugerido encontrado:', result.suggested_combos[0].name);
                } else {
                    console.log('❌ CombosService: No hay combos sugeridos');
                }

                console.log('═══════════════════════════════════════════════');
                return {
                    success: true,
                    hasSuggestions: hasCombos,
                    suggested_combos: result.suggested_combos || [],
                    from_cache: result.from_cache || false
                };
            }

            console.log('❌ CombosService: Respuesta sin éxito');
            console.log('═══════════════════════════════════════════════');
            return { success: false, hasSuggestions: false };

        } catch (error) {
            console.error('❌ CombosService ERROR:', error?.message);
            if (error.response) {
                console.error('Response status:', error.response.status);
                console.error('Response data:', error.response.data);
            } else if (error.request) {
                console.error('No response received. Request:', error.request);
            } else {
                console.error('Error config:', error.config);
            }
            console.log('═══════════════════════════════════════════════');
            return { success: false, hasSuggestions: false };
        }
    },

    async getComboDetail(comboId) {
        console.log('CombosService: Obteniendo detalle de combo:', comboId);

        try {
            const response = await axios.get(
                `${API_BASE_URL}/combos/${comboId}`,
                {
                    timeout: 5000,
                    headers: { 'Content-Type': 'application/json' }
                }
            );

            const result = response?.data;

            if (result && result.success) {
                console.log('CombosService: Detalle de combo obtenido');
                return {
                    success: true,
                    combo: result.combo
                };
            }

            return { success: false };

        } catch (error) {
            console.error('CombosService: Error obteniendo combo:', error?.message);
            return { success: false };
        }
    },

    async getProductBanner(productId) {
        console.log('CombosService: Obteniendo banner para producto:', productId);

        try {
            const response = await axios.get(
                `${API_BASE_URL}/products/${productId}/banner`,
                {
                    timeout: 5000,
                    headers: { 'Content-Type': 'application/json' }
                }
            );

            const result = response?.data;

            if (result && result.success) {
                return {
                    success: true,
                    banner_base64: result.banner_base64
                };
            }

            return { success: false };

        } catch (error) {
            console.error('CombosService: Error obteniendo banner:', error?.message);
            return { success: false };
        }
    }
};

export default CombosService;