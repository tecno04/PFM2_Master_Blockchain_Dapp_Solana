use anchor_lang::prelude::*;

use crate::error::TrazabilityError;
use crate::events::RoleApproved;
use crate::state::{Actor, ActorStatus, ProgramConfig};

#[derive(Accounts)]
pub struct ApproveRole<'info> {
    pub authority: Signer<'info>,

    #[account(
        seeds = [b"config"],
        bump = config.bump,
        constraint = authority.key() == config.authority @ TrazabilityError::AdminOnly,
    )]
    pub config: Account<'info, ProgramConfig>,

    #[account(
        mut,
        constraint = actor.status == ActorStatus::Pending @ TrazabilityError::RoleNotApproved,
    )]
    pub actor: Account<'info, Actor>,
}

pub fn handler(ctx: Context<ApproveRole>) -> Result<()> {
    let actor = &mut ctx.accounts.actor;
    actor.status = ActorStatus::Approved;

    let clock = Clock::get()?;
    emit!(RoleApproved {
        wallet: actor.wallet,
        role: actor.role as u8,
        action: "role_approved".to_string(),
        timestamp: clock.unix_timestamp,
    });

    Ok(())
}
