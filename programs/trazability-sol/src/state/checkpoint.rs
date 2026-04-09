use anchor_lang::prelude::*;

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum CheckpointType {
    Pickup,
    HubIn,
    HubOut,
    Transit,
    DeliveryAttempt,
    Delivered,
    SensorData,
}

#[account]
#[derive(InitSpace)]
pub struct Checkpoint {
    pub id: u64,
    pub shipment_id: u64,
    pub actor: Pubkey,
    #[max_len(100)]
    pub location: String,
    pub checkpoint_type: CheckpointType,
    pub timestamp: i64,
    #[max_len(500)]
    pub metadata: String,
    pub temperature: i16,
    pub humidity: u8,
    pub bump: u8,
}
