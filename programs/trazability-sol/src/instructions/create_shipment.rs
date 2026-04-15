use anchor_lang::prelude::*;

use crate::error::TrazabilityError;
use crate::events::ShipmentCreated;
use crate::state::{
    Actor, ActorRole, ActorStatus, Product, ProgramConfig, Shipment, ShipmentStatus, TraceRecord,
};

#[derive(Accounts)]
#[instruction(shipment_id: u64, recipient: Pubkey, carrier: Pubkey, hub: Pubkey)]
pub struct CreateShipment<'info> {
    #[account(mut)]
    pub sender_signer: Signer<'info>,

    #[account(
        seeds = [b"actor", sender_signer.key().as_ref()],
        bump = sender_actor.bump,
        constraint = sender_actor.status == ActorStatus::Approved @ TrazabilityError::RoleNotApproved,
        constraint = sender_actor.role == ActorRole::Sender @ TrazabilityError::UnauthorizedRole,
    )]
    pub sender_actor: Account<'info, Actor>,

    #[account(
        seeds = [b"actor", hub.as_ref()],
        bump = hub_actor.bump,
        constraint = hub_actor.role == ActorRole::Hub @ TrazabilityError::UnauthorizedRole,
        constraint = hub_actor.status == ActorStatus::Approved @ TrazabilityError::RoleNotApproved,
    )]
    pub hub_actor: Account<'info, Actor>,

    #[account(
        seeds = [b"actor", carrier.as_ref()],
        bump = carrier_actor.bump,
        constraint = carrier_actor.role == ActorRole::Carrier @ TrazabilityError::UnauthorizedRole,
        constraint = carrier_actor.status == ActorStatus::Approved @ TrazabilityError::RoleNotApproved,
    )]
    pub carrier_actor: Account<'info, Actor>,

    #[account(
        mut,
        seeds = [b"config"],
        bump = config.bump,
    )]
    pub config: Account<'info, ProgramConfig>,

    #[account(
        constraint = product.is_delivered == false @ TrazabilityError::ProductAlreadyDelivered,
    )]
    pub product: Account<'info, Product>,

    #[account(
        init,
        payer = sender_signer,
        space = 8 + Shipment::INIT_SPACE,
        seeds = [b"shipment", shipment_id.to_le_bytes().as_ref()],
        bump
    )]
    pub shipment: Account<'info, Shipment>,

    #[account(
        init,
        payer = sender_signer,
        space = 8 + TraceRecord::INIT_SPACE,
        seeds = [b"trace", shipment_id.to_le_bytes().as_ref(), config.trace_count.to_le_bytes().as_ref()],
        bump
    )]
    pub trace_record: Account<'info, TraceRecord>,

    pub system_program: Program<'info, System>,
}

pub fn handler(
    ctx: Context<CreateShipment>,
    shipment_id: u64,
    recipient: Pubkey,
    carrier: Pubkey,
    hub: Pubkey,
    origin: String,
    destination: String,
    requires_cold_chain: bool,
) -> Result<()> {
    let config = &ctx.accounts.config;
    require!(
        shipment_id == config.shipment_count,
        TrazabilityError::InvalidStatusTransition
    );

    require!(origin.len() <= 100, TrazabilityError::StringTooLong);
    require!(destination.len() <= 100, TrazabilityError::StringTooLong);

    let clock = Clock::get()?;
    let product_id = ctx.accounts.product.id;

    // Populate shipment
    let shipment = &mut ctx.accounts.shipment;
    shipment.id = shipment_id;
    shipment.sender = ctx.accounts.sender_signer.key();
    shipment.recipient = recipient;
    shipment.carrier = carrier;
    shipment.hub = hub;
    shipment.product_id = product_id;
    shipment.origin = origin;
    shipment.destination = destination;
    shipment.date_created = clock.unix_timestamp;
    shipment.date_delivered = 0;
    shipment.status = ShipmentStatus::Created;
    shipment.checkpoint_count = 1;
    shipment.incident_count = 1;
    shipment.requires_cold_chain = requires_cold_chain;
    shipment.last_updated = clock.unix_timestamp;
    shipment.last_actor_role = ActorRole::Sender;
    shipment.bump = ctx.bumps.shipment;

    // Create trace record
    let trace = &mut ctx.accounts.trace_record;
    trace.id = config.trace_count;
    trace.shipment_id = shipment_id;
    trace.product_id = product_id;
    trace.actor = ctx.accounts.sender_signer.key();
    trace.action = "shipment_created".to_string();
    trace.previous_status = ShipmentStatus::Created;
    trace.new_status = ShipmentStatus::Created;
    trace.timestamp = clock.unix_timestamp;
    trace.details = "Shipment created".to_string();
    trace.bump = ctx.bumps.trace_record;

    // Increment counters
    let config = &mut ctx.accounts.config;
    config.shipment_count = config
        .shipment_count
        .checked_add(1)
        .ok_or(TrazabilityError::CounterOverflow)?;
    config.trace_count = config
        .trace_count
        .checked_add(1)
        .ok_or(TrazabilityError::CounterOverflow)?;

    emit!(ShipmentCreated {
        shipment_id,
        sender: ctx.accounts.sender_signer.key(),
        product_id,
        action: "shipment_created".to_string(),
        timestamp: clock.unix_timestamp,
    });

    Ok(())
}
