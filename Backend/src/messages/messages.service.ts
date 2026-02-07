/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Message, MessageDocument } from './messages.schema';
import { Channel, ChannelDocument } from '../channels/channels.schema';
import { Server, ServerDocument, UserRole } from '../server/server.schema';
import { MessageDto } from './messages.dto';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
    @InjectModel(Channel.name) private channelModel: Model<ChannelDocument>,
    @InjectModel(Server.name) private serverModel: Model<ServerDocument>,
  ) {}
  //################# Banword #################
  //### Notre module de ban words partie chargement et mise en memoire du fichier
  // cette fonctionnalité recuperer un fichier de mot trés trés vilain, la met en memoire , et via le regex controle le text envoyé par l utilisateur.
  // on remplace le mots par des *** si match avec x * sur la longueur du mot
  private banWords: string[] = [];

  //onModuleInit() {
  //  try {
  //    const filePath = path.resolve(process.cwd(), 'Mots_Vilain.txt');
  //    const content = fs.readFileSync(filePath, 'utf-8');
  //    this.banWords = content
  //      .split('\n')
  //      .map((word) => word.trim())
  //      .filter((word) => word.length > 0);
  //    console.log('Dans fonction banword de channel service');
  //  } catch (err) {
  //    console.error('❌ Erreur lors du chargement des mots interdits:', err);
  //    throw new InternalServerErrorException(
  //      'Erreur lors du chargement des mots interdits',
  //    );
  //  }
  //}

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

  // Son rôle ?
  private getMemberRole(server: ServerDocument, userId: string) {
    if (server.ownerId.toString() === userId) {
      return UserRole.OWNER;
    }
    const member = server.members.find((m) => m.userId.toString() === userId);
    return member ? member.role : null;
  }

  // Il a les permissions d'admin ? (owner ou admin)
  private hasAdminPermission(server: ServerDocument, userId: string): boolean {
    const role = this.getMemberRole(server, userId);
    return role === UserRole.OWNER || role === UserRole.ADMIN;
  }

  //################# Vérifications d'existence #################

  private userIdValid(userId: string) {
    if (!userId) {
      throw new UnauthorizedException('Utilisateur non authentifié');
    }
    console.log('ID utilisateur est validé');
  }

  private channelIdValid(channelId: string) {
    if (!Types.ObjectId.isValid(channelId)) {
      throw new BadRequestException('ID de channel invalide');
    }
    console.log('ID de channel est valide');
  }

  private messageIdValid(messageId: string) {
    if (!Types.ObjectId.isValid(messageId)) {
      throw new BadRequestException('ID de message invalide');
    }
    console.log('ID de message est valide');
  }

  private serverIdValid(serverId: string) {
    if (!Types.ObjectId.isValid(serverId)) {
      throw new BadRequestException('ID de serveur invalide');
    }
    console.log('ID de serveur est valide');
  }

  private async getChannel(channelId: string) {
    const channel = await this.channelModel.findById(channelId);
    if (!channel) {
      throw new NotFoundException('Channel non trouvé');
    }
    console.log('Channel est trouvé');
    return channel;
  }

  private async getServer(serverId: string) {
    const server = await this.serverModel.findById(serverId);
    if (!server) {
      throw new NotFoundException('Serveur non trouvé');
    }
    console.log('Serveur est trouvé');
    return server;
  }

  private async getMessage(messageId: string) {
    const message = await this.messageModel.findById(messageId);
    if (!message) {
      throw new NotFoundException('Message non trouvé');
    }
    console.log('Message est trouvé');
    return message;
  }

  private userIsMember(server: ServerDocument, userId: string) {
    if (!this.isMember(server, userId)) {
      throw new ForbiddenException("Vous n'êtes pas membre de ce serveur");
    }
    console.log('Vous êtes bien membre du serveur');
  }

  private userIsAuthor(message: MessageDocument, userId: string) {
    if (message.authorId.toString() !== userId) {
      throw new ForbiddenException(
        'Vous ne pouvez modifier que vos propres messages',
      );
    }
    console.log("Vous êtes bien l'auteur du message");
  }

  //################# Les Requettes #################
  async create(channelId: string, createMessageDto: MessageDto, userId: any) {
    console.log('Service CreateMessage (messages.service)');

    // LES VÉRIF
    this.userIdValid(userId);
    this.channelIdValid(channelId);
    const channel = await this.getChannel(channelId);
    const server = await this.getServer(channel.serverId.toString());
    this.userIsMember(server, userId);

    // CRÉER LE MESSAGE
    const newMessage = new this.messageModel({
      content: createMessageDto.content,
      authorId: new Types.ObjectId(userId),
      channelId: new Types.ObjectId(channelId),
      serverId: channel.serverId,
      isDeleted: false,
    });

    await newMessage.save();

    await this.channelModel.findByIdAndUpdate(channelId, {
      $addToSet: { messageIds: newMessage._id },
    });

    return {
      message: 'Message envoyé avec succès',
      data: newMessage,
    };
  }

  async findAllByChannel(
    channelId: string,
    userId: string,
    limit = 50, // 50 par défaut
    limMessageID?: string, // D d'un message, pour charger les messages avant celui-ci
  ) {
    console.log('Service FindAllMessages (messages.service)');

    // LES VÉRIFICATIONS
    this.userIdValid(userId);
    this.channelIdValid(channelId);
    const channel = await this.getChannel(channelId);
    const server = await this.getServer(channel.serverId.toString());
    this.userIsMember(server, userId);

    // Construire la requête
    const query: any = {
      channelId: new Types.ObjectId(channelId),
    };

    // Pagination : si limMessageID est fourni, récupérer les messages avant ce message
    if (limMessageID && Types.ObjectId.isValid(limMessageID)) {
      const limMessageIDMessage =
        await this.messageModel.findById(limMessageID);
      if (limMessageIDMessage) {
        query.createdAt = { $lt: limMessageIDMessage.createdAt };
      }
    }

    const messages = await this.messageModel
      .find(query)
      .populate('authorId', 'username name status')
      .sort({ createdAt: -1 }) // Plus récent en premier
      .limit(limit)
      .lean();

    // Inverser l'ordre pour avoir du plus ancien au plus récent
    const orderedMessages = messages.reverse();

    console.log(
      `✅ Récupéré ${orderedMessages.length} messages du channel ${channelId}`,
    );

    return orderedMessages;
  }

  async remove(id: string, userId: any) {
    throw new Error('Method not implemented.');
  }
}
