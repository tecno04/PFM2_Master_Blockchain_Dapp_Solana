use anchor_lang::prelude::*;

use crate::error::TrazabilityError;
use crate::events::{CheckpointRecorded, TempViolationDetected};
use crate::state::{
    Actor, ActorRole, ActorStatus, Checkpoint, CheckpointType, Product, ProgramConfig, Shipment,
};

#[derive(Accounts)]
#[instruction(checkpoint_id: u64)]
pub struct RecordCheckpoint<'info> {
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
        space = 8 + Checkpoint::INIT_SPACE,
        seeds = [
            b"checkpoint",
            shipment.id.to_le_bytes().as_ref(),
            checkpoint_id.to_le_bytes().as_ref()
        ],
        bump
    )]
    pub checkpoint: Account<'info, Checkpoint>,

    #[account(
        seeds = [b"product", shipment.product_id.to_le_bytes().as_ref()],
        bump = product.bump,
    )]
    pub product: Account<'info, Product>,

    pub system_program: Program<'info, System>,
}

// Cold chain temperature range: -20.0°C to 8.0°C (stored as *10: -200 to 80)
const COLD_CHAIN_MIN: i16 = -200;
const COLD_CHAIN_MAX: i16 = 80;

pub fn handler(
    ctx: Context<RecordCheckpoint>,
    checkpoint_id: u64,
    location: String,
    checkpoint_type: CheckpointType,
    metadata: String,
    temperature: i16,
    humidity: u8,
) -> Result<()> {
    let actor = &ctx.accounts.actor;

    // Only Carrier or Hub can record checkpoints
    require!(
        actor.role == ActorRole::Carrier || actor.role == ActorRole::Hub,
        TrazabilityError::UnauthorizedRole
    );

    require!(location.len() <= 100, TrazabilityError::StringTooLong);
    require!(metadata.len() <= 500, TrazabilityError::StringTooLong);
    require!(humidity <= 100, TrazabilityError::InvalidHumidity);

    let shipment = &ctx.accounts.shipment;
    require!(
        checkpoint_id == shipment.checkpoint_count as u64,
        TrazabilityError::InvalidStatusTransition
    );

    let clock = Clock::get()?;

    // Populate checkpoint
    let cp = &mut ctx.accounts.checkpoint;
    cp.id = checkpoint_id;
    cp.shipment_id = shipment.id;
    cp.actor = ctx.accounts.actor_signer.key();
    cp.location = location;
    cp.checkpoint_type = checkpoint_type;
    cp.timestamp = clock.unix_timestamp;
    cp.metadata = metadata;
    cp.temperature = temperature;
    cp.humidity = humidity;
    cp.bump = ctx.bumps.checkpoint;

    // Increment counters
    let shipment = &mut ctx.accounts.shipment;
    shipment.checkpoint_count = shipment
        .checkpoint_count
        .checked_add(1)
        .ok_or(TrazabilityError::CounterOverflow)?;

    let config = &mut ctx.accounts.config;
    config.checkpoint_count = config
        .checkpoint_count
        .checked_add(1)
        .ok_or(TrazabilityError::CounterOverflow)?;

    // Check cold chain violation
    if shipment.requires_cold_chain && (temperature < COLD_CHAIN_MIN || temperature > COLD_CHAIN_MAX) {
        let product_name = &ctx.accounts.product.name;
        emit!(TempViolationDetected {
            shipment_id: shipment.id,
            temperature,
            checkpoint_id,
            action: format!(
                "TEMP VIOLATION - Product: {}, Detected: {}°C, Allowed range: {}°C to {}°C",
                product_name,
                temperature as f64 / 10.0,
                COLD_CHAIN_MIN as f64 / 10.0,
                COLD_CHAIN_MAX as f64 / 10.0
            ),
            timestamp: clock.unix_timestamp,
        });
    }

    emit!(CheckpointRecorded {
        checkpoint_id,
        shipment_id: shipment.id,
        checkpoint_type: checkpoint_type as u8,
        actor: ctx.accounts.actor_signer.key(),
        action: "checkpoint_recorded".to_string(),
        timestamp: clock.unix_timestamp,
    });

    Ok(())
}
