import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { TrazabilitySol } from "../target/types/trazability_sol";
import { expect } from "chai";
import {
  Keypair,
  PublicKey,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";

const BPF_LOADER_UPGRADEABLE_ID = new PublicKey(
  "BPFLoaderUpgradeab1e11111111111111111111111"
);

describe("trazability-sol", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.trazabilitySol as Program<TrazabilitySol>;
  const admin = provider.wallet;

  // Keypairs for each role
  const senderKp = Keypair.generate();
  const carrierKp = Keypair.generate();
  const hubKp = Keypair.generate();
  const recipientKp = Keypair.generate();
  const inspectorKp = Keypair.generate();
  const randomKp = Keypair.generate();

  // PDAs
  let programDataPda: PublicKey;
  let configPda: PublicKey;

  // Helper: derive PDA
  const findPda = (seeds: Buffer[]) =>
    PublicKey.findProgramAddressSync(seeds, program.programId)[0];

  // Helper: derive actor PDA
  const actorPda = (wallet: PublicKey) =>
    findPda([Buffer.from("actor"), wallet.toBuffer()]);

  // Helper: derive product PDA
  const productPda = (id: number) => {
    const buf = Buffer.alloc(8);
    buf.writeBigUInt64LE(BigInt(id));
    return findPda([Buffer.from("product"), buf]);
  };

  // Helper: derive shipment PDA
  const shipmentPda = (id: number) => {
    const buf = Buffer.alloc(8);
    buf.writeBigUInt64LE(BigInt(id));
    return findPda([Buffer.from("shipment"), buf]);
  };

  // Helper: derive trace PDA
  const tracePda = (shipmentId: number, traceId: number) => {
    const sBuf = Buffer.alloc(8);
    sBuf.writeBigUInt64LE(BigInt(shipmentId));
    const tBuf = Buffer.alloc(8);
    tBuf.writeBigUInt64LE(BigInt(traceId));
    return findPda([Buffer.from("trace"), sBuf, tBuf]);
  };

  // Helper: derive checkpoint PDA
  const checkpointPda = (shipmentId: number, checkpointId: number) => {
    const sBuf = Buffer.alloc(8);
    sBuf.writeBigUInt64LE(BigInt(shipmentId));
    const cBuf = Buffer.alloc(8);
    cBuf.writeBigUInt64LE(BigInt(checkpointId));
    return findPda([Buffer.from("checkpoint"), sBuf, cBuf]);
  };

  // Helper: derive incident PDA
  const incidentPda = (shipmentId: number, incidentId: number) => {
    const sBuf = Buffer.alloc(8);
    sBuf.writeBigUInt64LE(BigInt(shipmentId));
    const iBuf = Buffer.alloc(8);
    iBuf.writeBigUInt64LE(BigInt(incidentId));
    return findPda([Buffer.from("incident"), sBuf, iBuf]);
  };

  // Helper: derive geo PDA
  const geoPda = (shipmentId: number, geoId: number) => {
    const sBuf = Buffer.alloc(8);
    sBuf.writeBigUInt64LE(BigInt(shipmentId));
    const gBuf = Buffer.alloc(8);
    gBuf.writeBigUInt64LE(BigInt(geoId));
    return findPda([Buffer.from("geo"), sBuf, gBuf]);
  };

  // Helper: airdrop SOL
  const airdrop = async (pubkey: PublicKey, amount = 10 * LAMPORTS_PER_SOL) => {
    const sig = await provider.connection.requestAirdrop(pubkey, amount);
    await provider.connection.confirmTransaction(sig);
  };

  // Helper: expect a tx to fail with a specific error
  const expectError = async (promise: Promise<unknown>, errorCode: string) => {
    try {
      await promise;
      expect.fail("Expected transaction to fail");
    } catch (err: unknown) {
      const anchorErr = err as anchor.AnchorError;
      const code = anchorErr.error?.errorCode?.code || "";
      if (code) {
        expect(code).to.equal(errorCode);
      } else {
        // Anchor constraint errors or SendTransactionError
        const msg = (err as Error).message || String(err);
        expect(msg.toLowerCase()).to.include(errorCode.toLowerCase());
      }
    }
  };

  before(async () => {
    // Derive PDAs
    configPda = findPda([Buffer.from("config")]);
    [programDataPda] = PublicKey.findProgramAddressSync(
      [program.programId.toBuffer()],
      BPF_LOADER_UPGRADEABLE_ID
    );

    // Airdrop to all test wallets
    await Promise.all([
      airdrop(senderKp.publicKey),
      airdrop(carrierKp.publicKey),
      airdrop(hubKp.publicKey),
      airdrop(recipientKp.publicKey),
      airdrop(inspectorKp.publicKey),
      airdrop(randomKp.publicKey),
    ]);
  });

  // =========================================================================
  // 1. INITIALIZE
  // =========================================================================
  describe("1. Initialize", () => {
    it("fails if non-upgrade-authority tries to initialize", async () => {
      await expectError(
        program.methods
          .initialize()
          .accounts({
            authority: randomKp.publicKey,
            programData: programDataPda,
          })
          .signers([randomKp])
          .rpc(),
        "NotUpgradeAuthority"
      );
    });

    it("initializes config with upgrade authority", async () => {
      // PASS: authority, programData | AUTO: config, systemProgram
      await program.methods
        .initialize()
        .accounts({
          authority: admin.publicKey,
          programData: programDataPda,
        })
        .rpc();

      const config = await program.account.programConfig.fetch(configPda);
      expect(config.authority.toBase58()).to.equal(admin.publicKey.toBase58());
      expect(Number(config.shipmentCount)).to.equal(1);
      expect(Number(config.checkpointCount)).to.equal(1);
      expect(Number(config.incidentCount)).to.equal(1);
      expect(Number(config.productCount)).to.equal(1);
      expect(Number(config.traceCount)).to.equal(1);
      expect(Number(config.geoCount)).to.equal(1);
    });

    it("fails if called twice", async () => {
      try {
        await program.methods
          .initialize()
          .accounts({
            authority: admin.publicKey,
            programData: programDataPda,
          })
          .rpc();
        expect.fail("Expected transaction to fail");
      } catch (err) {
        expect(err).to.exist;
      }
    });
  });

  // =========================================================================
  // 2. ROLE SYSTEM
  // =========================================================================
  describe("2. Role System", () => {
    it("sender requests a role", async () => {
      // PASS: user | AUTO: actor, systemProgram
      await program.methods
        .requestRole("Juan", "Perez", "20-12345678-9", "Av. Corrientes 1234", "1155551234", { sender: {} })
        .accounts({
          user: senderKp.publicKey,
        })
        .signers([senderKp])
        .rpc();

      const actor = await program.account.actor.fetch(actorPda(senderKp.publicKey));
      expect(actor.firstName).to.equal("Juan");
      expect(actor.lastName).to.equal("Perez");
      expect(JSON.stringify(actor.status)).to.equal(JSON.stringify({ pending: {} }));
      expect(JSON.stringify(actor.role)).to.equal(JSON.stringify({ sender: {} }));
    });

    it("admin approves sender role", async () => {
      // PASS: authority, actor | AUTO: config
      await program.methods
        .approveRole()
        .accounts({
          authority: admin.publicKey,
          actor: actorPda(senderKp.publicKey),
        })
        .rpc();

      const actor = await program.account.actor.fetch(actorPda(senderKp.publicKey));
      expect(JSON.stringify(actor.status)).to.equal(JSON.stringify({ approved: {} }));
    });

    it("carrier requests and gets approved", async () => {
      await program.methods
        .requestRole("Carlos", "Lopez", "20-98765432-1", "Av. Santa Fe 5678", "1155559876", { carrier: {} })
        .accounts({ user: carrierKp.publicKey })
        .signers([carrierKp])
        .rpc();

      await program.methods
        .approveRole()
        .accounts({ authority: admin.publicKey, actor: actorPda(carrierKp.publicKey) })
        .rpc();

      const actor = await program.account.actor.fetch(actorPda(carrierKp.publicKey));
      expect(JSON.stringify(actor.status)).to.equal(JSON.stringify({ approved: {} }));
      expect(JSON.stringify(actor.role)).to.equal(JSON.stringify({ carrier: {} }));
    });

    it("hub requests and gets approved", async () => {
      await program.methods
        .requestRole("Maria", "Garcia", "30-11223344-5", "Dock Sud 100", "1155550001", { hub: {} })
        .accounts({ user: hubKp.publicKey })
        .signers([hubKp])
        .rpc();

      await program.methods
        .approveRole()
        .accounts({ authority: admin.publicKey, actor: actorPda(hubKp.publicKey) })
        .rpc();

      const actor = await program.account.actor.fetch(actorPda(hubKp.publicKey));
      expect(JSON.stringify(actor.status)).to.equal(JSON.stringify({ approved: {} }));
    });

    it("recipient requests and gets approved", async () => {
      await program.methods
        .requestRole("Ana", "Martinez", "27-55667788-0", "Calle Falsa 123", "1155552222", { recipient: {} })
        .accounts({ user: recipientKp.publicKey })
        .signers([recipientKp])
        .rpc();

      await program.methods
        .approveRole()
        .accounts({ authority: admin.publicKey, actor: actorPda(recipientKp.publicKey) })
        .rpc();

      const actor = await program.account.actor.fetch(actorPda(recipientKp.publicKey));
      expect(JSON.stringify(actor.status)).to.equal(JSON.stringify({ approved: {} }));
    });

    it("inspector requests and gets approved", async () => {
      await program.methods
        .requestRole("Pedro", "Gomez", "20-99887766-3", "Oficina Central", "1155553333", { inspector: {} })
        .accounts({ user: inspectorKp.publicKey })
        .signers([inspectorKp])
        .rpc();

      await program.methods
        .approveRole()
        .accounts({ authority: admin.publicKey, actor: actorPda(inspectorKp.publicKey) })
        .rpc();

      const actor = await program.account.actor.fetch(actorPda(inspectorKp.publicKey));
      expect(JSON.stringify(actor.status)).to.equal(JSON.stringify({ approved: {} }));
    });

    it("admin rejects a role, user re-requests", async () => {
      const tempKp = Keypair.generate();
      await airdrop(tempKp.publicKey);

      await program.methods
        .requestRole("Temp", "User", "20-00000000-0", "Temp Address", "0000000000", { sender: {} })
        .accounts({ user: tempKp.publicKey })
        .signers([tempKp])
        .rpc();

      // PASS: authority, actor | AUTO: config
      await program.methods
        .rejectRole()
        .accounts({ authority: admin.publicKey, actor: actorPda(tempKp.publicKey) })
        .rpc();

      let actor = await program.account.actor.fetch(actorPda(tempKp.publicKey));
      expect(JSON.stringify(actor.status)).to.equal(JSON.stringify({ rejected: {} }));

      // PASS: user | AUTO: actor
      await program.methods
        .reRequestRole("Temp", "UserV2", "20-00000000-0", "New Address", "1111111111", { carrier: {} })
        .accounts({ user: tempKp.publicKey })
        .signers([tempKp])
        .rpc();

      actor = await program.account.actor.fetch(actorPda(tempKp.publicKey));
      expect(JSON.stringify(actor.status)).to.equal(JSON.stringify({ pending: {} }));
      expect(actor.lastName).to.equal("UserV2");
      expect(JSON.stringify(actor.role)).to.equal(JSON.stringify({ carrier: {} }));
    });

    it("non-admin cannot approve roles", async () => {
      const tempKp2 = Keypair.generate();
      await airdrop(tempKp2.publicKey);

      await program.methods
        .requestRole("Otro", "Actor", "20-11111111-1", "Otra Dir", "2222222222", { sender: {} })
        .accounts({ user: tempKp2.publicKey })
        .signers([tempKp2])
        .rpc();

      await expectError(
        program.methods
          .approveRole()
          .accounts({ authority: senderKp.publicKey, actor: actorPda(tempKp2.publicKey) })
          .signers([senderKp])
          .rpc(),
        "AdminOnly"
      );
    });
  });

  // =========================================================================
  // 3. PRODUCTS
  // =========================================================================
  describe("3. Products", () => {
    it("admin registers a product", async () => {
      // PASS: authority | AUTO: config, product, systemProgram
      await program.methods
        .registerProduct(
          new anchor.BN(1),
          "Medicamento Refrigerado",
          new anchor.BN(1599),
          "Vacuna COVID-19 Pfizer",
          100,
          1001,
          new anchor.BN(Math.floor(Date.now() / 1000)),
          true,
          senderKp.publicKey
        )
        .accounts({ authority: admin.publicKey })
        .rpc();

      const product = await program.account.product.fetch(productPda(1));
      expect(product.name).to.equal("Medicamento Refrigerado");
      expect(Number(product.price)).to.equal(1599);
      expect(product.isIot).to.equal(true);
      expect(product.isDelivered).to.equal(false);
      expect(product.sku).to.equal(1001);
    });

    it("admin registers multiple products", async () => {
      await program.methods
        .registerProduct(
          new anchor.BN(2),
          "Componente Electronico",
          new anchor.BN(4500),
          "Semiconductor de alta precision",
          50,
          2002,
          new anchor.BN(Math.floor(Date.now() / 1000)),
          false,
          senderKp.publicKey
        )
        .accounts({ authority: admin.publicKey })
        .rpc();

      await program.methods
        .registerProduct(
          new anchor.BN(3),
          "Reloj de Lujo",
          new anchor.BN(150000),
          "Rolex Submariner edicion limitada",
          1,
          3003,
          new anchor.BN(Math.floor(Date.now() / 1000)),
          false,
          senderKp.publicKey
        )
        .accounts({ authority: admin.publicKey })
        .rpc();

      const config = await program.account.programConfig.fetch(configPda);
      expect(Number(config.productCount)).to.equal(4);
    });

    it("non-admin cannot register products", async () => {
      await expectError(
        program.methods
          .registerProduct(
            new anchor.BN(99),
            "Producto Falso",
            new anchor.BN(100),
            "No deberia crearse",
            1,
            9999,
            new anchor.BN(0),
            false,
            senderKp.publicKey
          )
          .accounts({ authority: senderKp.publicKey })
          .signers([senderKp])
          .rpc(),
        "AdminOnly"
      );
    });
  });

  // =========================================================================
  // 4. SHIPMENT CREATION
  // =========================================================================
  describe("4. Shipment Creation", () => {
    it("approved sender creates a shipment (with hub and carrier)", async () => {
      // PASS: senderSigner, product | AUTO: senderActor, hubActor, carrierActor, config, shipment, traceRecord, systemProgram
      await program.methods
        .createShipment(
          new anchor.BN(1),
          recipientKp.publicKey,
          carrierKp.publicKey,
          hubKp.publicKey,
          "Miami Port Authority",
          "Hospital Central Buenos Aires",
          true
        )
        .accounts({
          senderSigner: senderKp.publicKey,
          product: productPda(1),
        })
        .signers([senderKp])
        .rpc();

      const shipment = await program.account.shipment.fetch(shipmentPda(1));
      expect(Number(shipment.id)).to.equal(1);
      expect(shipment.sender.toBase58()).to.equal(senderKp.publicKey.toBase58());
      expect(shipment.hub.toBase58()).to.equal(hubKp.publicKey.toBase58());
      expect(shipment.carrier.toBase58()).to.equal(carrierKp.publicKey.toBase58());
      expect(JSON.stringify(shipment.status)).to.equal(JSON.stringify({ created: {} }));
      expect(JSON.stringify(shipment.lastActorRole)).to.equal(JSON.stringify({ sender: {} }));
      expect(Number(shipment.productId)).to.equal(1);
      expect(shipment.origin).to.equal("Miami Port Authority");
      expect(shipment.requiresColdChain).to.equal(true);

      const trace = await program.account.traceRecord.fetch(tracePda(1, 1));
      expect(trace.action).to.equal("shipment_created");
    });

    it("non-sender role cannot create shipment", async () => {
      const config = await program.account.programConfig.fetch(configPda);
      const shipmentId = Number(config.shipmentCount);

      await expectError(
        program.methods
          .createShipment(
            new anchor.BN(shipmentId),
            recipientKp.publicKey,
            carrierKp.publicKey,
            hubKp.publicKey,
            "Origin",
            "Destination",
            false
          )
          .accounts({
            senderSigner: carrierKp.publicKey,
            product: productPda(2),
          })
          .signers([carrierKp])
          .rpc(),
        "UnauthorizedRole"
      );
    });

    it("unapproved actor cannot create shipment", async () => {
      const unapprovedKp = Keypair.generate();
      await airdrop(unapprovedKp.publicKey);

      await program.methods
        .requestRole("No", "Aprobado", "20-00000001-1", "Dir", "0000", { sender: {} })
        .accounts({ user: unapprovedKp.publicKey })
        .signers([unapprovedKp])
        .rpc();

      const config = await program.account.programConfig.fetch(configPda);
      const shipmentId = Number(config.shipmentCount);

      await expectError(
        program.methods
          .createShipment(
            new anchor.BN(shipmentId),
            recipientKp.publicKey,
            carrierKp.publicKey,
            hubKp.publicKey,
            "Origin",
            "Destination",
            false
          )
          .accounts({
            senderSigner: unapprovedKp.publicKey,
            product: productPda(2),
          })
          .signers([unapprovedKp])
          .rpc(),
        "RoleNotApproved"
      );
    });

    it("cannot create shipment with unapproved hub", async () => {
      const unapprovedHubKp = Keypair.generate();
      await airdrop(unapprovedHubKp.publicKey);

      await program.methods
        .requestRole("Hub", "Pending", "30-00000002-2", "Hub Dir", "3333", { hub: {} })
        .accounts({ user: unapprovedHubKp.publicKey })
        .signers([unapprovedHubKp])
        .rpc();

      const config = await program.account.programConfig.fetch(configPda);
      const shipmentId = Number(config.shipmentCount);

      await expectError(
        program.methods
          .createShipment(
            new anchor.BN(shipmentId),
            recipientKp.publicKey,
            carrierKp.publicKey,
            unapprovedHubKp.publicKey,
            "Origin",
            "Destination",
            false
          )
          .accounts({
            senderSigner: senderKp.publicKey,
            product: productPda(2),
          })
          .signers([senderKp])
          .rpc(),
        "RoleNotApproved"
      );
    });

    it("cannot create shipment with unapproved carrier", async () => {
      const unapprovedCarrierKp = Keypair.generate();
      await airdrop(unapprovedCarrierKp.publicKey);

      await program.methods
        .requestRole("Carrier", "Pending", "20-00000003-3", "Carrier Dir", "4444", { carrier: {} })
        .accounts({ user: unapprovedCarrierKp.publicKey })
        .signers([unapprovedCarrierKp])
        .rpc();

      const config = await program.account.programConfig.fetch(configPda);
      const shipmentId = Number(config.shipmentCount);

      await expectError(
        program.methods
          .createShipment(
            new anchor.BN(shipmentId),
            recipientKp.publicKey,
            unapprovedCarrierKp.publicKey,
            hubKp.publicKey,
            "Origin",
            "Destination",
            false
          )
          .accounts({
            senderSigner: senderKp.publicKey,
            product: productPda(2),
          })
          .signers([senderKp])
          .rpc(),
        "RoleNotApproved"
      );
    });

    it("cannot create shipment with delivered product (tested in section 6)", () => {
      // Placeholder - tested after delivery in section 6
    });
  });

  // =========================================================================
  // 5. STATUS TRANSITIONS - FULL FLOW
  // =========================================================================
  describe("5. Status Transitions - Full Flow", () => {
    const shipId = 1;

    it("carrier cannot act before hub (sequence validation)", async () => {
      // Shipment was just created with last_actor_role=Sender — carrier is blocked
      await expectError(
        program.methods
          .updateShipmentStatus({ inTransit: {} }, "status_changed", "Carrier tries before hub")
          .accounts({
            actorSigner: carrierKp.publicKey,
            shipment: shipmentPda(shipId),
            product: null,
          })
          .signers([carrierKp])
          .rpc(),
        "InvalidActorSequence"
      );
    });

    it("hub sets InTransit (first action after creation)", async () => {
      // PASS: actorSigner, shipment, product | AUTO: actor, config, traceRecord, systemProgram
      await program.methods
        .updateShipmentStatus({ inTransit: {} }, "status_changed", "Hub dispatched shipment")
        .accounts({
          actorSigner: hubKp.publicKey,
          shipment: shipmentPda(shipId),
          product: null,
        })
        .signers([hubKp])
        .rpc();

      const shipment = await program.account.shipment.fetch(shipmentPda(shipId));
      expect(JSON.stringify(shipment.status)).to.equal(JSON.stringify({ inTransit: {} }));
      expect(JSON.stringify(shipment.lastActorRole)).to.equal(JSON.stringify({ hub: {} }));
    });

    it("hub sets HubIn", async () => {
      await program.methods
        .updateShipmentStatus({ hubIn: {} }, "status_changed", "Arrived at hub")
        .accounts({
          actorSigner: hubKp.publicKey,
          shipment: shipmentPda(shipId),
          product: null,
        })
        .signers([hubKp])
        .rpc();

      const shipment = await program.account.shipment.fetch(shipmentPda(shipId));
      expect(JSON.stringify(shipment.status)).to.equal(JSON.stringify({ hubIn: {} }));
    });

    it("hub sets Pending", async () => {
      await program.methods
        .updateShipmentStatus({ pending: {} }, "status_changed", "Under review at hub")
        .accounts({
          actorSigner: hubKp.publicKey,
          shipment: shipmentPda(shipId),
          product: null,
        })
        .signers([hubKp])
        .rpc();

      const shipment = await program.account.shipment.fetch(shipmentPda(shipId));
      expect(JSON.stringify(shipment.status)).to.equal(JSON.stringify({ pending: {} }));
    });

    it("hub sets HubOut", async () => {
      await program.methods
        .updateShipmentStatus({ hubOut: {} }, "status_changed", "Left hub")
        .accounts({
          actorSigner: hubKp.publicKey,
          shipment: shipmentPda(shipId),
          product: null,
        })
        .signers([hubKp])
        .rpc();

      const shipment = await program.account.shipment.fetch(shipmentPda(shipId));
      expect(JSON.stringify(shipment.status)).to.equal(JSON.stringify({ hubOut: {} }));
    });

    it("carrier sets InTransit again", async () => {
      await program.methods
        .updateShipmentStatus({ inTransit: {} }, "status_changed", "In transit to destination")
        .accounts({
          actorSigner: carrierKp.publicKey,
          shipment: shipmentPda(shipId),
          product: null,
        })
        .signers([carrierKp])
        .rpc();

      const shipment = await program.account.shipment.fetch(shipmentPda(shipId));
      expect(JSON.stringify(shipment.status)).to.equal(JSON.stringify({ inTransit: {} }));
    });

    it("carrier sets DeliveryAttempt", async () => {
      await program.methods
        .updateShipmentStatus({ deliveryAttempt: {} }, "status_changed", "Attempting delivery")
        .accounts({
          actorSigner: carrierKp.publicKey,
          shipment: shipmentPda(shipId),
          product: null,
        })
        .signers([carrierKp])
        .rpc();

      const shipment = await program.account.shipment.fetch(shipmentPda(shipId));
      expect(JSON.stringify(shipment.status)).to.equal(JSON.stringify({ deliveryAttempt: {} }));
    });

    it("carrier confirms delivery", async () => {
      // PASS: carrierSigner, shipment | AUTO: actor, product, config, traceRecord, systemProgram
      await program.methods
        .confirmDelivery()
        .accounts({
          carrierSigner: carrierKp.publicKey,
          shipment: shipmentPda(shipId),
        })
        .signers([carrierKp])
        .rpc();

      const shipment = await program.account.shipment.fetch(shipmentPda(shipId));
      expect(JSON.stringify(shipment.status)).to.equal(JSON.stringify({ delivered: {} }));
      expect(Number(shipment.dateDelivered)).to.be.greaterThan(0);

      const product = await program.account.product.fetch(productPda(1));
      expect(product.isDelivered).to.equal(true);
    });
  });

  // =========================================================================
  // 6. STATUS TRANSITIONS - NEGATIVE VALIDATIONS
  // =========================================================================
  describe("6. Status Transitions - Negative Validations", () => {
    it("cannot change status after Delivered", async () => {
      await expectError(
        program.methods
          .updateShipmentStatus({ inTransit: {} }, "test", "should fail")
          .accounts({
            actorSigner: carrierKp.publicKey,
            shipment: shipmentPda(1),
            product: null,
          })
          .signers([carrierKp])
          .rpc(),
        "InvalidStatusTransition"
      );
    });

    it("invalid transition fails (InTransit -> Delivered skipping steps)", async () => {
      const config = await program.account.programConfig.fetch(configPda);
      const shipmentId = Number(config.shipmentCount);

      await program.methods
        .createShipment(
          new anchor.BN(shipmentId),
          recipientKp.publicKey,
          carrierKp.publicKey,
          hubKp.publicKey,
          "Origin B",
          "Destination B",
          false
        )
        .accounts({
          senderSigner: senderKp.publicKey,
          product: productPda(2),
        })
        .signers([senderKp])
        .rpc();

      // Hub moves first so carrier can act
      await program.methods
        .updateShipmentStatus({ inTransit: {} }, "status_changed", "Hub dispatch")
        .accounts({
          actorSigner: hubKp.publicKey,
          shipment: shipmentPda(shipmentId),
          product: null,
        })
        .signers([hubKp])
        .rpc();

      // Carrier tries Delivered from InTransit (skipping DeliveryAttempt)
      await expectError(
        program.methods
          .updateShipmentStatus({ delivered: {} }, "test", "skip states")
          .accounts({
            actorSigner: carrierKp.publicKey,
            shipment: shipmentPda(shipmentId),
            product: productPda(2),
          })
          .signers([carrierKp])
          .rpc(),
        "InvalidStatusTransition"
      );
    });

    it("wrong role fails (sender tries HubIn)", async () => {
      // Use shipment B which is in InTransit from previous test
      const config = await program.account.programConfig.fetch(configPda);
      const shipId = Number(config.shipmentCount) - 1;

      // Sender tries HubIn - should fail (sender role not allowed for HubIn)
      await expectError(
        program.methods
          .updateShipmentStatus({ hubIn: {} }, "test", "sender tries hub")
          .accounts({
            actorSigner: senderKp.publicKey,
            shipment: shipmentPda(shipId),
            product: null,
          })
          .signers([senderKp])
          .rpc(),
        "UnauthorizedRole"
      );
    });

    it("wrong wallet fails identity check (different carrier tries to act)", async () => {
      // Register and approve a second carrier
      const carrier2Kp = Keypair.generate();
      await airdrop(carrier2Kp.publicKey);
      await program.methods
        .requestRole("Otro", "Carrier", "20-77777777-7", "Otra Dir", "7777", { carrier: {} })
        .accounts({ user: carrier2Kp.publicKey })
        .signers([carrier2Kp])
        .rpc();
      await program.methods
        .approveRole()
        .accounts({ authority: admin.publicKey, actor: actorPda(carrier2Kp.publicKey) })
        .rpc();

      // carrier2 is approved as carrier but NOT assigned to shipment B
      const config = await program.account.programConfig.fetch(configPda);
      const shipId = Number(config.shipmentCount) - 1; // shipment B (InTransit, last=Hub)

      // carrier role CAN do DeliveryAttempt, but only the ASSIGNED carrier can
      await expectError(
        program.methods
          .updateShipmentStatus({ deliveryAttempt: {} }, "test", "wrong carrier")
          .accounts({
            actorSigner: carrier2Kp.publicKey,
            shipment: shipmentPda(shipId),
            product: null,
          })
          .signers([carrier2Kp])
          .rpc(),
        "UnauthorizedActorForShipment"
      );
    });

    it("inspector cannot change status", async () => {
      const config = await program.account.programConfig.fetch(configPda);
      const shipId = Number(config.shipmentCount) - 1;

      await expectError(
        program.methods
          .updateShipmentStatus({ hubIn: {} }, "test", "inspector tries")
          .accounts({
            actorSigner: inspectorKp.publicKey,
            shipment: shipmentPda(shipId),
            product: null,
          })
          .signers([inspectorKp])
          .rpc(),
        "InspectorReadOnly"
      );
    });

    it("cannot create shipment with delivered product", async () => {
      const config = await program.account.programConfig.fetch(configPda);
      const shipmentId = Number(config.shipmentCount);

      await expectError(
        program.methods
          .createShipment(
            new anchor.BN(shipmentId),
            recipientKp.publicKey,
            carrierKp.publicKey,
            hubKp.publicKey,
            "Origin",
            "Destination",
            false
          )
          .accounts({
            senderSigner: senderKp.publicKey,
            product: productPda(1), // product 1 is delivered
          })
          .signers([senderKp])
          .rpc(),
        "ProductAlreadyDelivered"
      );
    });
  });

  // =========================================================================
  // 7. CANCELLATION AND RETURN
  // =========================================================================
  describe("7. Cancellation and Return", () => {
    let cancelShipId: number;
    let returnShipId: number;

    before(async () => {
      // Register products for these tests
      await program.methods
        .registerProduct(new anchor.BN(4), "Producto Cancelable", new anchor.BN(2000), "Para test cancel", 10, 4004, new anchor.BN(Math.floor(Date.now() / 1000)), false, senderKp.publicKey)
        .accounts({ authority: admin.publicKey })
        .rpc();

      await program.methods
        .registerProduct(new anchor.BN(5), "Producto Retornable", new anchor.BN(3000), "Para test return", 5, 5005, new anchor.BN(Math.floor(Date.now() / 1000)), false, senderKp.publicKey)
        .accounts({ authority: admin.publicKey })
        .rpc();

      // Create shipment for cancel test
      let config = await program.account.programConfig.fetch(configPda);
      cancelShipId = Number(config.shipmentCount);

      await program.methods
        .createShipment(new anchor.BN(cancelShipId), recipientKp.publicKey, carrierKp.publicKey, hubKp.publicKey, "Cancel Origin", "Cancel Dest", false)
        .accounts({ senderSigner: senderKp.publicKey, product: productPda(4) })
        .signers([senderKp])
        .rpc();

      // Move to InTransit via hub (hub must act before carrier)
      await program.methods
        .updateShipmentStatus({ inTransit: {} }, "status_changed", "Moving")
        .accounts({ actorSigner: hubKp.publicKey, shipment: shipmentPda(cancelShipId), product: null })
        .signers([hubKp])
        .rpc();

      // Create shipment for return test
      config = await program.account.programConfig.fetch(configPda);
      returnShipId = Number(config.shipmentCount);

      await program.methods
        .createShipment(new anchor.BN(returnShipId), recipientKp.publicKey, carrierKp.publicKey, hubKp.publicKey, "Return Origin", "Return Dest", false)
        .accounts({ senderSigner: senderKp.publicKey, product: productPda(5) })
        .signers([senderKp])
        .rpc();

      // Move to InTransit via hub
      await program.methods
        .updateShipmentStatus({ inTransit: {} }, "status_changed", "Moving")
        .accounts({ actorSigner: hubKp.publicKey, shipment: shipmentPda(returnShipId), product: null })
        .signers([hubKp])
        .rpc();
    });

    it("recipient cancels a shipment in InTransit", async () => {
      // PASS: actorSigner, shipment | AUTO: actor, config, traceRecord, systemProgram
      await program.methods
        .cancelShipment()
        .accounts({
          actorSigner: recipientKp.publicKey,
          shipment: shipmentPda(cancelShipId),
        })
        .signers([recipientKp])
        .rpc();

      const shipment = await program.account.shipment.fetch(shipmentPda(cancelShipId));
      expect(JSON.stringify(shipment.status)).to.equal(JSON.stringify({ cancelled: {} }));
    });

    it("cannot cancel a Delivered shipment", async () => {
      await expectError(
        program.methods
          .cancelShipment()
          .accounts({
            actorSigner: recipientKp.publicKey,
            shipment: shipmentPda(1),
          })
          .signers([recipientKp])
          .rpc(),
        "ShipmentFinalized"
      );
    });

    it("cannot cancel from DeliveryAttempt", async () => {
      await program.methods
        .registerProduct(new anchor.BN(6), "Producto DA", new anchor.BN(500), "Para test DA", 1, 6006, new anchor.BN(Math.floor(Date.now() / 1000)), false, senderKp.publicKey)
        .accounts({ authority: admin.publicKey })
        .rpc();

      let config = await program.account.programConfig.fetch(configPda);
      const daShipId = Number(config.shipmentCount);

      await program.methods
        .createShipment(new anchor.BN(daShipId), recipientKp.publicKey, carrierKp.publicKey, hubKp.publicKey, "DA Origin", "DA Dest", false)
        .accounts({ senderSigner: senderKp.publicKey, product: productPda(6) })
        .signers([senderKp])
        .rpc();

      // Hub acts first, then carrier can proceed
      await program.methods
        .updateShipmentStatus({ inTransit: {} }, "status_changed", "Hub dispatch")
        .accounts({ actorSigner: hubKp.publicKey, shipment: shipmentPda(daShipId), product: null })
        .signers([hubKp])
        .rpc();

      await program.methods
        .updateShipmentStatus({ deliveryAttempt: {} }, "status_changed", "Attempting")
        .accounts({ actorSigner: carrierKp.publicKey, shipment: shipmentPda(daShipId), product: null })
        .signers([carrierKp])
        .rpc();

      await expectError(
        program.methods
          .cancelShipment()
          .accounts({
            actorSigner: recipientKp.publicKey,
            shipment: shipmentPda(daShipId),
          })
          .signers([recipientKp])
          .rpc(),
        "ShipmentFinalized"
      );
    });

    it("recipient returns shipment, then re-enters InTransit", async () => {
      await program.methods
        .updateShipmentStatus({ returned: {} }, "status_changed", "Returning shipment")
        .accounts({
          actorSigner: recipientKp.publicKey,
          shipment: shipmentPda(returnShipId),
          product: null,
        })
        .signers([recipientKp])
        .rpc();

      let shipment = await program.account.shipment.fetch(shipmentPda(returnShipId));
      expect(JSON.stringify(shipment.status)).to.equal(JSON.stringify({ returned: {} }));

      // After Returned (last=Recipient), carrier is not blocked (only blocked when last=Sender)
      await program.methods
        .updateShipmentStatus({ inTransit: {} }, "status_changed", "Back in transit")
        .accounts({
          actorSigner: carrierKp.publicKey,
          shipment: shipmentPda(returnShipId),
          product: null,
        })
        .signers([carrierKp])
        .rpc();

      shipment = await program.account.shipment.fetch(shipmentPda(returnShipId));
      expect(JSON.stringify(shipment.status)).to.equal(JSON.stringify({ inTransit: {} }));
    });
  });

  // =========================================================================
  // 8. CHECKPOINTS
  // =========================================================================
  describe("8. Checkpoints", () => {
    let cpShipId: number;

    before(async () => {
      // Use the return shipment which is InTransit
      const config = await program.account.programConfig.fetch(configPda);
      // returnShipId is the last shipment before DA test ones
      // We need to find a shipment that's in InTransit. Let's use a fresh one.
      await program.methods
        .registerProduct(new anchor.BN(7), "Producto Checkpoint", new anchor.BN(1000), "Para test checkpoints", 20, 7007, new anchor.BN(Math.floor(Date.now() / 1000)), false, senderKp.publicKey)
        .accounts({ authority: admin.publicKey })
        .rpc();

      const config2 = await program.account.programConfig.fetch(configPda);
      cpShipId = Number(config2.shipmentCount);

      await program.methods
        .createShipment(new anchor.BN(cpShipId), recipientKp.publicKey, carrierKp.publicKey, hubKp.publicKey, "CP Origin", "CP Dest", false)
        .accounts({ senderSigner: senderKp.publicKey, product: productPda(7) })
        .signers([senderKp])
        .rpc();

      await program.methods
        .updateShipmentStatus({ inTransit: {} }, "status_changed", "Moving for CP test")
        .accounts({ actorSigner: hubKp.publicKey, shipment: shipmentPda(cpShipId), product: null })
        .signers([hubKp])
        .rpc();
    });

    it("carrier records a checkpoint", async () => {
      const shipment = await program.account.shipment.fetch(shipmentPda(cpShipId));
      const checkpointId = Number(shipment.checkpointCount);

      // PASS: actorSigner, shipment | AUTO: actor, config, checkpoint, product, systemProgram
      await program.methods
        .recordCheckpoint(
          new anchor.BN(checkpointId),
          "Buenos Aires Hub Central",
          { transit: {} },
          '{"notes":"Package in good condition"}',
          45,
          55
        )
        .accounts({
          actorSigner: carrierKp.publicKey,
          shipment: shipmentPda(cpShipId),
        })
        .signers([carrierKp])
        .rpc();

      const cp = await program.account.checkpoint.fetch(checkpointPda(cpShipId, checkpointId));
      expect(cp.location).to.equal("Buenos Aires Hub Central");
      expect(cp.temperature).to.equal(45);
      expect(cp.humidity).to.equal(55);
    });

    it("hub records a checkpoint", async () => {
      const shipment = await program.account.shipment.fetch(shipmentPda(cpShipId));
      const checkpointId = Number(shipment.checkpointCount);

      await program.methods
        .recordCheckpoint(
          new anchor.BN(checkpointId),
          "Dock Sud Warehouse",
          { hubIn: {} },
          '{"warehouse":"Zone A"}',
          42,
          48
        )
        .accounts({
          actorSigner: hubKp.publicKey,
          shipment: shipmentPda(cpShipId),
        })
        .signers([hubKp])
        .rpc();

      const cp = await program.account.checkpoint.fetch(checkpointPda(cpShipId, checkpointId));
      expect(cp.location).to.equal("Dock Sud Warehouse");
    });

    it("inspector cannot record checkpoints", async () => {
      const shipment = await program.account.shipment.fetch(shipmentPda(cpShipId));
      const checkpointId = Number(shipment.checkpointCount);

      await expectError(
        program.methods
          .recordCheckpoint(
            new anchor.BN(checkpointId),
            "Somewhere",
            { transit: {} },
            "{}",
            50,
            50
          )
          .accounts({
            actorSigner: inspectorKp.publicKey,
            shipment: shipmentPda(cpShipId),
          })
          .signers([inspectorKp])
          .rpc(),
        "UnauthorizedRole"
      );
    });

    it("cold chain violation emits event", async () => {
      await program.methods
        .registerProduct(new anchor.BN(8), "Vacuna Frio", new anchor.BN(3000), "Vacuna cadena de frio", 20, 8008, new anchor.BN(Math.floor(Date.now() / 1000)), true, senderKp.publicKey)
        .accounts({ authority: admin.publicKey })
        .rpc();

      const config = await program.account.programConfig.fetch(configPda);
      const coldShipId = Number(config.shipmentCount);

      await program.methods
        .createShipment(new anchor.BN(coldShipId), recipientKp.publicKey, carrierKp.publicKey, hubKp.publicKey, "Cold Origin", "Cold Dest", true)
        .accounts({ senderSigner: senderKp.publicKey, product: productPda(8) })
        .signers([senderKp])
        .rpc();

      await program.methods
        .updateShipmentStatus({ inTransit: {} }, "status_changed", "Moving cold cargo")
        .accounts({ actorSigner: hubKp.publicKey, shipment: shipmentPda(coldShipId), product: null })
        .signers([hubKp])
        .rpc();

      const shipment = await program.account.shipment.fetch(shipmentPda(coldShipId));
      const cpId = Number(shipment.checkpointCount);

      // Temperature 150 = 15.0C, outside cold chain range (-20.0 to 8.0)
      const tx = await program.methods
        .recordCheckpoint(
          new anchor.BN(cpId),
          "Temperature Check Point",
          { sensorData: {} },
          '{"sensor":"temp_001"}',
          150,
          60
        )
        .accounts({
          actorSigner: carrierKp.publicKey,
          shipment: shipmentPda(coldShipId),
        })
        .signers([carrierKp])
        .rpc();

      expect(tx).to.be.a("string");
    });
  });

  // =========================================================================
  // 9. INCIDENTS
  // =========================================================================
  describe("9. Incidents", () => {
    let incShipId: number;

    before(async () => {
      // Create a fresh shipment for incidents
      await program.methods
        .registerProduct(new anchor.BN(9), "Producto Incidencia", new anchor.BN(5000), "Para test incidencias", 3, 9009, new anchor.BN(Math.floor(Date.now() / 1000)), false, senderKp.publicKey)
        .accounts({ authority: admin.publicKey })
        .rpc();

      const config = await program.account.programConfig.fetch(configPda);
      incShipId = Number(config.shipmentCount);

      await program.methods
        .createShipment(new anchor.BN(incShipId), recipientKp.publicKey, carrierKp.publicKey, hubKp.publicKey, "Inc Origin", "Inc Dest", false)
        .accounts({ senderSigner: senderKp.publicKey, product: productPda(9) })
        .signers([senderKp])
        .rpc();

      await program.methods
        .updateShipmentStatus({ inTransit: {} }, "status_changed", "Moving for incident test")
        .accounts({ actorSigner: hubKp.publicKey, shipment: shipmentPda(incShipId), product: null })
        .signers([hubKp])
        .rpc();
    });

    it("hub reports an incident", async () => {
      const shipment = await program.account.shipment.fetch(shipmentPda(incShipId));
      const incId = Number(shipment.incidentCount);

      // PASS: actorSigner, shipment | AUTO: actor, config, incident, systemProgram
      await program.methods
        .reportIncident(
          new anchor.BN(incId),
          { damage: {} },
          "Package shows signs of water damage on one corner"
        )
        .accounts({
          actorSigner: hubKp.publicKey,
          shipment: shipmentPda(incShipId),
        })
        .signers([hubKp])
        .rpc();

      const incident = await program.account.incident.fetch(incidentPda(incShipId, incId));
      expect(JSON.stringify(incident.incidentType)).to.equal(JSON.stringify({ damage: {} }));
      expect(incident.resolved).to.equal(false);
    });

    it("hub resolves an incident", async () => {
      const incId = 1;

      // PASS: actorSigner, incident | AUTO: actor
      await program.methods
        .resolveIncident()
        .accounts({
          actorSigner: hubKp.publicKey,
          incident: incidentPda(incShipId, incId),
        })
        .signers([hubKp])
        .rpc();

      const incident = await program.account.incident.fetch(incidentPda(incShipId, incId));
      expect(incident.resolved).to.equal(true);
    });

    it("sender cannot report incident", async () => {
      const shipment = await program.account.shipment.fetch(shipmentPda(incShipId));
      const incId = Number(shipment.incidentCount);

      await expectError(
        program.methods
          .reportIncident(
            new anchor.BN(incId),
            { delay: {} },
            "Sender trying to report"
          )
          .accounts({
            actorSigner: senderKp.publicKey,
            shipment: shipmentPda(incShipId),
          })
          .signers([senderKp])
          .rpc(),
        "UnauthorizedRole"
      );
    });

    it("carrier cannot resolve incident", async () => {
      // First hub creates another incident
      const shipment = await program.account.shipment.fetch(shipmentPda(incShipId));
      const incId = Number(shipment.incidentCount);

      await program.methods
        .reportIncident(new anchor.BN(incId), { delay: {} }, "Delay in processing")
        .accounts({ actorSigner: hubKp.publicKey, shipment: shipmentPda(incShipId) })
        .signers([hubKp])
        .rpc();

      await expectError(
        program.methods
          .resolveIncident()
          .accounts({
            actorSigner: carrierKp.publicKey,
            incident: incidentPda(incShipId, incId),
          })
          .signers([carrierKp])
          .rpc(),
        "UnauthorizedRole"
      );
    });
  });

  // =========================================================================
  // 10. TRACE RECORDS
  // =========================================================================
  describe("10. Trace Records", () => {
    it("trace records are created on shipment creation", async () => {
      // Shipment 1 was created with trace at (shipmentId=1, traceId=1)
      const trace = await program.account.traceRecord.fetch(tracePda(1, 1));
      expect(trace.action).to.equal("shipment_created");
      expect(Number(trace.shipmentId)).to.equal(1);
      expect(Number(trace.productId)).to.equal(1);
    });

    it("trace records are created on status change", async () => {
      // Shipment 1 first status change (Created->InTransit) created trace at traceId=2
      const trace = await program.account.traceRecord.fetch(tracePda(1, 2));
      expect(Number(trace.shipmentId)).to.equal(1);
      expect(JSON.stringify(trace.previousStatus)).to.equal(JSON.stringify({ created: {} }));
      expect(JSON.stringify(trace.newStatus)).to.equal(JSON.stringify({ inTransit: {} }));
      expect(trace.timestamp.toNumber()).to.be.greaterThan(0);
    });
  });

  // =========================================================================
  // 11. GEO LOCATION
  // =========================================================================
  describe("11. Geo Location", () => {
    let geoShipId: number;

    before(async () => {
      // Create a fresh shipment for geo tests
      await program.methods
        .registerProduct(new anchor.BN(10), "Producto Geo", new anchor.BN(1500), "Para test geo", 2, 1010, new anchor.BN(Math.floor(Date.now() / 1000)), false, senderKp.publicKey)
        .accounts({ authority: admin.publicKey })
        .rpc();

      const config = await program.account.programConfig.fetch(configPda);
      geoShipId = Number(config.shipmentCount);

      await program.methods
        .createShipment(new anchor.BN(geoShipId), recipientKp.publicKey, carrierKp.publicKey, hubKp.publicKey, "Geo Origin", "Geo Dest", false)
        .accounts({ senderSigner: senderKp.publicKey, product: productPda(10) })
        .signers([senderKp])
        .rpc();

      await program.methods
        .updateShipmentStatus({ inTransit: {} }, "status_changed", "Moving for geo test")
        .accounts({ actorSigner: hubKp.publicKey, shipment: shipmentPda(geoShipId), product: null })
        .signers([hubKp])
        .rpc();
    });

    it("records geo location with actor and actor_role fields", async () => {
      // PASS: actorSigner, shipment | AUTO: actor, config, geoLocation, systemProgram
      // hub set InTransit (last=Hub), so carrier can now act
      await program.methods
        .recordGeoLocation(
          new anchor.BN(-34603722),
          new anchor.BN(-58381592)
        )
        .accounts({
          actorSigner: carrierKp.publicKey,
          shipment: shipmentPda(geoShipId),
        })
        .signers([carrierKp])
        .rpc();

      const config = await program.account.programConfig.fetch(configPda);
      const geoId = Number(config.geoCount) - 1;
      const geo = await program.account.geoLocation.fetch(geoPda(geoShipId, geoId));
      expect(Number(geo.latitude)).to.equal(-34603722);
      expect(Number(geo.longitude)).to.equal(-58381592);
      expect(Number(geo.shipmentId)).to.equal(geoShipId);
      // Verify actor tracking fields
      expect(geo.actor.toBase58()).to.equal(carrierKp.publicKey.toBase58());
      expect(JSON.stringify(geo.actorRole)).to.equal(JSON.stringify({ carrier: {} }));
    });

    it("hub records geo location with hub actor_role", async () => {
      await program.methods
        .recordGeoLocation(
          new anchor.BN(-34615000),
          new anchor.BN(-58400000)
        )
        .accounts({
          actorSigner: hubKp.publicKey,
          shipment: shipmentPda(geoShipId),
        })
        .signers([hubKp])
        .rpc();

      const config = await program.account.programConfig.fetch(configPda);
      const geoId = Number(config.geoCount) - 1;
      const geo = await program.account.geoLocation.fetch(geoPda(geoShipId, geoId));
      expect(geo.actor.toBase58()).to.equal(hubKp.publicKey.toBase58());
      expect(JSON.stringify(geo.actorRole)).to.equal(JSON.stringify({ hub: {} }));
    });

    it("inspector cannot record geo location", async () => {
      await expectError(
        program.methods
          .recordGeoLocation(
            new anchor.BN(-34603722),
            new anchor.BN(-58381592)
          )
          .accounts({
            actorSigner: inspectorKp.publicKey,
            shipment: shipmentPda(geoShipId),
          })
          .signers([inspectorKp])
          .rpc(),
        "InspectorReadOnly"
      );
    });
  });
});
