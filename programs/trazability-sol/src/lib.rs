use anchor_lang::prelude::*;

pub mod adapters;
pub mod error;
pub mod events;
pub mod instructions;
pub mod state;

use instructions::*;
use state::{ActorRole, CheckpointType, IncidentType, ShipmentStatus};

declare_id!("6dVYDdA9ouzTsHTbXW8cbYGF9MRq684SZtUpne9hR2sU");

#[program]
pub mod trazability_sol {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        instructions::initialize::handler(ctx)
    }

    pub fn request_role(
        ctx: Context<RequestRole>,
        first_name: String,
        last_name: String,
        cuit: String,
        address: String,
        phone: String,
        role: ActorRole,
    ) -> Result<()> {
        instructions::request_role::handler(ctx, first_name, last_name, cuit, address, phone, role)
    }

    pub fn re_request_role(
        ctx: Context<ReRequestRole>,
        first_name: String,
        last_name: String,
        cuit: String,
        address: String,
        phone: String,
        role: ActorRole,
    ) -> Result<()> {
        instructions::re_request_role::handler(
            ctx, first_name, last_name, cuit, address, phone, role,
        )
    }

    pub fn approve_role(ctx: Context<ApproveRole>) -> Result<()> {
        instructions::approve_role::handler(ctx)
    }

    pub fn reject_role(ctx: Context<RejectRole>) -> Result<()> {
        instructions::reject_role::handler(ctx)
    }

    pub fn register_product(
        ctx: Context<RegisterProduct>,
        product_id: u64,
        name: String,
        price: u64,
        description: String,
        quantity: u32,
        sku: u16,
        purchase_date: i64,
        is_iot: bool,
        wallet: Pubkey,
    ) -> Result<()> {
        instructions::register_product::handler(
            ctx,
            product_id,
            name,
            price,
            description,
            quantity,
            sku,
            purchase_date,
            is_iot,
            wallet,
        )
    }

    pub fn create_shipment(
        ctx: Context<CreateShipment>,
        shipment_id: u64,
        recipient: Pubkey,
        carrier: Pubkey,
        hub: Pubkey,
        origin: String,
        destination: String,
        requires_cold_chain: bool,
    ) -> Result<()> {
        instructions::create_shipment::handler(
            ctx,
            shipment_id,
            recipient,
            carrier,
            hub,
            origin,
            destination,
            requires_cold_chain,
        )
    }

    pub fn update_shipment_status(
        ctx: Context<UpdateShipmentStatus>,
        new_status: ShipmentStatus,
        action: String,
        details: String,
    ) -> Result<()> {
        instructions::update_shipment_status::handler(ctx, new_status, action, details)
    }

    pub fn confirm_delivery(ctx: Context<ConfirmDelivery>) -> Result<()> {
        instructions::confirm_delivery::handler(ctx)
    }

    pub fn cancel_shipment(ctx: Context<CancelShipment>) -> Result<()> {
        instructions::cancel_shipment::handler(ctx)
    }

    pub fn record_checkpoint(
        ctx: Context<RecordCheckpoint>,
        checkpoint_id: u64,
        location: String,
        checkpoint_type: CheckpointType,
        metadata: String,
        temperature: i16,
        humidity: u8,
    ) -> Result<()> {
        instructions::record_checkpoint::handler(
            ctx,
            checkpoint_id,
            location,
            checkpoint_type,
            metadata,
            temperature,
            humidity,
        )
    }

    pub fn report_incident(
        ctx: Context<ReportIncident>,
        incident_id: u64,
        incident_type: IncidentType,
        description: String,
    ) -> Result<()> {
        instructions::report_incident::handler(ctx, incident_id, incident_type, description)
    }

    pub fn resolve_incident(ctx: Context<ResolveIncident>) -> Result<()> {
        instructions::resolve_incident::handler(ctx)
    }

    pub fn record_geo_location(
        ctx: Context<RecordGeoLocation>,
        latitude: i64,
        longitude: i64,
    ) -> Result<()> {
        instructions::record_geo_location::handler(ctx, latitude, longitude)
    }
}
