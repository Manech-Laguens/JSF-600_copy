/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/await-thenable */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  Param,
  Delete,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ChannelsService } from './channels.service';
import { ChannelDto } from './dto/channel.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

// controller pour les channels mais avec entré serveurs pour la réccupération.
@Controller('servers/:serverId/channels')
@UseGuards(JwtAuthGuard)
export class ServerChannelsController {
  constructor(private readonly channelsService: ChannelsService) {}

  // création du nouveau channel avec impossition d'un dto.
  @Post()
  async create(
    @Param('serverId') serverId: string, // id du serveur
    @Body() channelDto: ChannelDto,
    @Request() req,
  ) {
    const userId = req.user?.userId.toString();
    return await this.channelsService.create(serverId, channelDto, userId);
  }

  @Get()
  async findAll(@Param('serverId') serverId: string, @Request() req) {
    const userId = req.user?.userId.toString();
    return await this.channelsService.findAll(serverId, userId);
  }
}

//######################################## Channels

@Controller('channels')
@UseGuards(JwtAuthGuard)
export class ChannelsController {
  constructor(private readonly channelsService: ChannelsService) {}

  // GET /channels/{id} - Get channel details
  @Get(':id')
  async findOne(@Param('id') channelId: string, @Request() req) {
    const userId = req.user?.userId.toString();
    return await this.channelsService.findOne(channelId, userId);
  }

  // PUT /channels/{id} - Update channel
  @Put(':id')
  async update(
    @Param('id') channelId: string,
    @Body() updateChannelDto: ChannelDto,
    @Request() req,
  ) {
    const userId = req.user?.userId.toString();
    return await this.channelsService.update(
      channelId,
      updateChannelDto,
      userId,
    );
  }

  // DELETE /channels/{id} - Delete channel
  @Delete(':id')
  async remove(@Param('id') channelId: string, @Request() req) {
    const userId = req.user?.userId || req.user?.id;
    return await this.channelsService.remove(channelId, userId);
  }

  // ##################  champ pour les messages  ################# ----> à mettre dans un controller séparé

  //// POST /channels/{id}/messages - Send a message
  //@Post(':id/messages')
  //sendMessage(
  //  @Param('id') channelId: string, // id du channel
  //  @Body() data: SendMessageDto,
  //) {
  //  console.log(
  //    `¨Post pour le message : ${data.textMessage} avec un id channel N° :`,
  //  );
  //
  //  // code pour creer en bdd un serveur avec le user en propriétaire
  //
  //  // petit secu de parano. on interdit l'acces si l'id serveur cliqué et pas identique au id serveur utilisateur
  //  // if (String (idServerUrl) !== String (data.idServer)) {
  //  //   throw new BadRequestException("Tentative de corruption de serveur");
  //  // }
  //
  //  return 'Ok pour envoie de message ';
  //}
  //
  //// GET /channels/{id}/messages - Get channel message history
  //@Get(':id/messages')
  //findAllMessages(@Param('id') channelId: string) {
  //  console.log(
  //    `Demande historique des messages du channel N° : ${channelId} `,
  //  );
  //  return 'findAllMessages succes';
  //}
}

//@Controller('messages')
//@UseGuards(JwtAuthGuard)
//export class MessageController {
//  constructor(private readonly channelsService: ChannelsService) {}
//
//  //DELETE /messages/{id} - Delete message
//  @Delete(':id')
//  remove(@Param('id') messageId: string) {
//    console.log(`Demande de suppression du message N° : ${messageId} `);
//    return 'ok delete message';
//  }
//}

//################################
