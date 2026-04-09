use anchor_lang::prelude::*;
use anchor_lang::solana_program::bpf_loader_upgradeable::UpgradeableLoaderState;

use crate::error::TrazabilityError;

/// Extracts the upgrade authority pubkey from a programdata account's raw data.
///
/// This function isolates the bincode deserialization dependency.
/// To migrate to postcard or another serializer, only this file needs to change.
pub fn extract_upgrade_authority(data: &[u8]) -> Result<Pubkey> {
    let state: UpgradeableLoaderState = bincode::deserialize(data)
        .map_err(|_| error!(TrazabilityError::ProgramDataDeserializationFailed))?;

    match state {
        UpgradeableLoaderState::ProgramData {
            upgrade_authority_address,
            ..
        } => {
            let authority = upgrade_authority_address
                .ok_or_else(|| error!(TrazabilityError::NoUpgradeAuthority))?;
            Ok(authority)
        }
        _ => Err(error!(TrazabilityError::InvalidProgramData)),
    }
}
