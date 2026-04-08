use anchor_lang::prelude::*;

#[account]
#[derive(InitSpace)]
pub struct ProgramConfig {
    pub authority: Pubkey,
    pub shipment_count: u64,
    pub checkpoint_count: u64,
    pub incident_count: u64,
    pub product_count: u64,
    pub trace_count: u64,
    pub geo_count: u64,
    pub bump: u8,
}
