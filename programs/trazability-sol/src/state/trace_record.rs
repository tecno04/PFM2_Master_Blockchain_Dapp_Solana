use anchor_lang::prelude::*;

use super::ShipmentStatus;

#[account]
#[derive(InitSpace)]
pub struct TraceRecord {
    pub id: u64,
    pub shipment_id: u64,
    pub product_id: u64,
    pub actor: Pubkey,
    #[max_len(50)]
    pub action: String,
    pub previous_status: ShipmentStatus,
    pub new_status: ShipmentStatus,
    pub timestamp: i64,
    #[max_len(200)]
    pub details: String,
    pub bump: u8,
}
