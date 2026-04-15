import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Product } from './product.entity';

export enum QueueJobStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  DONE = 'done',
  FAILED = 'failed',
}

@Entity('status_queues')
export class QueueJob {
  @PrimaryGeneratedColumn()
  id: number;

  // BullMQ job ID
  @Column({ unique: true })
  jobId: string;

  @Column({
    type: 'enum',
    enum: QueueJobStatus,
    default: QueueJobStatus.PENDING,
  })
  status: QueueJobStatus;

  // Denormalized for quick lookups without joining products
  @Column()
  productName: string;

  @Column()
  wallet: string;

  // Batch tracking for bulk uploads
  @Column({ nullable: true })
  batchId: string;

  @Column({ nullable: true })
  batchTotal: number;

  @Column({ nullable: true })
  adminWallet: string;

  @Column({ type: 'text', nullable: true })
  errorMessage: string;

  // Set once the job succeeds and the Product row is created
  @ManyToOne(() => Product, (product) => product.queueJobs, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'productId' })
  product: Product;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
