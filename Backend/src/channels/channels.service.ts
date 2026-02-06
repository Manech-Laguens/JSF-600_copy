import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ChannelDto } from './dto/channel.dto';
import * as path from 'path';
import * as fs from 'fs';
import { InjectModel } from '@nestjs/mongoose';
import { ChannelDocument, Channel } from './channels.schema';
import { ServerDocument, Server, UserRole } from 'src/server/server.schema';
import { Model, Types } from 'mongoose';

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

  // L'utilisateur est membre ?
  private isMember(server: ServerDocument, userId: string): boolean {
    return server.members.some((member) => member.userId.toString() === userId);
  }

  // Son role ?
  private getMemberRole(server: ServerDocument, userId: string) {
    if (server.ownerId.toString() === userId) {
      return UserRole.OWNER;
    }
    const member = server.members.find((m) => m.userId.toString() === userId); // find retourne directement l'objet du coup il faut convertir
    return member ? member.role : null;
    // on doit mettre : null parce que UserRole ne peut pas etre null et on peut ne pas etre membre
    // le sytaxe est une if/else oneliner
  }

  // Il a les permissions d'admin ? (owner ou admin)
  private hasAdminPermission(server: ServerDocument, userId: string): boolean {
    const role = this.getMemberRole(server, userId);
    return role === UserRole.OWNER || role === UserRole.ADMIN;
  }

  //################# Vérifications d'existance #################

  private userIdValid(userId: string) {
    if (!userId) {
      throw new UnauthorizedException('Utilisateur non authentifié');
    }
    console.log('ID de serveur est validé');
  }

  private serverIdValid(serverId: string) {
    if (!Types.ObjectId.isValid(serverId)) {
      throw new BadRequestException('ID de serveur invalide');
    }
    console.log('ID de serveur est valide');
  }

  private channelIdValid(channelId: string) {
    if (!Types.ObjectId.isValid(channelId)) {
      throw new BadRequestException('ID de channel invalide');
    }
    console.log('ID de serveur est valide');
  }

  private async getServer(serverId: string) {
    const server = await this.serverModel.findById(serverId);
    if (!server) {
      throw new NotFoundException('Serveur non trouvé');
    }
    console.log('Serveur est trouvé');
    return server;
  }

  private userIsMember(server: ServerDocument, userId: string) {
    if (!this.isMember(server, userId)) {
      throw new ForbiddenException("Vous n'êtes pas membre de ce serveur");
    }
    console.log('Vous est bien membre de serveur');
  }

  private async getChannel(channelId: string) {
    const channel = await this.channelModel.findById(channelId);

    if (!channel) {
      throw new NotFoundException('Channel non trouvé');
    }

    console.log('Channel est trouvé');
    return channel;
  }

  //################# Les Requettes #################

  // .../servers/:serverId/channels

  //Créer un channel dans un serveur
  async create(serverId: string, channelDto: ChannelDto, userId: string) {
    // LES VÉRIFICATIONS
    this.userIdValid(userId);

    this.serverIdValid(serverId);

    const server = await this.getServer(serverId);

    this.userIsMember(server, userId);

    // Seuls owner et admin peuvent créer des channels
    if (!this.hasAdminPermission(server, userId)) {
      throw new ForbiddenException(
        'Seuls les propriétaires et administrateurs peuvent créer des channels',
      );
    }
    console.log('Vous etes proprio / admin du server');

    // Vérifier qu'il n'existe pas déjà un channel avec ce nom dans ce serveur
    const existingChannel = await this.channelModel.findOne({
      serverId: new Types.ObjectId(serverId),
      name: channelDto.name,
    });

    if (existingChannel) {
      throw new ConflictException(
        'Un channel avec ce nom existe déjà dans ce serveur',
      );
    }
    console.log('Le channel a bien une nouvelle nom');

    // CRÉER LE CHANNEL
    const newChannel = new this.channelModel({
      name: channelDto.name,
      serverId: new Types.ObjectId(serverId),
      createdBy: new Types.ObjectId(userId),
    });

    // on met await pour faire en sorte que la tache soit fini avant de passer à la prochaine ligne
    await newChannel.save();

    await this.serverModel.findByIdAndUpdate(serverId, {
      $addToSet: { channelIds: newChannel._id },
    });

    console.log(`Channel créé: ${newChannel.name} dans serveur ${serverId}`);

    return {
      message: 'Channel créé avec succès',
      channel: newChannel,
    };
  }

  // Fonction de recher des channel par server via son ID
  async findAll(serverId: string, userId: string) {
    console.log('Service FindAllChannels (channels.service)');

    // Les vérif
    this.userIdValid(userId);
    this.serverIdValid(serverId);
    const server = await this.getServer(serverId);
    this.userIsMember(server, userId);

    const channels = await this.channelModel
      .find({
        serverId: new Types.ObjectId(serverId),
      })
      .lean();

    return channels;
  }

  // .../channels/{id}

  async findOne(channelId: string, userId: string) {
    this.userIdValid(userId);

    this.channelIdValid(channelId);

    const channel = await this.getChannel(channelId);

    await this.getServer(channel.serverId.toString());

    return channel;
  }

  async update(channelId: string, channelDto: ChannelDto, userId: string) {
    this.userIdValid(userId);
    this.channelIdValid(channelId);
    const channel = await this.getChannel(channelId);
    const server = await this.getServer(channel.serverId.toString());
    this.userIsMember(server, userId);

    // Vérif pour ne pas changer le nom à un truc déjà existant
    if (channelDto.name !== channel.name) {
      const existingChannel = await this.channelModel.findOne({
        name: channelDto.name,
      });

      if (existingChannel) {
        throw new ConflictException(
          'Un channel avec ce nom existe déjà dans ce serveur',
        );
      }
    }
    channel.name = channelDto.name;
    await channel.save();

    console.log(`Channel mis à jour: ${channel.name}`);

    return {
      message: 'Channel mis à jour avec succès',
      channel,
    };
  }

  async remove(channelId: string, userId: string) {
    this.userIdValid(userId);
    this.channelIdValid(channelId);
    const channel = await this.getChannel(channelId);
    const server = await this.getServer(channel.serverId.toString());
    if (!this.hasAdminPermission(server, userId)) {
      throw new ForbiddenException(
        'Seuls les propriétaires et administrateurs peuvent supprimer les channels',
      );
    }
    await this.serverModel.findByIdAndUpdate(channel.serverId, {
      $pull: { channelIds: new Types.ObjectId(channelId) },
    });

    await this.channelModel.findByIdAndDelete(channelId);

    console.log(`Channel supprimé: ${channel.name}`);

    return {
      message: 'Channel supprimé avec succès',
    };
  }
}
