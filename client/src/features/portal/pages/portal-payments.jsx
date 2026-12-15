
import { useParams } from 'react-router-dom';
import PaymentPanel from '../../payments/components/payment-panel';

export default function PortalPayments() {
  const { projectId } = useParams();
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold md:text-2xl">Thanh toán</h1>
      <PaymentPanel projectId={projectId} portal />
    </div>
  );
}
