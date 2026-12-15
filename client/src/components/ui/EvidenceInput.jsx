import Field from './Field';

// Ô chọn ảnh hoặc bản scan làm bằng chứng khi quản lý ghi nhận thay khách (phiếu phát sinh, bản thiết kế).
export default function EvidenceInput({ onChange }) {
  return (
    <Field label="Ảnh hoặc bản scan làm bằng chứng" hint="Không bắt buộc. Ảnh chụp tin nhắn Zalo, biên bản có chữ ký… (JPG, PNG, WEBP, PDF).">
      {({ id, describedBy }) => (
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
          className="text-sm text-text-secondary file:mr-3 file:h-9 file:cursor-pointer file:rounded-md file:border file:border-border-strong file:bg-surface file:px-3 file:text-sm file:font-medium file:text-text hover:file:bg-subtle"
        />
      )}
    </Field>
  );
}
