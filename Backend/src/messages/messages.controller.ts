/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Request,
  UseGuards,
  Query,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import { MessageDto } from './messages.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { create } from 'domain';

@Controller('channels/:channelId/messages')
@UseGuards(JwtAuthGuard)
export class ChannelMessagesController {
  constructor(private readonly messagesService: MessagesService) {}
  // POST /channels/{channelId}/messages - Envoyer un message
  @Post()
  async create(
    @Param('channelId') channelId: string,
    @Body() createMessageDto: MessageDto,
    @Request() req,
  ) {
    const userId = req.user?.userId.toString();
    return await this.messagesService.create(
      channelId,
      createMessageDto,
      userId,
    );
  }

  //GET /channels/{channelId}/messages - Récupérer l'historique
  @Get()
  async findAll(
    @Param('channelId') channelId: string,
    @Query('limit') limit?: string,
    @Query('before') limMessageID?: string,
    //Extrait les paramètres de requête (query string)
    //Exemple : pour /users?role=admin, récupère role=admin
    @Request() req?,
  ) {
    const userId = req.user?.userId.toString();
    const limitNum = limit ? parseInt(limit, 10) : 50;
    return await this.messagesService.findAllByChannel(
      channelId,
      userId,
      limitNum,
      limMessageID,
    );
  }
}

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  // DELETE /messages/{id} - Supprimer un message
  @Delete(':id')
  async remove(@Param('id') id: string, @Request() req) {
    const userId = req.user?.userId.toString();
    return await this.messagesService.remove(id, userId);
  }
}
