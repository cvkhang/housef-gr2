import { useState } from 'react';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import Input from '../../../components/ui/Input';
import Textarea from '../../../components/ui/Textarea';
import { useCreateContract, useUpdateContract } from '../hooks/useContract';

const FORM_ID = 'contract-form';

// Panel lập/sửa hợp đồng (số hợp đồng, ghi chú). Hợp đồng đã ký thì không đổi số hợp đồng.
export default function ContractForm({ isOpen, onClose, projectId, contract = null }) {
  const isEdit = Boolean(contract);
  const [dirty, setDirty] = useState(false);
  const createContract = useCreateContract(projectId);
  const updateContract = useUpdateContract(projectId);
  const pending = createContract.isPending || updateContract.isPending;

  const close = () => {
    setDirty(false);
    onClose();
  };

  const submit = (payload) => {
    if (isEdit) updateContract.mutate({ id: contract.id, data: payload }, { onSuccess: close });
    else createContract.mutate(payload, { onSuccess: close });
  };

  return (
    <Drawer
      open={isOpen}
      onClose={close}
      title={isEdit ? 'Sửa hợp đồng' : 'Lập hợp đồng'}
      description={isEdit ? undefined : 'Hợp đồng ở trạng thái nháp cho tới khi ký. Trong lúc nháp, dự toán sửa tự do.'}
      dirty={dirty}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Hủy
          </Button>
          <Button type="submit" form={FORM_ID} loading={pending}>
            {isEdit ? 'Lưu thay đổi' : 'Lập hợp đồng nháp'}
          </Button>
        </>
      }
    >
      {isOpen && <ContractFormBody contract={contract} onSubmit={submit} pending={pending} onDirty={() => setDirty(true)} />}
    </Drawer>
  );
}

function ContractFormBody({ contract, onSubmit, pending, onDirty }) {
  const [code, setCode] = useState(contract?.code ?? '');
  const [notes, setNotes] = useState(contract?.notes ?? '');
  const [error, setError] = useState(null);
  const codeLocked = contract?.status === 'SIGNED';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!code.trim()) {
      setError('Nhập số hợp đồng, ví dụ HĐ-2026/012');
      e.currentTarget.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    onSubmit({ ...(codeLocked ? {} : { code: code.trim() }), notes: notes.trim() || null });
  };

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate>
      <fieldset disabled={pending} className="flex flex-col gap-4">
        <Input
          label="Số hợp đồng"
          required
          value={code}
          disabled={codeLocked}
          hint={codeLocked ? 'Hợp đồng đã ký, không đổi số hợp đồng.' : undefined}
          onChange={(e) => {
            setCode(e.target.value);
            setError(null);
            onDirty();
          }}
          error={error}
          placeholder="Ví dụ: HĐ-2026/012…"
          autoComplete="off"
        />
        <Textarea
          label="Ghi chú nội bộ"
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            onDirty();
          }}
          placeholder="Ví dụ: Khách muốn thi công trước Tết, tạm ứng 30 % khi ký…"
        />
      </fieldset>
    </form>
  );
}
