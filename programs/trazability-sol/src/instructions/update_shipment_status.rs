use anchor_lang::prelude::*;

use crate::error::TrazabilityError;
use crate::events::{ProductDelivered, ShipmentStatusChanged};
use crate::state::{
    Actor, ActorRole, ActorStatus, Product, ProgramConfig, Shipment, ShipmentStatus, TraceRecord,
};

#[derive(Accounts)]
#[instruction(new_status: ShipmentStatus)]
pub struct UpdateShipmentStatus<'info> {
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

    /// Only required when new_status == Delivered, otherwise can be the same account as shipment
    #[account(mut)]
    pub product: Option<Account<'info, Product>>,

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

fn validate_role_for_status(role: &ActorRole, new_status: &ShipmentStatus) -> Result<()> {
    let allowed = match new_status {
        ShipmentStatus::InTransit => matches!(
            role,
            ActorRole::Sender | ActorRole::Carrier | ActorRole::Hub
        ),
        ShipmentStatus::Pending => matches!(role, ActorRole::Sender | ActorRole::Hub),
        ShipmentStatus::HubIn | ShipmentStatus::HubOut => matches!(role, ActorRole::Hub),
        ShipmentStatus::DeliveryAttempt | ShipmentStatus::Delivered => {
            matches!(role, ActorRole::Carrier)
        }
        ShipmentStatus::Cancelled | ShipmentStatus::Returned => {
            matches!(role, ActorRole::Recipient)
        }
        ShipmentStatus::Created => false,
    };

    require!(allowed, TrazabilityError::UnauthorizedRole);
    Ok(())
}

fn validate_identity(actor_key: &Pubkey, actor_role: &ActorRole, shipment: &Shipment) -> Result<()> {
    let authorized = match actor_role {
        ActorRole::Sender => *actor_key == shipment.sender,
        ActorRole::Carrier => *actor_key == shipment.carrier,
        ActorRole::Hub => *actor_key == shipment.hub,
        ActorRole::Recipient => *actor_key == shipment.recipient,
        // Inspector and Admin skip identity check (Admin bypasses role check anyway)
        _ => true,
    };
    require!(authorized, TrazabilityError::UnauthorizedActorForShipment);
    Ok(())
}

fn validate_sequence(actor_role: &ActorRole, shipment: &Shipment) -> Result<()> {
    // Carrier cannot act if last actor was Sender (must go through hub first)
    if *actor_role == ActorRole::Carrier {
        require!(
            shipment.last_actor_role != ActorRole::Sender,
            TrazabilityError::InvalidActorSequence
        );
    }
    Ok(())
}

pub fn handler(
    ctx: Context<UpdateShipmentStatus>,
    new_status: ShipmentStatus,
    action: String,
    details: String,
) -> Result<()> {
    require!(action.len() <= 50, TrazabilityError::StringTooLong);
    require!(details.len() <= 200, TrazabilityError::StringTooLong);

    let actor = &ctx.accounts.actor;
    let shipment = &ctx.accounts.shipment;
    let is_admin = ctx.accounts.actor_signer.key() == ctx.accounts.config.authority;

    // Inspector cannot change status
    require!(
        actor.role != ActorRole::Inspector,
        TrazabilityError::InspectorReadOnly
    );

    if !is_admin {
        // Validate role is allowed for this status transition
        validate_role_for_status(&actor.role, &new_status)?;

        // Validate signer is the assigned actor for this shipment
        validate_identity(&ctx.accounts.actor_signer.key(), &actor.role, shipment)?;

        // Validate actor sequence: sender -> hub -> carrier
        validate_sequence(&actor.role, shipment)?;
    }

    // Validate status transition
    let previous_status = shipment.status;
    require!(
        previous_status.valid_transition(new_status),
        TrazabilityError::InvalidStatusTransition
    );

    let clock = Clock::get()?;
    let actor_role = actor.role;

    // Update shipment
    let shipment = &mut ctx.accounts.shipment;
    shipment.status = new_status;
    shipment.last_updated = clock.unix_timestamp;
    shipment.last_actor_role = actor_role;

    // If delivered, set date and mark product
    if new_status == ShipmentStatus::Delivered {
        shipment.date_delivered = clock.unix_timestamp;

        if let Some(product) = &mut ctx.accounts.product {
            product.is_delivered = true;

            emit!(ProductDelivered {
                product_id: product.id,
                shipment_id: shipment.id,
                action: "product_delivered".to_string(),
                timestamp: clock.unix_timestamp,
            });
        }
    }

    // Determine action and details based on status
    let trace_action = if new_status == ShipmentStatus::Delivered {
        "status_product_delivered".to_string()
    } else {
        "status_changed".to_string()
    };

    let trace_details = if let Some(product) = &ctx.accounts.product {
        format!(
            "Product: {} - Price: {}. {}",
            product.name, product.price, details
        )
    } else {
        details
    };

    // Create trace record
    let trace = &mut ctx.accounts.trace_record;
    trace.id = ctx.accounts.config.trace_count;
    trace.shipment_id = shipment.id;
    trace.product_id = shipment.product_id;
    trace.actor = ctx.accounts.actor_signer.key();
    trace.action = trace_action;
    trace.previous_status = previous_status;
    trace.new_status = new_status;
    trace.timestamp = clock.unix_timestamp;
    trace.details = trace_details;
    trace.bump = ctx.bumps.trace_record;

    // Increment trace counter
    let config = &mut ctx.accounts.config;
    config.trace_count = config
        .trace_count
        .checked_add(1)
        .ok_or(TrazabilityError::CounterOverflow)?;

    let event_action = if new_status == ShipmentStatus::Delivered {
        "status_product_delivered".to_string()
    } else {
        "status_changed".to_string()
    };

    emit!(ShipmentStatusChanged {
        shipment_id: shipment.id,
        previous_status: previous_status as u8,
        new_status: new_status as u8,
        actor: ctx.accounts.actor_signer.key(),
        action: event_action,
        timestamp: clock.unix_timestamp,
    });

    Ok(())
}
