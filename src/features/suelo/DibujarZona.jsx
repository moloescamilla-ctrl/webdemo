import 'leaflet/dist/leaflet.css'
import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, useMapEvents, Polyline, Polygon, CircleMarker, GeoJSON } from 'react-leaflet'
import { supabase } from '@/lib/supabase'
import { useSueloCapas } from '@/hooks/useSueloCapas'
import { Button } from '@/components/ui/button'
import { Trash2, CheckCircle2, RotateCcw, PenLine, Loader2, AlertTriangle } from 'lucide-react'

const CATEGORIAS = [
  'habitacional', 'mixto', 'corredor', 'comercio', 'industrial',
  'proteccion', 'centralidad', 'equipamiento', 'turismo', 'infraestructura', 'supletoria',
]

function DibujoCapturador({ dibujando, onVertex, onFinish }) {
  useMapEvents({
    click(e) {
      if (!dibujando) return
      onVertex([e.latlng.lat, e.latlng.lng])
    },
    dblclick(e) {
      if (!dibujando) return
      e.originalEvent.stopPropagation()
      onFinish()
    },
    contextmenu(e) {
      if (!dibujando) return
      e.originalEvent.preventDefault()
      onFinish()
    },
  })
  return null
}

function CapasExistentes({ capas }) {
  if (!capas?.zonas) return null
  return (
    <GeoJSON
      key={capas.zonas.features?.length}
      data={capas.zonas}
      style={() => ({ color: '#1B2D4E', weight: 1, fillOpacity: 0.1, opacity: 0.5, dashArray: '3 3' })}
    />
  )
}

function FormZona({ tipo, setTipo, clave, setClave, nombre, setNombre,
                    sector, setSector, categoria, setCategoria,
                    instrumentoId, instrumentos, setInstrumentoId,
                    onGuardar, guardando, error, onReset, nVertices }) {
  return (
    <div className="flex flex-col h-full overflow-y-auto p-4 space-y-4">
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
          Tipo de capa
        </p>
        <div className="flex gap-2">
          {['zona', 'microzona'].map(t => (
            <button
              key={t}
              onClick={() => setTipo(t)}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                tipo === t
                  ? 'bg-[#1B2D4E] text-white border-[#1B2D4E]'
                  : 'border-gray-200 text-gray-600 hover:border-[#1B2D4E]/50'
              }`}
            >
              {t === 'zona' ? 'Zona PMDU' : 'Microzona'}
            </button>
          ))}
        </div>
      </div>

      {tipo === 'zona' && (
        <>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Instrumento normativo</label>
            <select
              value={instrumentoId ?? ''}
              onChange={e => setInstrumentoId(e.target.value || null)}
              className="w-full text-sm border border-gray-200 rounded-md px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1B2D4E]"
            >
              <option value="">Selecciona…</option>
              {instrumentos.map(i => (
                <option key={i.id} value={i.id}>{i.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Clave de zona <span className="text-red-400">*</span></label>
            <input
              type="text"
              value={clave}
              onChange={e => setClave(e.target.value.toUpperCase())}
              placeholder="H1, MX2, C3…"
              className="w-full text-sm border border-gray-200 rounded-md px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1B2D4E] font-mono uppercase"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Sector (opcional)</label>
            <input
              type="text"
              value={sector}
              onChange={e => setSector(e.target.value)}
              placeholder="Norte, Centro…"
              className="w-full text-sm border border-gray-200 rounded-md px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1B2D4E]"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Categoría</label>
            <select
              value={categoria}
              onChange={e => setCategoria(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-md px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1B2D4E] capitalize"
            >
              <option value="">Sin categoría</option>
              {CATEGORIAS.map(c => (
                <option key={c} value={c} className="capitalize">{c}</option>
              ))}
            </select>
          </div>
        </>
      )}

      {tipo === 'microzona' && (
        <>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Instrumento normativo</label>
            <select
              value={instrumentoId ?? ''}
              onChange={e => setInstrumentoId(e.target.value || null)}
              className="w-full text-sm border border-gray-200 rounded-md px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1B2D4E]"
            >
              <option value="">Selecciona…</option>
              {instrumentos.map(i => (
                <option key={i.id} value={i.id}>{i.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Nombre de microzona <span className="text-red-400">*</span></label>
            <input
              type="text"
              value={nombre}
              onChange={e => setNombre(e.target.value)}
              placeholder="Centro histórico, Fraccionamiento…"
              className="w-full text-sm border border-gray-200 rounded-md px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1B2D4E]"
            />
          </div>
        </>
      )}

      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 p-2 text-xs text-red-700 flex gap-1.5">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      <div className="pt-2 space-y-2">
        <Button
          className="w-full bg-[#1B2D4E] hover:bg-[#2A4A7F]"
          disabled={guardando || nVertices < 3 || (tipo === 'zona' && !clave) || (tipo === 'microzona' && !nombre) || !instrumentoId}
          onClick={onGuardar}
        >
          {guardando ? (
            <span className="flex items-center gap-1.5">
              <Loader2 className="h-4 w-4 animate-spin" />Guardando…
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" />Guardar polígono
            </span>
          )}
        </Button>
        <button
          onClick={onReset}
          className="w-full text-xs text-gray-500 hover:text-red-600 flex items-center justify-center gap-1.5 py-1"
        >
          <RotateCcw className="h-3.5 w-3.5" />Descartar y redibujar
        </button>
      </div>

      <div className="rounded-md bg-gray-50 border border-gray-100 p-3 text-xs text-gray-500 space-y-1">
        <p className="font-medium text-gray-600">Instrucciones</p>
        <p>• Clic para agregar vértice ({nVertices} actuales)</p>
        <p>• Doble clic o clic derecho para cerrar polígono</p>
        <p>• Mínimo 3 vértices para guardar</p>
      </div>
    </div>
  )
}

export function DibujarZona({ instrumentoId: initInstrumentoId, instrumentos = [], municipioId, onGuardado }) {
  const { capas } = useSueloCapas({ municipioId })
  const [vertices, setVertices]           = useState([])
  const [poligonoCerrado, setPoligonoCerrado] = useState(false)
  const [dibujando, setDibujando]         = useState(true)
  const [tipo, setTipo]                   = useState('zona')
  const [clave, setClave]                 = useState('')
  const [nombre, setNombre]               = useState('')
  const [sector, setSector]               = useState('')
  const [categoria, setCategoria]         = useState('')
  const [instrumentoId, setInstrumentoId] = useState(initInstrumentoId ?? null)
  const [guardando, setGuardando]         = useState(false)
  const [error, setError]                 = useState(null)
  const [guardado, setGuardado]           = useState(false)

  useEffect(() => {
    if (initInstrumentoId) setInstrumentoId(initInstrumentoId)
  }, [initInstrumentoId])

  function handleVertex(latlng) {
    setVertices(prev => [...prev, latlng])
  }

  function handleFinish() {
    if (vertices.length < 3) return
    setDibujando(false)
    setPoligonoCerrado(true)
  }

  function handleReset() {
    setVertices([])
    setPoligonoCerrado(false)
    setDibujando(true)
    setError(null)
    setGuardado(false)
  }

  async function handleGuardar() {
    if (vertices.length < 3 || !instrumentoId) return
    setGuardando(true)
    setError(null)
    try {
      // Build a GeoJSON FeatureCollection from the drawn polygon
      const coords = [...vertices, vertices[0]].map(([lat, lng]) => [lng, lat])
      const properties = tipo === 'zona'
        ? { clave, sector: sector || undefined, categoria: categoria || undefined }
        : { nombre }

      const geojson = {
        type: 'FeatureCollection',
        features: [{
          type: 'Feature',
          geometry: { type: 'Polygon', coordinates: [coords] },
          properties,
        }],
      }

      const { data, error: rpcErr } = await supabase.rpc('importar_zonas_geojson', {
        p_geojson:        geojson,
        p_instrumento_id: instrumentoId,
        p_tipo:           tipo,
        p_fuente:         'dibujado_ui',
      })
      if (rpcErr) throw rpcErr
      if (data.errores?.length) throw new Error(data.errores.join('; '))
      setGuardado(true)
      onGuardado?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  if (guardado) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-8">
        <CheckCircle2 className="h-12 w-12 text-green-500" />
        <div>
          <p className="text-sm font-semibold text-gray-800">Polígono guardado</p>
          <p className="text-xs text-gray-500 mt-1">
            Puedes verlo en el mapa de Valores de Suelo.
          </p>
        </div>
        <Button
          variant="outline"
          className="text-sm"
          onClick={handleReset}
        >
          <PenLine className="h-4 w-4 mr-1.5" />Dibujar otro
        </Button>
      </div>
    )
  }

  return (
    <div className="flex gap-4 h-full">
      {/* Mapa de dibujo */}
      <div className="flex-1 relative rounded-lg overflow-hidden border border-gray-200 min-h-[400px]">
        {dibujando && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[1000] bg-[#1B2D4E] text-white text-xs px-3 py-1.5 rounded-full shadow flex items-center gap-1.5 pointer-events-none">
            <PenLine className="h-3.5 w-3.5" />
            {vertices.length === 0
              ? 'Haz clic para comenzar el polígono'
              : vertices.length < 3
              ? `${vertices.length} vértice${vertices.length > 1 ? 's' : ''} — necesitas al menos 3`
              : `${vertices.length} vértices — doble clic para cerrar`}
          </div>
        )}

        <MapContainer
          center={[18.854, -97.101]}
          zoom={14}
          style={{ height: '100%', width: '100%' }}
          doubleClickZoom={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <DibujoCapturador
            dibujando={dibujando}
            onVertex={handleVertex}
            onFinish={handleFinish}
          />

          <CapasExistentes capas={capas} />

          {/* Vértices */}
          {vertices.map((v, i) => (
            <CircleMarker
              key={i}
              center={v}
              radius={5}
              pathOptions={{
                color: '#1B2D4E',
                fillColor: i === 0 ? '#fff' : '#1B2D4E',
                fillOpacity: 1,
                weight: 2,
              }}
            />
          ))}

          {/* Líneas en progreso */}
          {vertices.length >= 2 && !poligonoCerrado && (
            <Polyline
              positions={vertices}
              pathOptions={{ color: '#1B2D4E', weight: 2, dashArray: '5 5', opacity: 0.8 }}
            />
          )}

          {/* Polígono cerrado */}
          {poligonoCerrado && vertices.length >= 3 && (
            <Polygon
              positions={vertices}
              pathOptions={{ color: '#1B2D4E', weight: 2, fillColor: '#1B2D4E', fillOpacity: 0.25 }}
            />
          )}
        </MapContainer>

        {vertices.length > 0 && dibujando && (
          <button
            onClick={handleReset}
            className="absolute bottom-3 right-3 z-[1000] bg-white border border-gray-200 rounded-md px-2 py-1.5 text-xs text-gray-500 hover:text-red-600 hover:border-red-200 flex items-center gap-1.5 shadow-sm"
          >
            <Trash2 className="h-3.5 w-3.5" />Descartar
          </button>
        )}
      </div>

      {/* Panel de metadatos */}
      <div className="w-64 shrink-0 border border-gray-200 rounded-lg overflow-hidden bg-white">
        <div className="px-3 py-2 border-b border-gray-100 bg-gray-50">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Metadatos</p>
        </div>
        <FormZona
          tipo={tipo} setTipo={setTipo}
          clave={clave} setClave={setClave}
          nombre={nombre} setNombre={setNombre}
          sector={sector} setSector={setSector}
          categoria={categoria} setCategoria={setCategoria}
          instrumentoId={instrumentoId}
          instrumentos={instrumentos}
          setInstrumentoId={setInstrumentoId}
          onGuardar={handleGuardar}
          guardando={guardando}
          error={error}
          onReset={handleReset}
          nVertices={vertices.length}
        />
      </div>
    </div>
  )
}
