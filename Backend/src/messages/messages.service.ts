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
import { ChatGateway } from 'src/chat/chat.gateway';

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
    @InjectModel(Channel.name) private channelModel: Model<ChannelDocument>,
    @InjectModel(Server.name) private serverModel: Model<ServerDocument>,
    private readonly chatGateway: ChatGateway,
  ) {}
  //################# Banword #################
  //### Notre module de ban words partie chargement et mise en memoire du fichier
  // cette fonctionnalité recuperer un fichier de mot trés trés vilain, la met en memoire , et via le regex controle le text envoyé par l utilisateur.
  // on remplace le mots par des *** si match avec x * sur la longueur du mot
  private banWords: string[] = [];

  onModuleInit() {
    try {
      const filePath = path.resolve(
        process.cwd(),
        './src/messages/Mots_Vilain.txt',
      );
      const content = fs.readFileSync(filePath, 'utf-8');
      this.banWords = content
        .split('\n') //separer par ligne
        .map((word) => word.trim()) // enlever les espaces
        .filter((word) => word.length > 0); // enlever les lignes vides
      console.log('Dans fonction banword de channel service');
    } catch (err) {
      console.error('Erreur lors du chargement des mots interdits:', err);
      this.banWords = [];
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
      return false;
    }
    return true;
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

    const filteredContent = this.filterBadWords(createMessageDto.content);

    // CRÉER LE MESSAGE
    const newMessage = new this.messageModel({
      content: filteredContent,
      authorId: new Types.ObjectId(userId),
      channelId: new Types.ObjectId(channelId),
      serverId: channel.serverId,
      isDeleted: false,
    });

    await newMessage.save();

    const populatedMessage = await newMessage.populate({
      path: 'authorId',
      select: 'username name avatar',
    });
    console.log('messagepop : ', populatedMessage);

    try {
      this.chatGateway.server.to(channelId).emit('message_user', {
        _id: populatedMessage._id,
        content: populatedMessage.content,
        author: populatedMessage.authorId,
        createdAt: populatedMessage.createdAt,
        channelId: channelId,
      });
    } catch (err) {
      console.log('erreur sur le brodcast dans messeges.service');
    }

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
    limit = 50,
    limMessageID?: string,
  ) {
    console.log('Service FindAllMessages (messages.service)');

    // LES VÉRIFICATIONS
    this.userIdValid(userId);
    this.channelIdValid(channelId);
    const channel = await this.getChannel(channelId);
    const server = await this.getServer(channel.serverId.toString());
    this.userIsMember(server, userId);

    // Si limMessageID est fourni, trouver son index dans le tableau
    let startIndex = 0;
    if (limMessageID && Types.ObjectId.isValid(limMessageID)) {
      const messageIndex = channel.messageIds.findIndex(
        (id) => id.toString() === limMessageID,
      );
      if (messageIndex !== -1) {
        // Commencer juste après ce message
        startIndex = messageIndex + 1;
      }
    }

    // Récupérer le channel avec les messages populés
    const populatedChannel = await channel.populate({
      path: 'messageIds',
      populate: {
        path: 'authorId',
        select: 'username name status avatar',
      },
      options: {
        // Trier par date (plus ancien en premier)
        sort: { createdAt: 1 },
      },
    });

    // Extraire les messages du channel
    const messages = populatedChannel.messageIds;

    // Pagination manuelle : prendre les X messages à partir de startIndex
    const paginatedMessages = messages.slice(startIndex, startIndex + limit);

    console.log(
      `Recupéré ${paginatedMessages.length} messages du channel ${channelId}`,
    );

    return paginatedMessages;
  }

  async remove(messageId: string, userId: string) {
    console.log('Service DeleteMessage (messages.service)');

    // LES VÉRIFICATIONS
    this.userIdValid(userId);
    this.messageIdValid(messageId);
    const message = await this.getMessage(messageId);
    this.serverIdValid(message.serverId.toString());
    const server = await this.getServer(message.serverId.toString());

    // Permissions :
    const isAuthor = this.userIsAuthor(message, userId);
    const hasAdminPerms = this.hasAdminPermission(server, userId);

    if (!isAuthor && !hasAdminPerms) {
      throw new ForbiddenException(
        'Vous ne pouvez supprimer que vos propres messages (ou être admin)',
      );
    }
    console.log('Vous avez les permissions pour supprimer ce message');

    const channelId = message.channelId.toString();

    //suppression du message du db de channel
    await this.channelModel.findByIdAndUpdate(message.channelId, {
      $pull: { messageIds: new Types.ObjectId(messageId) },
    });

    //suppression de message du db des messages
    await this.messageModel.findByIdAndDelete(messageId);

    console.log(`Message ${messageId} supprimé par ${userId}`);

    this.chatGateway.server.to(channelId).emit('message_deleted', {
      messageId: messageId,
      channelId: channelId,
    });

    return {
      message: 'Message supprimé avec succés',
    };
  }
}
