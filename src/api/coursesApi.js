export const COURSES_API_URL =
  'https://jsonplaceholder.typicode.com/posts?_limit=24';

const REQUEST_TIMEOUT_MS = 12000;

function normalizeCourseItem(item) {
  if (!item || typeof item !== 'object') return null;
  if (item.id === undefined || item.id === null) return null;
  if (typeof item.title !== 'string' || typeof item.body !== 'string') {
    return null;
  }

  return {
    id: item.id,
    userId: item.userId ?? 0,
    title: item.title.trim(),
    body: item.body.trim(),
  };
}

export async function fetchCourses() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(COURSES_API_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(
        `Máy chủ trả về lỗi HTTP ${response.status}. Vui lòng thử lại sau.`
      );
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new Error('Dữ liệu nhận về không đúng định dạng JSON.');
    }

    if (!Array.isArray(payload)) {
      throw new Error('Dữ liệu học liệu không đúng cấu trúc mảng.');
    }

    const courses = payload.map(normalizeCourseItem).filter(Boolean);
    if (payload.length > 0 && courses.length === 0) {
      throw new Error(
        'Danh sách học liệu thiếu các trường bắt buộc (id, title, body).'
      );
    }

    return courses;
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error(
        'Yêu cầu quá thời gian chờ. Vui lòng kiểm tra kết nối mạng và thử lại.'
      );
    }

    if (
      err instanceof TypeError ||
      /network request failed|failed to fetch/i.test(String(err?.message || ''))
    ) {
      throw new Error(
        'Không thể kết nối tới máy chủ. Vui lòng kiểm tra Internet và bấm Tải lại.'
      );
    }

    throw err instanceof Error
      ? err
      : new Error('Đã xảy ra lỗi không xác định khi tải học liệu.');
  } finally {
    clearTimeout(timeoutId);
  }
}
