import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AnchorProvider, Program, BN, Wallet, ProgramAccount } from '@coral-xyz/anchor';
import {
  Connection,
  Keypair,
  PublicKey,
} from '@solana/web3.js';
import * as fs from 'fs';
import * as path from 'path';
import idl from './idl/trazability_sol.json';
import type { TrazabilitySol } from './idl/trazability_sol';
import type { CreateProductDto } from '../products/dto/create-product.dto';

// Matches the on-chain Product account fields from the IDL
interface ProductAccount {
  id: BN;
  name: string;
  price: BN;
  description: string;
  quantity: number;
  sku: number;
  purchaseDate: BN;
  isIot: boolean;
  isDelivered: boolean;
  wallet: PublicKey;
  bump: number;
}

export type OnChainProduct = ProgramAccount<ProductAccount>;

@Injectable()
export class SolanaService implements OnModuleInit {
  private readonly logger = new Logger(SolanaService.name);
  private program: Program<TrazabilitySol>;
  private keypair: Keypair;
  private programId: PublicKey;

  constructor(private readonly config: ConfigService) {}

  onModuleInit(): void {
    const rpcUrl = this.config.getOrThrow<string>('SOLANA_RPC_URL');
    const programIdStr = this.config.getOrThrow<string>('SOLANA_PROGRAM_ID');
    const keypairPath = this.config.getOrThrow<string>('SOLANA_KEYPAIR_PATH');

    const resolvedPath = keypairPath.replace(/^~/, process.env.HOME ?? '');
    const raw = fs.readFileSync(path.resolve(resolvedPath), 'utf-8');
    const secretKey = Uint8Array.from(JSON.parse(raw) as number[]);
    this.keypair = Keypair.fromSecretKey(secretKey);

    this.programId = new PublicKey(programIdStr);
    const connection = new Connection(rpcUrl, 'confirmed');
    const wallet = new Wallet(this.keypair);
    const provider = new AnchorProvider(connection, wallet, {
      commitment: 'confirmed',
    });

    this.program = new Program<TrazabilitySol>(
      idl as unknown as TrazabilitySol,
      provider,
    );

    this.logger.log(
      `Solana service ready — authority: ${this.keypair.publicKey.toBase58()}`,
    );
  }

  async checkRpcHealth(): Promise<{ status: number; message: string }> {
    const connection = this.program.provider.connection;
    const response = await fetch(connection.rpcEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getHealth' }),
    });

    if (!response.ok) {
      throw new Error(`RPC node responded with HTTP ${response.status}`);
    }

    return { status: 200, message: 'Rpc is Alive' };
  }

  async registerProduct(dto: CreateProductDto): Promise<string> {
    const productIdBN = new BN(dto.productId);

    // Anchor v1 auto-resolves all PDAs (config, product, systemProgram) from the
    // IDL seeds and method args — only the signer that cannot be derived needs
    // to be passed explicitly.
    const txSignature = await this.program.methods
      .registerProduct(
        productIdBN,
        dto.name,
        new BN(dto.price),
        dto.description,
        dto.quantity,
        dto.sku,
        new BN(dto.purchaseDate),
        dto.isIot,
        new PublicKey(dto.wallet),
      )
      .accounts({ authority: this.keypair.publicKey })
      .rpc();

    return txSignature;
  }

  async getProducts(): Promise<OnChainProduct[]> {
    return this.program.account.product.all();
  }
}
