use anchor_lang::prelude::*;

#[account]
#[derive(InitSpace)]
pub struct GeoLocation {
    pub id: u64,
    pub shipment_id: u64,
    pub latitude: i64,
    pub longitude: i64,
    pub timestamp: i64,
    pub bump: u8,
}
