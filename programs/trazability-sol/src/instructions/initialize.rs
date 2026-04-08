use anchor_lang::prelude::*;
use anchor_lang::solana_program::bpf_loader_upgradeable;

use crate::adapters::program_data_deserializer;
use crate::error::TrazabilityError;
use crate::state::ProgramConfig;

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,

    #[account(
        init,
        payer = authority,
        space = 8 + ProgramConfig::INIT_SPACE,
        seeds = [b"config"],
        bump
    )]
    pub config: Account<'info, ProgramConfig>,

    /// CHECK: Validated manually - must be the programdata PDA for this program
    #[account()]
    pub program_data: AccountInfo<'info>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<Initialize>) -> Result<()> {
    let program_id = crate::ID;
    let program_data_info = &ctx.accounts.program_data;

    // Verify the program_data account is the correct PDA
    let (expected_program_data, _) = Pubkey::find_program_address(
        &[program_id.as_ref()],
        &bpf_loader_upgradeable::id(),
    );
    require!(
        program_data_info.key() == expected_program_data,
        TrazabilityError::InvalidProgramData
    );

    // Extract upgrade authority using the adapter (hexagonal)
    let upgrade_authority = program_data_deserializer::extract_upgrade_authority(
        &program_data_info.data.borrow(),
    )?;

    // Verify signer is the upgrade authority
    require!(
        ctx.accounts.authority.key() == upgrade_authority,
        TrazabilityError::NotUpgradeAuthority
    );

    let config = &mut ctx.accounts.config;
    config.authority = ctx.accounts.authority.key();
    config.shipment_count = 1;
    config.checkpoint_count = 1;
    config.incident_count = 1;
    config.product_count = 1;
    config.trace_count = 1;
    config.geo_count = 1;
    config.bump = ctx.bumps.config;

    Ok(())
}
