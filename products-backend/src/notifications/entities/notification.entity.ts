import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id_notif: string;

  @Column({ length: 150 })
  title: string;

  @Column({ length: 200 })
  description: string;

  @Column({ default: false })
  status: boolean;

  @Column()
  wallet: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
