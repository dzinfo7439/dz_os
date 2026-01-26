DROP FUNCTION IF EXISTS search_clients(TEXT);

-- Criar a função search_clients
CREATE OR REPLACE FUNCTION search_clients(search_term TEXT)
RETURNS TABLE (id UUID, nome TEXT)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT c.id, c.nome
  FROM clients c
  WHERE c.nome ILIKE '%' || search_term || '%'
  ORDER BY c.nome;
END;
$$;
