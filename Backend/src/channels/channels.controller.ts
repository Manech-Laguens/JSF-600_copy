import { Controller, Get,Put, Post, Body, Patch, Param, Delete, BadRequestException } from '@nestjs/common';
import { ChannelsService } from './channels.service';
import { CreateChannelDto } from './dto/create-channel.dto';
import { UpdateChannelDto } from './dto/update-channel.dto';
import { SendMessageDto } from './dto/create-channel.dto';

// controller pour les channels mais avec entré serveurs pour la réccupération.
@Controller('servers')
export class ServerChannelsController {
  constructor(private readonly channelsService: ChannelsService) {}


  // création du nouveau channel avec impossition d'un dto.
   @Post(":serverId/channels")
    create(
    @Param('serverId') idServerUrl : string, // id du serveur
    @Body() data : CreateChannelDto) {
      console.log (`Post sur l IDserveur  : ${data.idUrl} avec un nom de channel : ${data.nameChannel}`)
  
        // code pour creer en bdd un serveur avec le user en propriétaire 
  
        // petit secu de parano. on interdit l'acces si l'id serveur cliqué et pas identique au id serveur utilisateur
      // if (String (idServerUrl) !== String (data.idServer)) {
      //   throw new BadRequestException("Tentative de corruption de serveur");
      // }
  
      return "Ok";
    }
  


  @Get(':serverId/channels')
  findAllChannels(
    @Param('serverId') serverId: string) {
    console.log(`Liste des channels pour le serveur : ${serverId}`);
    
    // On convertit serverId en nombre avec le "+" si ton service attend un number
    return this.channelsService.findAllChannelsByServer(+serverId);
  }

 
  @Get()
  findAll() {
    return this.channelsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.channelsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateChannelDto: UpdateChannelDto) {
    return this.channelsService.update(+id, updateChannelDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.channelsService.remove(+id);
  }
}


//######################################## Channels

@Controller('channels')
export class ChannelsController {
  constructor(private readonly channelsService: ChannelsService) {}

   @Get(':id')
    findOne(
      @Param('id') channelId: string) {
      console.log(`GET pour le details des channels : ${channelId}`);
      
      // On convertit serverId en nombre avec le "+" si ton service attend un number
      return this.channelsService.findOne(+channelId);
    }
    
    @Put(':id')
    updateFullChannel(
      @Param('id') id: string, 
      @Body() updateDto: UpdateChannelDto // Le DTO contient les nouvelles infos
    ) {
      console.log(`Mise à jour du channel N°: ${id}`);
      return this.channelsService.update(+id, updateDto);
    }


    @Delete(':id')
    remove(@Param('id') id: string) {
      console.log(`Demande de suppression du channel N° : ${id}`);
      
      // Kiiiiiiillllll
      return "ok";
    }

    // ##################  champ pour les messages  #################
   @Post(":id/messages")
    sendMessage(
    @Param('id') id : string, // id du channel
    @Body() data : SendMessageDto) {
      console.log (`¨Post pour le message : ${data.textMessage} avec un id channel N° : ${data.idChannel}`)
  
        // code pour creer en bdd un serveur avec le user en propriétaire 
  
        // petit secu de parano. on interdit l'acces si l'id serveur cliqué et pas identique au id serveur utilisateur
      // if (String (idServerUrl) !== String (data.idServer)) {
      //   throw new BadRequestException("Tentative de corruption de serveur");
      // }
  
      return "Ok pour envoie de message ";
    }

}
@Controller('messages')
export class MessageController {
  constructor(private readonly channelsService: ChannelsService) {}

  @Delete(':id')
    remove(@Param('id') id: string) {
      console.log(`Demande de suppression du message N° : ${id} `);
      
      // On nous impose dans l exo d'avoir un delete avec ID mais il faudrait avoir egalement le ID sur channel 
      // donc soit tu fait un rechehr par le user qui est logé et donc sur va chercher ces message ou alors faut trouver une solution pour avoir le ID channel et id message et v&érifier que le user et bien le proprio du message . 
      // l exo impose un truc pas tres secu.
      return "ok delete message";
    }
}





    //################################



