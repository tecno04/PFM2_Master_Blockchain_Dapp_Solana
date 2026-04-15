use anchor_lang::prelude::*;

use crate::error::TrazabilityError;
use crate::events::{DeliveryConfirmed, ProductDelivered};
use crate::state::{
    Actor, ActorRole, ActorStatus, Product, ProgramConfig, Shipment, ShipmentStatus, TraceRecord,
};

#[derive(Accounts)]
pub struct ConfirmDelivery<'info> {
    #[account(mut)]
    pub carrier_signer: Signer<'info>,

    #[account(
        seeds = [b"actor", carrier_signer.key().as_ref()],
        bump = actor.bump,
        constraint = actor.status == ActorStatus::Approved @ TrazabilityError::RoleNotApproved,
        constraint = actor.role == ActorRole::Carrier @ TrazabilityError::UnauthorizedRole,
    )]
    pub actor: Account<'info, Actor>,

    #[account(
        mut,
        constraint = shipment.status == ShipmentStatus::DeliveryAttempt @ TrazabilityError::InvalidStatusTransition,
    )]
    pub shipment: Account<'info, Shipment>,

    #[account(
        mut,
        seeds = [b"product", shipment.product_id.to_le_bytes().as_ref()],
        bump = product.bump,
    )]
    pub product: Account<'info, Product>,

    #[account(
        mut,
        seeds = [b"config"],
        bump = config.bump,
    )]
    pub config: Account<'info, ProgramConfig>,

    #[account(
        init,
        payer = carrier_signer,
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

pub fn handler(ctx: Context<ConfirmDelivery>) -> Result<()> {
    let clock = Clock::get()?;
    let previous_status = ctx.accounts.shipment.status;

    // Update shipment
    let shipment = &mut ctx.accounts.shipment;
    shipment.status = ShipmentStatus::Delivered;
    shipment.date_delivered = clock.unix_timestamp;
    shipment.last_updated = clock.unix_timestamp;
    shipment.last_actor_role = ActorRole::Carrier;

    // Mark product as delivered
    let product = &mut ctx.accounts.product;
    product.is_delivered = true;

    // Create trace record
    let trace = &mut ctx.accounts.trace_record;
    trace.id = ctx.accounts.config.trace_count;
    trace.shipment_id = shipment.id;
    trace.product_id = shipment.product_id;
    trace.actor = ctx.accounts.carrier_signer.key();
    trace.action = "status_product_delivered".to_string();
    trace.previous_status = previous_status;
    trace.new_status = ShipmentStatus::Delivered;
    trace.timestamp = clock.unix_timestamp;
    let actor = &ctx.accounts.actor;
    trace.details = format!(
        "Delivered by {} {} (wallet: {}). Product: {} - Price: {}",
        actor.first_name,
        actor.last_name,
        ctx.accounts.carrier_signer.key(),
        product.name,
        product.price
    );
    trace.bump = ctx.bumps.trace_record;

    // Increment trace counter
    let config = &mut ctx.accounts.config;
    config.trace_count = config
        .trace_count
        .checked_add(1)
        .ok_or(TrazabilityError::CounterOverflow)?;

    emit!(DeliveryConfirmed {
        shipment_id: shipment.id,
        recipient: shipment.recipient,
        action: "delivery_confirmed".to_string(),
        timestamp: clock.unix_timestamp,
    });

    emit!(ProductDelivered {
        product_id: product.id,
        shipment_id: shipment.id,
        action: "product_delivered".to_string(),
        timestamp: clock.unix_timestamp,
    });

    Ok(())
}
