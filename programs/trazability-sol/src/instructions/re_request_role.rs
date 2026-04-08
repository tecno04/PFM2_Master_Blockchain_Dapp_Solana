use anchor_lang::prelude::*;

use crate::error::TrazabilityError;
use crate::events::RoleRequested;
use crate::state::{Actor, ActorRole, ActorStatus};

#[derive(Accounts)]
pub struct ReRequestRole<'info> {
    #[account(mut)]
    pub user: Signer<'info>,

    #[account(
        mut,
        seeds = [b"actor", user.key().as_ref()],
        bump = actor.bump,
        constraint = actor.status == ActorStatus::Rejected @ TrazabilityError::CannotReRequest,
    )]
    pub actor: Account<'info, Actor>,
}

pub fn handler(
    ctx: Context<ReRequestRole>,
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
    actor.first_name = first_name;
    actor.last_name = last_name;
    actor.cuit = cuit;
    actor.address = address;
    actor.phone = phone;
    actor.role = role;
    actor.status = ActorStatus::Pending;

    let clock = Clock::get()?;
    emit!(RoleRequested {
        wallet: actor.wallet,
        role: actor.role as u8,
        action: "role_re_requested".to_string(),
        timestamp: clock.unix_timestamp,
    });

    Ok(())
}
