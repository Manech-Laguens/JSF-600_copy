import { Injectable } from '@nestjs/common';
import { CreateServerDto } from './dto/create-server.dto';
import { UpdateServerDto } from './dto/update-server.dto';
import { Channel } from 'diagnostics_channel';
import { ok } from 'assert';

@Injectable()
export class ServerService {
  create(id: string) {
    const exemple = `select * from server where id=${id} and user_list contain session.user_id`


    return 'This action adds a new server';
  }

  findAllChannelsByServer(serverId: number) {
  // Logique pour chercher en base de données :
  // SELECT * FROM channels WHERE serverId = serverId
  return ok;
}

  findAll() {
    return `This action returns all server`;
  }

  findOne(id: number) {
    return `This action returns a #${id} server`;
  }

  update(id: number, updateServerDto: UpdateServerDto) {
    return `This action updates a #${id} server`;
  }

  remove(id: number) {
    return `This action removes a #${id} server`;
  }
}
