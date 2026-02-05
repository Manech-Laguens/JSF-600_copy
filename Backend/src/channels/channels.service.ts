import { Injectable } from '@nestjs/common';
import { ChannelDto } from './dto/channel.dto';
import * as path from 'path';
import * as fs from 'fs';
import { InjectModel } from '@nestjs/mongoose';
import { ChannelDocument, Channel } from './channels.schema';
import { ServerDocument, Server } from 'src/server/server.schema';
import { Model } from 'mongoose';

@Injectable()
export class ChannelsService {
  constructor(
    @InjectModel(Channel.name) private channelModel: Model<ChannelDocument>,
    @InjectModel(Server.name) private serverModel: Model<ServerDocument>,
  ) {}

  // !!!!!! À DEPLACER DANS LES MESSAGES PLUS TARD !!!!!!
  //################# Banword #################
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

  //################# Vérifications des membres + leurs droits #################

  //################# Les Requettes #################

  // .../servers/:serverId/channels

  //Créer un channel dans un serveur
  create(serverId: string, channelDto: ChannelDto, userId: string) {
    return 'This action adds a new channel';
  }

  // Fonction de recher des channel par server via son ID
  findAll(serverId: string) {
    return `Retour des channel par les id pour le serveur ${serverId}`;
  }

  // .../channels/{id}

  findOne(id: string) {
    return `This action returns a #${id} channel`;
  }

  update(id: string, channelDto: ChannelDto, userId: string) {
    return `This action updates a #${id} channel`;
  }

  remove(id: string) {
    return `This action removes a #${id} channel`;
  }
}
