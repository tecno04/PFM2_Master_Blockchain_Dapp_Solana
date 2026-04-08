use anchor_lang::prelude::*;

use crate::error::TrazabilityError;
use crate::events::RoleRequested;
use crate::state::{Actor, ActorRole, ActorStatus};

#[derive(Accounts)]
pub struct RequestRole<'info> {
    #[account(mut)]
    pub user: Signer<'info>,

    #[account(
        init,
        payer = user,
        space = 8 + Actor::INIT_SPACE,
        seeds = [b"actor", user.key().as_ref()],
        bump
    )]
    pub actor: Account<'info, Actor>,

    pub system_program: Program<'info, System>,
}

pub fn handler(
    ctx: Context<RequestRole>,
    first_name: String,
    last_name: String,
    cuit: String,
    address: String,
    phone: String,
    role: ActorRole,
) -> Result<()> {
    require!(first_name.len() <= 50, TrazabilityError::StringTooLong);
    require!(last_name.len() <= 50, TrazabilityError::StringTooLong);
    require!(cuit.len() <= 20, TrazabilityError::StringTooLong);
    require!(address.len() <= 100, TrazabilityError::StringTooLong);
    require!(phone.len() <= 20, TrazabilityError::StringTooLong);

    let actor = &mut ctx.accounts.actor;
    actor.wallet = ctx.accounts.user.key();
    actor.first_name = first_name;
    actor.last_name = last_name;
    actor.cuit = cuit;
    actor.address = address;
    actor.phone = phone;
    actor.role = role;
    actor.status = ActorStatus::Pending;
    actor.bump = ctx.bumps.actor;

    let clock = Clock::get()?;
    emit!(RoleRequested {
        wallet: actor.wallet,
        role: actor.role as u8,
        action: "role_requested".to_string(),
        timestamp: clock.unix_timestamp,
    });

    Ok(())
}
