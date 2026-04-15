use anchor_lang::prelude::*;

#[error_code]
pub enum TrazabilityError {
    #[msg("Signer is not the program upgrade authority")]
    NotUpgradeAuthority,

    #[msg("Actor role has not been approved")]
    RoleNotApproved,

    #[msg("Actor does not have the required role for this action")]
    UnauthorizedRole,

    #[msg("Invalid shipment status transition")]
    InvalidStatusTransition,

    #[msg("Shipment is in a final state and cannot be modified")]
    ShipmentFinalized,

    #[msg("Only the admin can perform this action")]
    AdminOnly,

    #[msg("Only the Hub role can resolve incidents")]
    UnauthorizedResolver,

    #[msg("String exceeds maximum allowed length")]
    StringTooLong,

    #[msg("Invalid temperature value")]
    InvalidTemperature,

    #[msg("Invalid humidity value (must be 0-100)")]
    InvalidHumidity,

    #[msg("Inspector role is read-only and cannot perform this action")]
    InspectorReadOnly,

    #[msg("Actor status must be Rejected to re-request a role")]
    CannotReRequest,

    #[msg("Cannot change status from DeliveryAttempt except to Delivered")]
    DeliveryAttemptFinal,

    #[msg("Counter overflow: increment would exceed maximum value")]
    CounterOverflow,

    #[msg("Product has already been delivered and cannot be used for a new shipment")]
    ProductAlreadyDelivered,

    #[msg("Failed to deserialize program data account")]
    ProgramDataDeserializationFailed,

    #[msg("Program data account has no upgrade authority set")]
    NoUpgradeAuthority,

    #[msg("Invalid program data account")]
    InvalidProgramData,

    #[msg("Solo el hub/carrier/sender/recipient asignado puede modificar este envio")]
    UnauthorizedActorForShipment,

    #[msg("La accion viola la secuencia esperada: sender -> hub -> carrier")]
    InvalidActorSequence,
}
