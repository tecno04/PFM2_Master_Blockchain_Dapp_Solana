use anchor_lang::prelude::*;

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum ActorRole {
    Sender,
    Carrier,
    Hub,
    Recipient,
    Inspector,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum ActorStatus {
    Pending,
    Approved,
    Rejected,
}

#[account]
#[derive(InitSpace)]
pub struct Actor {
    pub wallet: Pubkey,
    #[max_len(50)]
    pub first_name: String,
    #[max_len(50)]
    pub last_name: String,
    #[max_len(20)]
    pub cuit: String,
    #[max_len(100)]
    pub address: String,
    #[max_len(20)]
    pub phone: String,
    pub role: ActorRole,
    pub status: ActorStatus,
    pub bump: u8,
}
