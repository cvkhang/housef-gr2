import useSearchParamState from './use-search-param-state';

/**
 * Gắn panel với URL, ví dụ ?changeOrder=12, để copy link hay F5 vẫn mở đúng mục.
 *   const drawer = useDrawerParam('changeOrder');
 *   <Drawer open={drawer.isOpen} onClose={drawer.close}>… drawer.id …</Drawer>
 *   <Button onClick={() => drawer.open(12)}>Xem</Button>
 */
export default function useDrawerParam(param) {
  const [id, setId] = useSearchParamState(param);
  return {
    id,
    isOpen: id !== null,
    open: (nextId) => setId(nextId),
    close: () => setId(null),
  };
}
