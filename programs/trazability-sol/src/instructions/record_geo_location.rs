use anchor_lang::prelude::*;

use crate::error::TrazabilityError;
use crate::events::GeoLocationRecorded;
use crate::state::{Actor, ActorRole, ActorStatus, GeoLocation, ProgramConfig, Shipment};

#[derive(Accounts)]
pub struct RecordGeoLocation<'info> {
    #[account(mut)]
    pub actor_signer: Signer<'info>,

    #[account(
        seeds = [b"actor", actor_signer.key().as_ref()],
        bump = actor.bump,
        constraint = actor.status == ActorStatus::Approved @ TrazabilityError::RoleNotApproved,
        constraint = actor.role != ActorRole::Inspector @ TrazabilityError::InspectorReadOnly,
    )]
    pub actor: Account<'info, Actor>,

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
        space = 8 + GeoLocation::INIT_SPACE,
        seeds = [
            b"geo",
            shipment.id.to_le_bytes().as_ref(),
            config.geo_count.to_le_bytes().as_ref()
        ],
        bump
    )]
    pub geo_location: Account<'info, GeoLocation>,

    pub system_program: Program<'info, System>,
}

pub fn handler(
    ctx: Context<RecordGeoLocation>,
    latitude: i64,
    longitude: i64,
) -> Result<()> {
    let clock = Clock::get()?;
    let geo_id = ctx.accounts.config.geo_count;

    let actor_key = ctx.accounts.actor_signer.key();
    let actor_role = ctx.accounts.actor.role;

    let geo = &mut ctx.accounts.geo_location;
    geo.id = geo_id;
    geo.shipment_id = ctx.accounts.shipment.id;
    geo.latitude = latitude;
    geo.longitude = longitude;
    geo.timestamp = clock.unix_timestamp;
    geo.actor = actor_key;
    geo.actor_role = actor_role;
    geo.bump = ctx.bumps.geo_location;

    let config = &mut ctx.accounts.config;
    config.geo_count = config
        .geo_count
        .checked_add(1)
        .ok_or(TrazabilityError::CounterOverflow)?;

    emit!(GeoLocationRecorded {
        geo_id,
        shipment_id: ctx.accounts.shipment.id,
        latitude,
        longitude,
        action: "geo_location_recorded".to_string(),
        timestamp: clock.unix_timestamp,
    });

    Ok(())
}
