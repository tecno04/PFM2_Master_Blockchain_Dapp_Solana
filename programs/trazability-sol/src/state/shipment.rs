use anchor_lang::prelude::*;
use crate::state::ActorRole;

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum ShipmentStatus {
    Created,
    InTransit,
    HubIn,
    Pending,
    HubOut,
    DeliveryAttempt,
    Delivered,
    Returned,
    Cancelled,
}

impl ShipmentStatus {
    pub fn is_final(&self) -> bool {
        matches!(self, Self::Delivered | Self::Cancelled)
    }

    pub fn valid_transition(&self, new_status: Self) -> bool {
        matches!(
            (self, new_status),
            // Flujo normal
            (Self::Created, Self::InTransit)
                | (Self::InTransit, Self::HubIn)
                | (Self::HubIn, Self::Pending)
                | (Self::Pending, Self::HubOut)
                | (Self::HubOut, Self::InTransit)
                | (Self::InTransit, Self::DeliveryAttempt)
                | (Self::DeliveryAttempt, Self::Delivered)
                // Returned reinicia ciclo
                | (Self::Returned, Self::InTransit)
                // Cancelled desde cualquier estado NO final y NO DeliveryAttempt
                | (Self::Created, Self::Cancelled)
                | (Self::InTransit, Self::Cancelled)
                | (Self::HubIn, Self::Cancelled)
                | (Self::Pending, Self::Cancelled)
                | (Self::HubOut, Self::Cancelled)
                | (Self::Returned, Self::Cancelled)
                // Returned desde cualquier estado NO final y NO DeliveryAttempt
                | (Self::Created, Self::Returned)
                | (Self::InTransit, Self::Returned)
                | (Self::HubIn, Self::Returned)
                | (Self::Pending, Self::Returned)
                | (Self::HubOut, Self::Returned)
        )
    }
}

#[account]
#[derive(InitSpace)]
pub struct Shipment {
    pub id: u64,
    pub sender: Pubkey,
    pub recipient: Pubkey,
    pub carrier: Pubkey,
    pub hub: Pubkey,
    pub product_id: u64,
    #[max_len(100)]
    pub origin: String,
    #[max_len(100)]
    pub destination: String,
    pub date_created: i64,
    pub date_delivered: i64,
    pub status: ShipmentStatus,
    pub checkpoint_count: u32,
    pub incident_count: u32,
    pub requires_cold_chain: bool,
    pub last_updated: i64,
    pub last_actor_role: ActorRole,
    pub bump: u8,
}
