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
  Request,
  UseGuards,
  Query,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import { MessageDto } from './messages.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('channels/:channelId/messages')
@UseGuards(JwtAuthGuard)
export class ChannelMessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  // ✓ POST /channels/{id}/messages - Send a message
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

  // GET /channels/{id}/messages - Get channel message history
  @Get()
  async findAll(
    @Param('channelId') channelId: string,
    @Request() req,
    @Query() query: any, // Pour la pagination et les filtres
  ) {
    const userId = req.user?.userId.toString();
    return await this.messagesService.findAllByChannel(
      channelId,
      userId,
      query,
    );
  }
}

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  // ✓ DELETE /messages/{id} - Delete message
  @Delete(':id')
  async remove(@Param('id') id: string, @Request() req) {
    const userId = req.user?.userId.toString();
    return await this.messagesService.remove(id, userId);
  }
}
