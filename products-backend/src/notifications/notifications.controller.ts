import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { Notification } from './entities/notification.entity';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get()
  async findAll(@Query('wallet') wallet: string): Promise<Notification[]> {
    return await this.service.findAll(wallet);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateNotificationDto,
  ): Promise<{ status: number; message: string }> {
    return await this.service.create(dto);
  }

  // read-all debe ir ANTES de :id para que NestJS no lo interprete como param
  @Put('read-all')
  async markAllRead(
    @Body('wallet') wallet: string,
  ): Promise<{ status: number; message: string; updated: number }> {
    return await this.service.markAllRead(wallet);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Notification> {
    return await this.service.findOne(id);
  }

  @Put(':id/read')
  async markRead(
    @Param('id') id: string,
    @Body('wallet') wallet: string,
  ): Promise<{ status: number; message: string }> {
    return await this.service.markRead(id, wallet);
  }
}
