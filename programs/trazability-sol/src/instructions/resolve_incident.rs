use anchor_lang::prelude::*;

use crate::error::TrazabilityError;
use crate::events::IncidentResolved;
use crate::state::{Actor, ActorRole, ActorStatus, Incident};

#[derive(Accounts)]
pub struct ResolveIncident<'info> {
    pub actor_signer: Signer<'info>,

    #[account(
        seeds = [b"actor", actor_signer.key().as_ref()],
        bump = actor.bump,
        constraint = actor.status == ActorStatus::Approved @ TrazabilityError::RoleNotApproved,
        constraint = actor.role == ActorRole::Hub @ TrazabilityError::UnauthorizedRole,
    )]
    pub actor: Account<'info, Actor>,

    #[account(
        mut,
        constraint = incident.resolved == false @ TrazabilityError::ShipmentFinalized,
    )]
    pub incident: Account<'info, Incident>,
}

pub fn handler(ctx: Context<ResolveIncident>) -> Result<()> {
    let incident = &mut ctx.accounts.incident;
    incident.resolved = true;

    let clock = Clock::get()?;
    emit!(IncidentResolved {
        incident_id: incident.id,
        shipment_id: incident.shipment_id,
        resolver: ctx.accounts.actor_signer.key(),
        action: format!("incident_resolved_for_shipment_{}", incident.shipment_id),
        timestamp: clock.unix_timestamp,
    });

    Ok(())
}
