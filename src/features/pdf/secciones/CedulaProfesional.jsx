import { View, Image, Text, Page } from '@react-pdf/renderer'
import { styles } from '../estilos'
import { PiePagina } from './PiePagina'

export default function CedulaProfesional({ cedulaSrc, expediente }) {
  if (!cedulaSrc) return null

  return (
    <Page size="LETTER" style={styles.pagina}>
      <Text style={styles.seccionTitulo}>18. CÉDULA PROFESIONAL DEL PERITO VALUADOR</Text>
      <Image
        src={cedulaSrc}
        style={{ width: '100%', height: 620, objectFit: 'contain', marginTop: 4 }}
      />
      <PiePagina expediente={expediente} />
    </Page>
  )
}
