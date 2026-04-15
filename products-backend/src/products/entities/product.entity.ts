import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { QueueJob } from './queue-job.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  productId: number;

  @Column()
  name: string;

  @Column('bigint')
  price: number;

  @Column()
  description: string;

  @Column()
  quantity: number;

  @Column()
  sku: number;

  @Column('bigint')
  purchaseDate: number;

  @Column()
  isIot: boolean;

  @Column()
  wallet: string;

  @Column({ nullable: true })
  txSignature: string;

  @OneToMany(() => QueueJob, (job) => job.product)
  queueJobs: QueueJob[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
