use anchor_lang::prelude::*;

#[event]
pub struct ShipmentCreated {
    pub shipment_id: u64,
    pub sender: Pubkey,
    pub product_id: u64,
    pub action: String,
    pub timestamp: i64,
}

#[event]
pub struct ShipmentStatusChanged {
    pub shipment_id: u64,
    pub previous_status: u8,
    pub new_status: u8,
    pub actor: Pubkey,
    pub action: String,
    pub timestamp: i64,
}

#[event]
pub struct CheckpointRecorded {
    pub checkpoint_id: u64,
    pub shipment_id: u64,
    pub checkpoint_type: u8,
    pub actor: Pubkey,
    pub action: String,
    pub timestamp: i64,
}

#[event]
pub struct DeliveryConfirmed {
    pub shipment_id: u64,
    pub recipient: Pubkey,
    pub action: String,
    pub timestamp: i64,
}

#[event]
pub struct IncidentReported {
    pub incident_id: u64,
    pub shipment_id: u64,
    pub incident_type: u8,
    pub reporter: Pubkey,
    pub action: String,
    pub timestamp: i64,
}

#[event]
pub struct IncidentResolved {
    pub incident_id: u64,
    pub shipment_id: u64,
    pub resolver: Pubkey,
    pub action: String,
    pub timestamp: i64,
}

#[event]
pub struct TempViolationDetected {
    pub shipment_id: u64,
    pub temperature: i16,
    pub checkpoint_id: u64,
    pub action: String,
    pub timestamp: i64,
}

#[event]
pub struct RoleRequested {
    pub wallet: Pubkey,
    pub role: u8,
    pub action: String,
    pub timestamp: i64,
}

#[event]
pub struct RoleApproved {
    pub wallet: Pubkey,
    pub role: u8,
    pub action: String,
    pub timestamp: i64,
}

#[event]
pub struct RoleRejected {
    pub wallet: Pubkey,
    pub role: u8,
    pub action: String,
    pub timestamp: i64,
}

#[event]
pub struct ProductRegistered {
    pub product_id: u64,
    pub name: String,
    pub action: String,
    pub timestamp: i64,
}

#[event]
pub struct ProductDelivered {
    pub product_id: u64,
    pub shipment_id: u64,
    pub action: String,
    pub timestamp: i64,
}

#[event]
pub struct GeoLocationRecorded {
    pub geo_id: u64,
    pub shipment_id: u64,
    pub latitude: i64,
    pub longitude: i64,
    pub action: String,
    pub timestamp: i64,
}
