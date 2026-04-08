use anchor_lang::prelude::*;

use crate::error::TrazabilityError;
use crate::events::ProductRegistered;
use crate::state::{Product, ProgramConfig};

#[derive(Accounts)]
#[instruction(product_id: u64)]
pub struct RegisterProduct<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,

    #[account(
        mut,
        seeds = [b"config"],
        bump = config.bump,
        constraint = authority.key() == config.authority @ TrazabilityError::AdminOnly,
    )]
    pub config: Account<'info, ProgramConfig>,

    #[account(
        init,
        payer = authority,
        space = 8 + Product::INIT_SPACE,
        seeds = [b"product", product_id.to_le_bytes().as_ref()],
        bump
    )]
    pub product: Account<'info, Product>,

    pub system_program: Program<'info, System>,
}

pub fn handler(
    ctx: Context<RegisterProduct>,
    product_id: u64,
    name: String,
    price: u64,
    description: String,
    quantity: u32,
    sku: u16,
    purchase_date: i64,
    is_iot: bool,
    wallet: Pubkey,
) -> Result<()> {
    require!(name.len() <= 100, TrazabilityError::StringTooLong);
    require!(description.len() <= 200, TrazabilityError::StringTooLong);

    let clock = Clock::get()?;
    let event_name = name.to_string();

    let product = &mut ctx.accounts.product;
    product.id = product_id;
    product.name = name;
    product.price = price;
    product.description = description;
    product.quantity = quantity;
    product.sku = sku;
    product.purchase_date = purchase_date;
    product.is_iot = is_iot;
    product.is_delivered = false;
    product.wallet = wallet;
    product.bump = ctx.bumps.product;

    let config = &mut ctx.accounts.config;
    config.product_count = config
        .product_count
        .checked_add(1)
        .ok_or(TrazabilityError::CounterOverflow)?;

    emit!(ProductRegistered {
        product_id,
        name: event_name,
        action: "product_registered".to_string(),
        timestamp: clock.unix_timestamp,
    });

    Ok(())
}
