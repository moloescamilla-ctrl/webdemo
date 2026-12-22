import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Map, Upload, Trash2, Loader2 } from 'lucide-react'

const BUCKET = 'fotos-avaluos'

export function MapaComparablesUploader({ expedienteId, currentUrl, onSaved }) {
  const [subiendo, setSubiendo] = useState(false)
  const [error, setError] = useState(null)

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setSubiendo(true)
    setError(null)
    try {
      const ext = file.name.split('.').pop().toLowerCase() || 'jpg'
      const path = `${expedienteId}/mapa_comparables.${ext}`
      const { error: upErr } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { upsert: true, contentType: file.type })
      if (upErr) throw upErr

      const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(path)
      const { error: dbErr } = await supabase
        .from('metodos_comparativos')
        .update({ mapa_url: publicUrl })
        .eq('expediente_id', expedienteId)
      if (dbErr) throw dbErr

      onSaved(publicUrl)
    } catch (err) {
      setError(err.message || 'Error al subir imagen')
    } finally {
      setSubiendo(false)
      e.target.value = ''
    }
  }

  async function handleEliminar() {
    setSubiendo(true)
    setError(null)
    try {
      const { error: dbErr } = await supabase
        .from('metodos_comparativos')
        .update({ mapa_url: null })
        .eq('expediente_id', expedienteId)
      if (dbErr) throw dbErr
      onSaved(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubiendo(false)
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500">
        Captura una imagen del mapa con la ubicación del inmueble sujeto y los comparables. Se incluirá en la sección de Método Comparativo del PDF.
      </p>

      {currentUrl ? (
        <div className="relative">
          <img
            src={currentUrl}
            alt="Mapa de comparables"
            className="w-full max-h-80 object-contain rounded-md border border-gray-200 bg-gray-50"
          />
          <button
            type="button"
            onClick={handleEliminar}
            disabled={subiendo}
            className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 transition-colors"
          >
            <Trash2 className="h-3 w-3" />
            Eliminar
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-md p-8 text-gray-400 bg-gray-50">
          <Map className="h-8 w-8" />
          <p className="text-sm text-center">Sin mapa — sube una captura de pantalla del mapa con los comparables marcados</p>
        </div>
      )}

      <label className={`inline-flex items-center gap-2 px-3 py-2 text-sm border border-gray-200 rounded-md cursor-pointer transition-colors ${subiendo ? 'opacity-50 pointer-events-none' : 'hover:border-blue-400 hover:text-blue-600'}`}>
        {subiendo ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
        {currentUrl ? 'Reemplazar mapa' : 'Subir mapa de comparables'}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFile}
          className="hidden"
          disabled={subiendo}
        />
      </label>

      {error && <p className="text-xs text-red-500">{error}</p>}
      <p className="text-xs text-gray-400">
        Formatos: PNG, JPG, WebP. Consejo: en Google Maps activa las etiquetas A, B, C... para identificar cada comparable.
      </p>
    </div>
  )
}
