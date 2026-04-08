use anchor_lang::prelude::*;

use crate::error::TrazabilityError;
use crate::events::IncidentReported;
use crate::state::{
    Actor, ActorRole, ActorStatus, Incident, IncidentType, ProgramConfig, Shipment,
};

#[derive(Accounts)]
#[instruction(incident_id: u64)]
pub struct ReportIncident<'info> {
    #[account(mut)]
    pub actor_signer: Signer<'info>,

    #[account(
        seeds = [b"actor", actor_signer.key().as_ref()],
        bump = actor.bump,
        constraint = actor.status == ActorStatus::Approved @ TrazabilityError::RoleNotApproved,
        constraint = actor.role == ActorRole::Hub @ TrazabilityError::UnauthorizedRole,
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
        space = 8 + Incident::INIT_SPACE,
        seeds = [
            b"incident",
            shipment.id.to_le_bytes().as_ref(),
            incident_id.to_le_bytes().as_ref()
        ],
        bump
    )]
    pub incident: Account<'info, Incident>,

    pub system_program: Program<'info, System>,
}

pub fn handler(
    ctx: Context<ReportIncident>,
    incident_id: u64,
    incident_type: IncidentType,
    description: String,
) -> Result<()> {
    require!(description.len() <= 500, TrazabilityError::StringTooLong);

    let shipment = &ctx.accounts.shipment;
    require!(
        incident_id == shipment.incident_count as u64,
        TrazabilityError::InvalidStatusTransition
    );

    let clock = Clock::get()?;

    // Populate incident
    let incident = &mut ctx.accounts.incident;
    incident.id = incident_id;
    incident.shipment_id = shipment.id;
    incident.incident_type = incident_type;
    incident.reporter = ctx.accounts.actor_signer.key();
    incident.description = description;
    incident.timestamp = clock.unix_timestamp;
    incident.resolved = false;
    incident.bump = ctx.bumps.incident;

    // Increment counters
    let shipment = &mut ctx.accounts.shipment;
    shipment.incident_count = shipment
        .incident_count
        .checked_add(1)
        .ok_or(TrazabilityError::CounterOverflow)?;

    let config = &mut ctx.accounts.config;
    config.incident_count = config
        .incident_count
        .checked_add(1)
        .ok_or(TrazabilityError::CounterOverflow)?;

    emit!(IncidentReported {
        incident_id,
        shipment_id: shipment.id,
        incident_type: incident_type as u8,
        reporter: ctx.accounts.actor_signer.key(),
        action: "incident_reported".to_string(),
        timestamp: clock.unix_timestamp,
    });

    Ok(())
}
