
import { useState, useCallback } from 'react';

interface ViaCepResponse {
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}

interface UseViaCepReturn {
  data: ViaCepResponse | null;
  error: string | null;
  isLoading: boolean;
  fetchCep: (cep: string) => Promise<void>;
}

export const useViaCep = (): UseViaCepReturn => {
  const [data, setData] = useState<ViaCepResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchCep = useCallback(async (cep: string) => {
    const sanitizedCep = cep.replace(/\D/g, '');

    if (sanitizedCep.length !== 8) {
      // Não faz nada se o CEP não estiver completo
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`https://viacep.com.br/ws/${sanitizedCep}/json/`);
      if (!response.ok) {
        throw new Error('Não foi possível buscar o CEP.');
      }
      const responseData: ViaCepResponse = await response.json();

      if (responseData.erro) {
        throw new Error('CEP não encontrado.');
      }
      
      // Combina logradouro e bairro para um endereço mais completo
      const fullAddress = [responseData.logradouro, responseData.bairro].filter(Boolean).join(', ');
      
      setData({ ...responseData, logradouro: fullAddress });

    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro na busca do CEP.');
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { data, error, isLoading, fetchCep };
};
