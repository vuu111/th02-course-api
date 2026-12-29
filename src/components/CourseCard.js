import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function CourseCard({ course, onPress }) {
  const code = String(course.id).padStart(2, '0');

  return (
    <Pressable
      onPress={() => onPress(course)}
      accessibilityRole="button"
      accessibilityLabel={`Xem chi tiết học liệu ${course.title}`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.topRow}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Học liệu #{code}</Text>
        </View>
        <Text style={styles.authorText}>Chủ đề {course.userId || 1}</Text>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {course.title}
      </Text>
      <Text style={styles.body} numberOfLines={3}>
        {course.body.replace(/\s+/g, ' ')}
      </Text>
      <Text style={styles.readMore}>Chạm để xem toàn bộ nội dung ›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#DCE6EE',
    shadowColor: '#12263A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardPressed: {
    backgroundColor: '#F0F6FA',
    borderColor: '#9AC0D1',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  badge: {
    backgroundColor: '#E5F2F6',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E5B70',
  },
  authorText: {
    fontSize: 11,
    color: '#6C7D8A',
    fontWeight: '600',
  },
  title: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: '#182A35',
    marginBottom: 6,
    textTransform: 'capitalize',
  },
  body: {
    fontSize: 13.5,
    lineHeight: 20,
    color: '#526573',
  },
  readMore: {
    marginTop: 10,
    fontSize: 12,
    fontWeight: '600',
    color: '#1E5B70',
  },
});
