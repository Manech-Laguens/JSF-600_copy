import { Injectable } from '@nestjs/common';
import { CreateChannelDto } from './dto/create-channel.dto';
import { UpdateChannelDto } from './dto/update-channel.dto';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class ChannelsService {
  //### Notre module de ban words partie chargement et mise en memoire du fichier
  // cette fonctionnalité recuperer un fichier de mot trés trés vilain, la met en memoire , et via le regex controle le text envoyé par l utilisateur.
  // on remplace le mots par des *** si match avec x * sur la longueur du mot

  private banWords: string[] = [];

  onModuleInit() {
    try {
      const filePath = path.resolve(process.cwd(), 'Mots_Vilain.txt');
      const content = fs.readFileSync(filePath, 'utf-8');
      this.banWords = content
        .split('\n')
        .map((word) => word.trim())
        .filter((word) => word.length > 0);
      console.log('Dans fonction banword de channel service');
    } catch (err) {
      console.error('Erreur dans channels.service pour le banword');
    }
  }

  private filterBadWords(text: string): string {
    let filterText = text;

    this.banWords.forEach((word) => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      filterText = filterText.replace(regex, (match) =>
        '*'.repeat(match.length),
      );
    });
    return filterText;
  }

  //################# Fin du Banword #################

  // fonction de recher des channel par server via son ID
  findAllChannelsByServer(serverId: number) {
    console.log(`recherche de salon sur le serveur  ${serverId}`);

    // faire le retour depuis la bbd avec la recherche par id

    return `Retour des channel par les id pour le serveur ${serverId}`;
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
