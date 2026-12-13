// Khung nội dung (DESIGN.md mục 4): viền 1 px, không bóng, bo 6 px. Không lồng Card trong Card.
// padded={false} khi bên trong là bảng hoặc biểu đồ tự chia vùng.
export default function Card({ children, padded = true, className = '', ...props }) {
  return (
    <div className={`rounded-md border border-border bg-surface ${padded ? 'p-4 md:p-6' : 'overflow-hidden'} ${className}`} {...props}>
      {children}
    </div>
  );
}
