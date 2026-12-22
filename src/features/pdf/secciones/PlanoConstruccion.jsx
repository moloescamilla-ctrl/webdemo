import { View, Image, Text, Page } from '@react-pdf/renderer'
import { styles } from '../estilos'
import { PiePagina } from './PiePagina'

export default function PlanoConstruccion({ planoSrc, expediente }) {
  if (!planoSrc) return null

  return (
    <Page size="LETTER" style={styles.pagina}>
      <Text style={styles.seccionTitulo}>17. CROQUIS / PLANO DE LA PROPIEDAD</Text>
      <Image
        src={planoSrc}
        style={{ width: '100%', flex: 1, objectFit: 'contain', marginTop: 4 }}
      />
      <PiePagina expediente={expediente} />
    </Page>
  )
}
