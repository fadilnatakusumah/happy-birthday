import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
} from 'typeorm';
import { User } from './User';

export enum MessageStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  FAILED = 'FAILED',
  RETRYING = 'RETRYING',
}

@Entity()
export class MessageLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, (user) => user.id)
  user!: User;

  @Column()
  fullName!: string;

  @Column({ type: 'timestamp with time zone' })
  scheduledSendTimeUtc!: Date;

  @Column({ type: 'timestamp with time zone', nullable: true })
  actualSendTimeUtc!: Date | null;

  @Column({
    type: 'enum',
    enum: MessageStatus,
    default: MessageStatus.PENDING,
  })
  status!: MessageStatus;

  @Column({ type: 'text', nullable: true })
  emailServiceResponse!: string | null;

  @Column({ default: 0 })
  retriesAttempted!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
