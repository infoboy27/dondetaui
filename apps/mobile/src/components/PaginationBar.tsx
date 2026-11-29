import { StyleSheet, Text, View } from 'react-native'
import { PAGE_SIZES, type PageSize } from '../domain/pagination'
import Icon from './Icon'
import Touchable from './ui/Touchable'
import { colors, radii, spacing } from '../design/tokens'
import { type } from '../design/type'

// Below a paged list: previous / "Página X de Y" / next, then how many
// products per page (same choices as the web).
export default function PaginationBar({ page, pageCount, pageSize, onPage, onPageSize }: {
  page: number
  pageCount: number
  pageSize: PageSize
  onPage: (page: number) => void
  onPageSize: (size: PageSize) => void
}) {
  const canBack = page > 1
  const canNext = page < pageCount
  return (
    <View style={styles.wrap}>
      {pageCount > 1 && (
        <View style={styles.row}>
          <Touchable onPress={() => canBack && onPage(page - 1)} disabled={!canBack} style={[styles.nav, !canBack && styles.off]} accessibilityRole="button" accessibilityLabel="Página anterior">
            <Icon name="chevronLeft" size={13} color={colors.primaryDark} weight="semibold" />
            <Text style={[type.footnoteEmphasized, styles.navText]}>Anterior</Text>
          </Touchable>
          <Text style={[type.footnote, styles.count]}>Página {page} de {pageCount}</Text>
          <Touchable onPress={() => canNext && onPage(page + 1)} disabled={!canNext} style={[styles.nav, !canNext && styles.off]} accessibilityRole="button" accessibilityLabel="Página siguiente">
            <Text style={[type.footnoteEmphasized, styles.navText]}>Siguiente</Text>
            <Icon name="chevronRight" size={13} color={colors.primaryDark} weight="semibold" />
          </Touchable>
        </View>
      )}
      <View style={styles.sizes}>
        <Text style={[type.footnote, styles.sizeLabel]}>Mostrar</Text>
        {PAGE_SIZES.map(size => (
          <Touchable
            key={size}
            onPress={() => onPageSize(size)}
            style={[styles.size, size === pageSize && styles.sizeOn]}
            accessibilityRole="button"
            accessibilityState={{ selected: size === pageSize }}
            accessibilityLabel={`Mostrar ${size} productos por página`}
          >
            <Text style={[type.footnoteEmphasized, size === pageSize ? styles.sizeTextOn : styles.sizeText]}>{size}</Text>
          </Touchable>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.xl },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.primaryLight, borderRadius: radii.full, paddingHorizontal: 14, paddingVertical: 9, minHeight: 44 },
  off: { opacity: 0.35 },
  navText: { color: colors.primaryDark },
  count: { color: colors.secondaryLabel },
  sizes: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  sizeLabel: { color: colors.secondaryLabel, marginRight: 2 },
  size: { minWidth: 44, minHeight: 36, alignItems: 'center', justifyContent: 'center', borderRadius: radii.full, borderWidth: 1, borderColor: colors.separator, paddingHorizontal: 10 },
  sizeOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  sizeText: { color: colors.navy },
  sizeTextOn: { color: '#fff' },
})
