
import { useParams } from 'react-router-dom';
import WarrantyPanel from '../../warranty/components/warranty-panel';

export default function PortalWarranty() {
  const { projectId } = useParams();
  return <WarrantyPanel key={projectId} projectId={projectId} portal />;
}
