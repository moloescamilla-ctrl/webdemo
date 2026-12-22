-- Agrega columna cedula_url a profiles para almacenar imagen de cédula profesional
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS cedula_url TEXT;
