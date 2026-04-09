use anchor_lang::prelude::*;

#[account]
#[derive(InitSpace)]
pub struct Product {
    pub id: u64,
    #[max_len(100)]
    pub name: String,
    pub price: u64,
    #[max_len(200)]
    pub description: String,
    pub quantity: u32,
    pub sku: u16,
    pub purchase_date: i64,
    pub is_iot: bool,
    pub is_delivered: bool,
    pub wallet: Pubkey,
    pub bump: u8,
}
