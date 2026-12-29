import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fetchCourses } from './src/api/coursesApi';
import CourseCard from './src/components/CourseCard';

export default function App() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const isMountedRef = useRef(true);
  const isRequestingRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadCourses = useCallback(async () => {
    if (isRequestingRef.current) return;
    isRequestingRef.current = true;
    setLoading(true);
    setError('');

    try {
      const data = await fetchCourses();
      if (!isMountedRef.current) return;
      setCourses(data);
    } catch (err) {
      if (!isMountedRef.current) return;
      setError(
        err instanceof Error
          ? err.message
          : 'Không thể tải danh sách học liệu. Vui lòng thử lại.'
      );
    } finally {
      isRequestingRef.current = false;
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const filteredCourses = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    if (!keyword) return courses;
    return courses.filter(
      (item) =>
        item.title.toLowerCase().includes(keyword) ||
        item.body.toLowerCase().includes(keyword)
    );
  }, [courses, searchQuery]);

  const renderContent = () => {
    if (loading && courses.length === 0) {
      return (
        <View style={styles.stateBox}>
          <ActivityIndicator size="large" color="#1E5B70" />
          <Text style={styles.stateTitle}>Đang tải danh sách học liệu...</Text>
          <Text style={styles.stateDesc}>
            Đang kết nối tới REST API để lấy dữ liệu mới nhất.
          </Text>
        </View>
      );
    }

    if (error && courses.length === 0) {
      return (
        <View style={styles.errorBox}>
          <Text style={styles.errorTitle}>Không thể tải dữ liệu</Text>
          <Text style={styles.errorDesc}>{error}</Text>
          <Pressable
            onPress={loadCourses}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Thử lại tải danh sách học liệu"
            style={({ pressed }) => [
              styles.retryBtn,
              loading && styles.btnDisabled,
              pressed && !loading && styles.pressed,
            ]}
          >
            <Text style={styles.retryBtnText}>
              {loading ? 'Đang tải...' : 'Thử lại'}
            </Text>
          </Pressable>
        </View>
      );
    }

    return (
      <>
        {error ? (
          <View style={styles.inlineError}>
            <Text style={styles.inlineErrorText}>{error}</Text>
            <Pressable
              onPress={loadCourses}
              disabled={loading}
              style={styles.inlineRetry}
            >
              <Text style={styles.inlineRetryText}>Thử lại</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.metaRow}>
          <Text style={styles.metaText}>
            Hiển thị {filteredCourses.length} / {courses.length} học liệu
          </Text>
          {searchQuery.trim().length > 0 ? (
            <Pressable onPress={() => setSearchQuery('')}>
              <Text style={styles.clearLink}>Xóa bộ lọc</Text>
            </Pressable>
          ) : null}
        </View>

        <FlatList
          data={filteredCourses}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <CourseCard course={item} onPress={setSelectedCourse} />
          )}
          refreshing={loading}
          onRefresh={loadCourses}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={
            filteredCourses.length === 0
              ? styles.emptyListContainer
              : styles.listContent
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Không có kết quả</Text>
              <Text style={styles.emptyDesc}>
                Không tìm thấy học liệu nào khớp với từ khóa "{searchQuery}".
              </Text>
              <Pressable
                onPress={() => setSearchQuery('')}
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>Hiển thị tất cả</Text>
              </Pressable>
            </View>
          }
        />
      </>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>TH02 · REST API</Text>
            <Text style={styles.heading}>Danh sách học liệu</Text>
          </View>
          <Pressable
            onPress={loadCourses}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Tải lại danh sách học liệu"
            style={({ pressed }) => [
              styles.reloadBtn,
              loading && styles.btnDisabled,
              pressed && !loading && styles.pressed,
            ]}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.reloadBtnText}>Tải lại</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.searchWrapper}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Tìm theo tiêu đề hoặc nội dung..."
            placeholderTextColor="#8697A3"
            style={styles.searchInput}
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 ? (
            <Pressable
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Xóa từ khóa tìm kiếm"
              style={styles.clearBtn}
            >
              <Text style={styles.clearBtnText}>✕</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.contentArea}>{renderContent()}</View>
      </View>

      <Modal
        visible={Boolean(selectedCourse)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedCourse(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalBadge}>
                Học liệu #{selectedCourse ? String(selectedCourse.id).padStart(2, '0') : ''}
              </Text>
              <Pressable
                onPress={() => setSelectedCourse(null)}
                accessibilityRole="button"
                accessibilityLabel="Đóng chi tiết học liệu"
                style={styles.modalCloseBtn}
              >
                <Text style={styles.modalCloseText}>Đóng</Text>
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>{selectedCourse?.title}</Text>
              <Text style={styles.modalMeta}>
                Nguồn: JSONPlaceholder API · Chủ đề {selectedCourse?.userId || 1}
              </Text>
              <View style={styles.modalDivider} />
              <Text style={styles.modalBody}>{selectedCourse?.body}</Text>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F7FA',
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight || 0 : 0,
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 14,
  },
  headerText: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: '#1E5B70',
    marginBottom: 2,
  },
  heading: {
    fontSize: 25,
    fontWeight: '800',
    color: '#182A35',
    letterSpacing: -0.4,
  },
  reloadBtn: {
    minWidth: 84,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E5B70',
    paddingHorizontal: 16,
    borderRadius: 999,
  },
  reloadBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  btnDisabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.82,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D6E2EA',
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 14,
    color: '#182A35',
  },
  clearBtn: {
    padding: 6,
  },
  clearBtnText: {
    color: '#6C7D8A',
    fontSize: 14,
    fontWeight: '700',
  },
  contentArea: {
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  metaText: {
    fontSize: 12.5,
    color: '#5E707D',
    fontWeight: '600',
  },
  clearLink: {
    fontSize: 12.5,
    color: '#1E5B70',
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: 28,
  },
  emptyListContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 40,
  },
  stateBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  stateTitle: {
    marginTop: 14,
    fontSize: 17,
    fontWeight: '700',
    color: '#182A35',
  },
  stateDesc: {
    marginTop: 6,
    fontSize: 14,
    color: '#5E707D',
    textAlign: 'center',
  },
  errorBox: {
    marginTop: 32,
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#F3C7C7',
    borderRadius: 16,
    padding: 22,
    alignItems: 'center',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#B42318',
    marginBottom: 8,
  },
  errorDesc: {
    fontSize: 14,
    lineHeight: 21,
    color: '#6E2B26',
    textAlign: 'center',
    marginBottom: 18,
  },
  retryBtn: {
    backgroundColor: '#B42318',
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 999,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  inlineError: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#F3C7C7',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  inlineErrorText: {
    flex: 1,
    fontSize: 12.5,
    color: '#912018',
    fontWeight: '600',
  },
  inlineRetry: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#B42318',
  },
  inlineRetryText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6EE',
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#182A35',
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 14,
    lineHeight: 20,
    color: '#5E707D',
    textAlign: 'center',
    marginBottom: 14,
  },
  secondaryBtn: {
    backgroundColor: '#E5F2F6',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
  },
  secondaryBtnText: {
    color: '#1E5B70',
    fontSize: 13,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 32, 43, 0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    maxHeight: '75%',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E5B70',
    backgroundColor: '#E5F2F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  modalCloseBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#EFF3F6',
  },
  modalCloseText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2F4350',
  },
  modalTitle: {
    fontSize: 20,
    lineHeight: 27,
    fontWeight: '800',
    color: '#182A35',
    textTransform: 'capitalize',
    marginBottom: 6,
  },
  modalMeta: {
    fontSize: 12.5,
    color: '#6C7D8A',
  },
  modalDivider: {
    height: 1,
    backgroundColor: '#E6EDF2',
    marginVertical: 14,
  },
  modalBody: {
    fontSize: 15.5,
    lineHeight: 24,
    color: '#2E404C',
  },
});
