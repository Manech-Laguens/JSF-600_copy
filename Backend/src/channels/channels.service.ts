import { Injectable } from '@nestjs/common';
import { CreateChannelDto } from './dto/create-channel.dto';
import { UpdateChannelDto } from './dto/update-channel.dto';

@Injectable()
export class ChannelsService {

  // fonction de recher des channel par server via son ID
  findAllChannelsByServer(serverId: number) {
    console.log(`recherche de salon sur le serveur  ${serverId}`);


    // faire le retour depuis la bbd avec la recherche par id 
    
    return `Retour des channel par les id pour le serveur ${serverId}`
  }


 
  create(createChannelDto: CreateChannelDto) {
    return 'This action adds a new channel';
  }

  findAll() {
    return `This action returns all channels`;
  }

  findOne(id: number) {
    return `This action returns a #${id} channel`;
  }

  update(id: number, updateChannelDto: UpdateChannelDto) {
    return `This action updates a #${id} channel`;
  }

  remove(id: number) {
    return `This action removes a #${id} channel`;
  }
}
