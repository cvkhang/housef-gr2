import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Lưu một giá trị trên URL (?key=value) để F5, Back, copy link vẫn giữ nguyên.
 * Dùng cho bộ lọc, sắp xếp, trang hiện tại và panel trượt đang mở.
 */
export default function useSearchParamState(key, defaultValue = null) {
  const [searchParams, setSearchParams] = useSearchParams();
  const raw = searchParams.get(key);
  const value = raw === null ? defaultValue : raw;

  const setValue = useCallback(
    (next, { replace = false } = {}) => {
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev);
          if (next === null || next === undefined || next === '' || next === defaultValue) {
            params.delete(key);
          } else {
            params.set(key, String(next));
          }
          return params;
        },
        { replace },
      );
    },
    [key, defaultValue, setSearchParams],
  );

  return [value, setValue];
}
