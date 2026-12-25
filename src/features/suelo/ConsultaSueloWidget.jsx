import 'leaflet/dist/leaflet.css'
import { useState, useCallback } from 'react'
import { MapContainer, TileLayer, useMapEvents, CircleMarker, GeoJSON } from 'react-leaflet'
import { useSuelo } from '@/hooks/useSuelo'
import { useSueloCapas } from '@/hooks/useSueloCapas'
import { formatCurrency } from '@/lib/utils'
import { MapPin, Loader2, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'

const MUNICIPIO_ID = 30118

function ClickCapturer({ onMapClick }) {
  useMapEvents({
    click: (e) => onMapClick(e.latlng.lat, e.latlng.lng),
  })
  return null
}

function ResultadoCompacto({ resultado, lat, lng }) {
  const [expandido, setExpandido] = useState(false)
  if (!resultado) return null
  const { zona, microzona, valor_suelo, mensaje } = resultado

  if (mensaje) {
    return (
      <div className="rounded-md bg-amber-50 border border-amber-200 p-3 text-xs text-amber-700">
        {mensaje}
        {lat != null && (
          <p className="font-mono text-amber-500 mt-1">{lat.toFixed(6)}, {lng.toFixed(6)}</p>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {zona && (
        <div className="rounded-md border border-gray-200 bg-gray-50/50 px-3 py-2 text-xs space-y-0.5">
          <div className="flex items-center justify-between">
            <div>
              {zona.clave && (
                <span className="font-mono bg-[#1B2D4E] text-white px-1.5 py-0.5 rounded text-[10px] mr-1.5">
                  {zona.clave}
                </span>
              )}
              {zona.descripcion && (
                <span className="font-medium text-gray-700">{zona.descripcion}</span>
              )}
            </div>
            <button
              onClick={() => setExpandido(p => !p)}
              className="text-gray-400 hover:text-gray-600 ml-2"
            >
              {expandido ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
          {microzona && (
            <p className="text-[#1B2D4E] text-[11px]">Microzona: <strong>{microzona.nombre}</strong></p>
          )}

          {expandido && zona && (
            <div className="mt-1.5 pt-1.5 border-t border-gray-200 grid grid-cols-2 gap-x-3 gap-y-0.5">
              {zona.cos != null && <><span className="text-gray-400">COS</span><span className="font-medium">{zona.cos}</span></>}
              {zona.cus != null && <><span className="text-gray-400">CUS</span><span className="font-medium">{zona.cus}</span></>}
              {zona.niveles_max != null && <><span className="text-gray-400">Niveles máx.</span><span className="font-medium">{zona.niveles_max}</span></>}
              {zona.uso_suelo_autorizado && <><span className="text-gray-400">Uso</span><span className="font-medium capitalize">{zona.uso_suelo_autorizado}</span></>}
            </div>
          )}
        </div>
      )}

      {valor_suelo?.valor_recomendado ? (
        <div className="rounded-md bg-[#1B2D4E] text-white p-3">
          <p className="text-[10px] text-blue-300 mb-0.5">Valor de suelo VT-V · {valor_suelo.corte ?? ''}</p>
          <p className="text-lg font-bold">{formatCurrency(valor_suelo.valor_recomendado)}/m²</p>
          {valor_suelo.rango_inf != null && (
            <p className="text-[10px] text-blue-200 mt-0.5">
              Rango: {formatCurrency(valor_suelo.rango_inf)} – {formatCurrency(valor_suelo.rango_sup)}/m²
            </p>
          )}
          {valor_suelo.n_comparables > 0 && (
            <p className="text-[10px] text-blue-300 mt-0.5">{valor_suelo.n_comparables} comparables</p>
          )}
        </div>
      ) : valor_suelo ? (
        <div className="rounded-md border border-dashed border-gray-200 p-3 text-center">
          <p className="text-xs text-gray-400">Sin valor de mercado en esta microzona</p>
        </div>
      ) : null}
    </div>
  )
}

export function ConsultaSueloWidget({ latInicial, lngInicial }) {
  const { capas } = useSueloCapas({ municipioId: MUNICIPIO_ID })
  const { consultarSuelo, consultando, resultado, error } = useSuelo()
  const [pin, setPin] = useState(
    latInicial != null && lngInicial != null ? { lat: latInicial, lng: lngInicial } : null
  )
  const [mapKey] = useState(() => Math.random())

  const center = pin ?? (
    latInicial != null ? { lat: latInicial, lng: lngInicial }
    : { lat: 18.854, lng: -97.101 }
  )

  const handleClick = useCallback(async (lat, lng) => {
    setPin({ lat, lng })
    await consultarSuelo(lat, lng)
  }, [consultarSuelo])

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">
          Haz clic en el mapa para consultar la zonificación y valor de suelo.
        </p>
        <Link
          to="/suelo"
          target="_blank"
          className="text-xs text-[#1B2D4E] hover:underline flex items-center gap-1"
        >
          Ver mapa completo <ExternalLink className="h-3 w-3" />
        </Link>
      </div>

      {/* Mapa compacto */}
      <div className="rounded-lg overflow-hidden border border-gray-200" style={{ height: 220 }}>
        <MapContainer
          key={mapKey}
          center={[center.lat, center.lng]}
          zoom={14}
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickCapturer onMapClick={handleClick} />

          {capas?.zonas && (
            <GeoJSON
              key={capas.zonas.features?.length}
              data={capas.zonas}
              style={() => ({ color: '#1B2D4E', weight: 1, fillOpacity: 0.15, opacity: 0.6 })}
            />
          )}

          {pin && (
            <CircleMarker
              center={[pin.lat, pin.lng]}
              radius={6}
              pathOptions={{ color: '#1B2D4E', fillColor: '#fff', fillOpacity: 1, weight: 2 }}
            />
          )}
        </MapContainer>
      </div>

      {/* Estado */}
      {consultando && (
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />Consultando…
        </div>
      )}

      {!consultando && error && !resultado && (
        <p className="text-xs text-red-500">{error}</p>
      )}

      {!consultando && !resultado && !error && !pin && (
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <MapPin className="h-3.5 w-3.5" />Haz clic en el mapa para consultar
        </div>
      )}

      {!consultando && resultado && (
        <ResultadoCompacto resultado={resultado} lat={pin?.lat} lng={pin?.lng} />
      )}
    </div>
  )
}
