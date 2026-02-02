import { Controller, Get, Post, Body, Patch, Param, Delete, BadRequestException } from '@nestjs/common';
import { ServerService } from './server.service';
import { CreateServerDto } from './dto/create-server.dto';
import { UpdateServerDto } from './dto/update-server.dto';
import { join } from 'path';

@Controller('servers')
export class ServerController {
  constructor(private readonly serverService: ServerService) {}

  //#######################################################

  // création du nouveau channel avec impossition d'un dto.
  @Post(":id/channels")
  create(
  @Param('id') idServerUrl : string, // id du serveur
  @Body() data : CreateServerDto) {
    console.log (`Post sur l IDserveur  : ${data.idServer} avec un nom de channel : ${data.nameChannel}`)

      // code pour creer en bdd un serveur avec le user en propriétaire 

      // petit secu de parano. on interdit l'acces si l'id serveur cliqué et pas identique au id serveur utilisateur
    if (idServerUrl !== data.idServer) {
      throw new BadRequestException("Tentative de corruption de serveur");
    }

    return "Ok";
  }

  // distribut la liste des channels à laquel il a acces . a l ourture de la page 
  @Get(":id/channels")
  findAll(@Param('id') id : string){
    return this.serverService.findAllChannelsByServer(+id)
  }

  // // récuperation des
  // @Get(':id/channels')
  // //@useAuth(authGuard) 
  // async sendListServers(
  //   @Param('id') id: string, /*@AuthSession session */) {
  //     console.log(`Un utilisateur tente de ce connecter au serveur ${id}`)
    

  //   return this.serverService.create(id);
  // }
 

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.serverService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateServerDto: UpdateServerDto) {
    return this.serverService.update(+id, updateServerDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.serverService.remove(+id);
  }
}
