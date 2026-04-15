import { useParams, useNavigate, useSearchParams } from 'react-router';
import { useShipment } from '../../hooks/queries/useShipment';
import { useProduct } from '../../hooks/queries/useProduct';
import { useTraceRecords } from '../../hooks/queries/useTraceRecords';
import { useCheckpoints } from '../../hooks/queries/useCheckpoints';
import { useIncidents } from '../../hooks/queries/useIncidents';
import { useGeoLocations } from '../../hooks/queries/useGeoLocations';
import { useActorRole } from '../../hooks/useActorRole';
import { useIsAdmin } from '../../hooks/useIsAdmin';
import ShipmentProductInfo from '../../components/shipments/ShipmentProductInfo';
import ShipmentDetail from '../../components/shipments/ShipmentDetail';
import ShipmentTimeline from '../../components/shipments/ShipmentTimeline';
import CheckpointsGrid from '../../components/shipments/CheckpointsGrid';
import IncidentsGrid from '../../components/shipments/IncidentsGrid';
import ShipmentTrackingMap from '../../components/shipments/ShipmentTrackingMap';
import ShipmentEvents from '../../components/shipments/ShipmentEvents';
import ChangeStatusModal from '../../components/modals/ChangeStatusModal';
import CancelShipmentModal from '../../components/modals/CancelShipmentModal';
import ConfirmDeliveryModal from '../../components/modals/ConfirmDeliveryModal';
import ReturnShipmentModal from '../../components/modals/ReturnShipmentModal';
import RecordCheckpointModal from '../../components/modals/RecordCheckpointModal';
import ReportIncidentModal from '../../components/modals/ReportIncidentModal';

import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorFallback from '../../components/common/ErrorFallback';
import { useState } from 'react';

export default function ShipmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const shipmentId = Number(id);

  const { role } = useActorRole();
  const isAdmin = useIsAdmin();

  const { data: shipment, isLoading: loadingShipment, error: shipmentError } = useShipment(shipmentId);
  const productId = shipment?.productId?.toNumber() ?? 0;
  const { data: product, isLoading: loadingProduct } = useProduct(productId);
  const { data: traceRecords = [] } = useTraceRecords(shipmentId);
  const { data: checkpoints = [] } = useCheckpoints(shipmentId);
  const { data: incidents = [] } = useIncidents(shipmentId);
  const { data: geoLocations = [] } = useGeoLocations(shipmentId);

  const [modalType, setModalType] = useState<string | null>(null);

  const isModalOpen = searchParams.get('openModal') === 'true';

  const handleOpenModal = (type: string) => {
    setModalType(type);
    setSearchParams({ openModal: 'true' });
  };

  if (loadingShipment || loadingProduct) return <LoadingSpinner />;
  if (shipmentError) return <ErrorFallback error={shipmentError} />;
  if (!shipment) return <ErrorFallback error={new Error('Envio no encontrado')} />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="text-gray-400 hover:text-white text-sm mb-4"
      >
        &larr; Volver
      </button>

      <h1 className="text-2xl font-bold mb-6">Detalle del Envio #{shipmentId}</h1>

      {/* Top: Product + Shipment Info (left 60%) | Timeline (right 40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-4">
        <div className="lg:col-span-3 space-y-4">
          {product && <ShipmentProductInfo product={product} />}
          <ShipmentDetail
            shipment={shipment}
            role={role}
            isAdmin={isAdmin}
            onOpenModal={handleOpenModal}
          />
        </div>
        <div className="lg:col-span-2">
          <ShipmentTimeline
            traceRecords={traceRecords}
            productName={product?.name ?? 'Producto'}
          />
        </div>
      </div>

      {/* Middle: Checkpoints (left) | Incidents (right) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <CheckpointsGrid checkpoints={checkpoints} />
        <IncidentsGrid incidents={incidents} />
      </div>

      {/* Map full width */}
      <div className="mb-4">
        <ShipmentTrackingMap
          geoLocations={geoLocations}
          shipmentStatus={shipment.status}
        />
      </div>

      {/* Events full width */}
      <ShipmentEvents traceRecords={traceRecords} />

      {/* Modals */}
      {isModalOpen && modalType === 'changeStatus' && (
        <ChangeStatusModal
          shipmentId={shipmentId}
          productId={productId}
          currentStatus={shipment.status}
          role={role}
          isAdmin={isAdmin}
        />
      )}
      {isModalOpen && modalType === 'cancel' && (
        <CancelShipmentModal shipmentId={shipmentId} />
      )}
      {isModalOpen && modalType === 'confirm' && (
        <ConfirmDeliveryModal shipmentId={shipmentId} />
      )}
      {isModalOpen && modalType === 'return' && (
        <ReturnShipmentModal shipmentId={shipmentId} productId={productId} />
      )}
      {isModalOpen && modalType === 'checkpoint' && (
        <RecordCheckpointModal shipmentId={shipmentId} checkpointId={shipment.checkpointCount} />
      )}
      {isModalOpen && modalType === 'incident' && (
        <ReportIncidentModal shipmentId={shipmentId} incidentId={shipment.incidentCount} />
      )}

    </div>
  );
}
