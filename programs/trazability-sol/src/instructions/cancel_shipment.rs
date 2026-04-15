use anchor_lang::prelude::*;

use crate::error::TrazabilityError;
use crate::events::ShipmentStatusChanged;
use crate::state::{
    Actor, ActorRole, ActorStatus, ProgramConfig, Shipment, ShipmentStatus, TraceRecord,
};

#[derive(Accounts)]
pub struct CancelShipment<'info> {
    #[account(mut)]
    pub actor_signer: Signer<'info>,

    #[account(
        seeds = [b"actor", actor_signer.key().as_ref()],
        bump = actor.bump,
        constraint = actor.status == ActorStatus::Approved @ TrazabilityError::RoleNotApproved,
    )]
    pub actor: Account<'info, Actor>,

    #[account(mut)]
    pub shipment: Account<'info, Shipment>,

    #[account(
        mut,
        seeds = [b"config"],
        bump = config.bump,
    )]
    pub config: Account<'info, ProgramConfig>,

    #[account(
        init,
        payer = actor_signer,
        space = 8 + TraceRecord::INIT_SPACE,
        seeds = [
            b"trace",
            shipment.id.to_le_bytes().as_ref(),
            config.trace_count.to_le_bytes().as_ref()
        ],
        bump
    )]
    pub trace_record: Account<'info, TraceRecord>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<CancelShipment>) -> Result<()> {
    let actor = &ctx.accounts.actor;
    let is_admin = ctx.accounts.actor_signer.key() == ctx.accounts.config.authority;

    // Only Recipient or Admin can cancel
    require!(
        actor.role == ActorRole::Recipient || is_admin,
        TrazabilityError::UnauthorizedRole
    );

    let shipment = &ctx.accounts.shipment;

    // Cannot cancel from final states or DeliveryAttempt
    require!(
        !shipment.status.is_final()
            && shipment.status != ShipmentStatus::DeliveryAttempt,
        TrazabilityError::ShipmentFinalized
    );

    let clock = Clock::get()?;
    let previous_status = shipment.status;

    // Update shipment
    let shipment = &mut ctx.accounts.shipment;
    shipment.status = ShipmentStatus::Cancelled;
    shipment.last_updated = clock.unix_timestamp;
    if !is_admin {
        shipment.last_actor_role = ActorRole::Recipient;
    }

    // Create trace record
    let trace = &mut ctx.accounts.trace_record;
    trace.id = ctx.accounts.config.trace_count;
    trace.shipment_id = shipment.id;
    trace.product_id = shipment.product_id;
    trace.actor = ctx.accounts.actor_signer.key();
    trace.action = "shipment_cancelled".to_string();
    trace.previous_status = previous_status;
    trace.new_status = ShipmentStatus::Cancelled;
    trace.timestamp = clock.unix_timestamp;
    trace.details = "Shipment cancelled".to_string();
    trace.bump = ctx.bumps.trace_record;

    // Increment trace counter
    let config = &mut ctx.accounts.config;
    config.trace_count = config
        .trace_count
        .checked_add(1)
        .ok_or(TrazabilityError::CounterOverflow)?;

    emit!(ShipmentStatusChanged {
        shipment_id: shipment.id,
        previous_status: previous_status as u8,
        new_status: ShipmentStatus::Cancelled as u8,
        actor: ctx.accounts.actor_signer.key(),
        action: "shipment_cancelled".to_string(),
        timestamp: clock.unix_timestamp,
    });

    Ok(())
}
