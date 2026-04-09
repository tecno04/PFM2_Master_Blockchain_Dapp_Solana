use anchor_lang::prelude::*;

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum IncidentType {
    Delay,
    Damage,
    Lost,
    TempViolation,
    Unauthorized,
}

#[account]
#[derive(InitSpace)]
pub struct Incident {
    pub id: u64,
    pub shipment_id: u64,
    pub incident_type: IncidentType,
    pub reporter: Pubkey,
    #[max_len(500)]
    pub description: String,
    pub timestamp: i64,
    pub resolved: bool,
    pub bump: u8,
}
