import {
  Injectable,
  Logger,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(Notification)
    private readonly repo: Repository<Notification>,
  ) {}

  async findAll(wallet: string): Promise<Notification[]> {
    try {
      return await this.repo.find({
        where: { wallet },
        order: { createdAt: 'DESC' },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`findAll failed: ${message}`);
      throw new InternalServerErrorException(`Error al obtener notificaciones: ${message}`);
    }
  }

  async create(dto: CreateNotificationDto): Promise<{ status: number; message: string }> {
    try {
      await this.repo.save({ ...dto, status: false });
      return { status: 201, message: 'Notificacion creada correctamente' };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`create failed: ${message}`);
      throw new InternalServerErrorException(`Error al crear notificacion: ${message}`);
    }
  }

  async findOne(id: string): Promise<Notification> {
    const notif = await this.repo.findOne({ where: { id_notif: id } });
    if (!notif) throw new NotFoundException(`Notificacion ${id} no encontrada`);
    return notif;
  }

  async markRead(id: string, wallet: string): Promise<{ status: number; message: string }> {
    const notif = await this.repo.findOne({ where: { id_notif: id, wallet } });
    if (!notif) throw new NotFoundException(`Notificacion ${id} no encontrada para esta wallet`);

    try {
      notif.status = true;
      await this.repo.save(notif);
      return { status: 200, message: 'Notificacion marcada como leida' };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`markRead failed: ${message}`);
      throw new InternalServerErrorException(`Error al marcar notificacion: ${message}`);
    }
  }

  async markAllRead(wallet: string): Promise<{ status: number; message: string; updated: number }> {
    try {
      const result = await this.repo.update({ wallet, status: false }, { status: true });
      return {
        status: 200,
        message: 'Notificaciones marcadas como leidas',
        updated: result.affected ?? 0,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`markAllRead failed: ${message}`);
      throw new InternalServerErrorException(`Error al marcar notificaciones: ${message}`);
    }
  }
}
