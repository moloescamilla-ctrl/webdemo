import { View, Image, Text, Page } from '@react-pdf/renderer'
import { styles, COLORES } from '../estilos'

export default function CedulaProfesional({ cedulaSrc }) {
  if (!cedulaSrc) return null

  return (
    <Page size="LETTER" style={{ margin: 0, padding: 0 }}>
      <View style={{
        backgroundColor: COLORES.primario,
        paddingVertical: 6,
        paddingHorizontal: 18,
      }}>
        <Text style={{ fontSize: 9, color: '#FFFFFF', fontFamily: 'Roboto', fontWeight: 'bold', letterSpacing: 0.5 }}>
          CÉDULA PROFESIONAL DEL PERITO VALUADOR
        </Text>
      </View>

      <Image
        src={cedulaSrc}
        style={{ width: '100%', flex: 1, objectFit: 'contain' }}
      />
    </Page>
  )
}
