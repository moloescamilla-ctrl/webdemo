-- Agrega columna mapa_url a metodos_comparativos para almacenar imagen de ubicación de comparables
ALTER TABLE metodos_comparativos
  ADD COLUMN IF NOT EXISTS mapa_url TEXT;
