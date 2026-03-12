/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateServerDto } from './dto/create-server.dto';
import {
  JoinServerDto,
  UpdateMemberRoleDto,
  UpdateServerDto,
  KickMemberDto,
} from './dto/update-server.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Server, ServerDocument, UserRole } from './server.schema';
import { User, UserDocument } from '../auth/user.schema'; // Ajustez le chemin selon votre structure
import { Channel, ChannelDocument } from '../channels/channels.schema';
import { nanoid } from 'nanoid';
import { ChatGateway } from 'src/chat/chat.gateway';
import { BanType, SocketNews } from 'src/websocket/websocket.context';

@Injectable()
export class ServerService {
  constructor(
    @InjectModel(Server.name) private serverModel: Model<ServerDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Channel.name) private channelModel: Model<ChannelDocument>,
    private readonly ChatGateway: ChatGateway,
    private readonly socketNews: SocketNews,
  ) {}

  // FONCTIONS INTERMÉDIAIRES QUI SERONT UTILISÉS DANS LES REQUETTES

  // Génère un code d'invitation unique
  private generateInviteCode(): string {
    return nanoid(6);
  }

  // L'utilisateur est membre ?
  private isMember(server: ServerDocument, userId: string): boolean {
    return server.members.some((member) => member.userId.toString() === userId);
  }

  private getOneMember(server: ServerDocument, userId: string): boolean {
    const member = server.members.some(
      (member) => member.userId.toString() === userId,
    );
    if (!member) {
      throw new ForbiddenException("Vous n'êtes pas membre de ce serveur");
    }
    return member;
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
    if (role === UserRole.OWNER || role === UserRole.ADMIN) {
      return true;
    }
    return false;
  }

  private userIsOwner(server: ServerDocument, userId: string) {
    if (server.ownerId.toString() !== userId) {
      console.log('Seul le propriétaire peut effectuer cette action');
      return false;
    }
    console.log('Vous êtes bien le propriétaire');
    return true;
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

  private async getServer(serverId: string) {
    const server = await this.serverModel.findById(serverId);
    if (!server) {
      throw new NotFoundException('Serveur non trouvé');
    }
    console.log('Serveur est trouvé');
    return server;
  }

  // LES REQUETTES

  //POST /servers - Create a new server
  async create(createServerDto: CreateServerDto, userId: string) {
    console.log('Service CreateServer (server.service)');

    const inviteCode = this.generateInviteCode();

    const newServer = new this.serverModel({
      name: createServerDto.nameServer,
      description: createServerDto.description,
      ownerId: new Types.ObjectId(userId),
      inviteCode,
      members: [
        {
          userId: new Types.ObjectId(userId),
          role: UserRole.OWNER,
          joinedAt: new Date(),
        },
      ],
    });

    await newServer.save();

    await this.userModel.findByIdAndUpdate(userId, {
      $addToSet: { serverIds: newServer._id }, // $addToSet est une fonction de mongodb qui ajoute une valeur dans un array ssi la valeur n'est pas déjà dedans
    });

    const defaultChannel = new this.channelModel({
      name: 'général',
      serverId: newServer._id,
    });

    await defaultChannel.save();

    // Ajouter le channel au serveur
    await this.serverModel.findByIdAndUpdate(newServer._id, {
      $addToSet: { channelIds: defaultChannel._id },
    });

    return {
      message: 'Serveur créé avec succès',
      server: {
        id: newServer._id,
        name: newServer.name,
        description: newServer.description,
        inviteCode: newServer.inviteCode,
        ownerId: newServer.ownerId,
      },
    };
  }

  // Retour de la GET pour avoir la liste des serveur , controle avec les ban
  async findUserServers(userId: string) {
    const now = new Date();

    // On regarde si il est membre ou bani
    const servers = await this.serverModel.find({
      $or: [
        { 'members.userId': new Types.ObjectId(userId) },
        { 'bans.userId': new Types.ObjectId(userId) },
      ],
    });

    const validServers: ServerDocument[] = [];

    for (const server of servers) {
      const banIndex = server.bans.findIndex(
        (b) => b.userId.toString() === userId,
      );
      // parce que a chaque fois ça plantait avec jsx donc -1 c'est dire ok j'ai rien trouvé pour un index
      if (banIndex !== -1) {
        const ban = server.bans[banIndex];
        // controle de l'expiration et on met a jours si dépassé.
        if (ban.expiresAt && new Date(ban.expiresAt) < now) {
          server.bans.splice(banIndex, 1);
          const isMember = server.members.some(
            (m) => m.userId.toString() === userId,
          );

          if (!isMember) {
            server.members.push({
              userId: new Types.ObjectId(userId),
              role: UserRole.MEMBER,
              joinedAt: new Date(),
            });
          }

          await server.save();

          validServers.push(server);
        }
      } else {
        validServers.push(server);
      }
    }

    return validServers;
  }

  //GET /server/{id} - Get server details
  async findOne(serverId: string, userId: string) {
    console.log('Service FindOneServer (server.service)');

    if (!Types.ObjectId.isValid(serverId)) {
      throw new BadRequestException('ID de serveur invalide');
    }

    const server = await this.serverModel.findById(serverId);

    if (!server) {
      throw new NotFoundException('Serveur non trouvé');
    }

    // Vérifier que l'utilisateur est membre -------> DEMANDER SI C'EST UTILE
    // je ne sais pas quoi te dire !
    if (!this.isMember(server, userId)) {
      throw new ForbiddenException("Vous n'êtes pas membre de ce serveur");
    }

    return server;
  }

  // PUT /servers/{id} - Update server
  async update(
    serverId: string,
    updateServerDto: UpdateServerDto,
    userId: string,
  ) {
    console.log('Service UpdateServer (server.service)');

    if (!Types.ObjectId.isValid(serverId)) {
      throw new BadRequestException('ID de serveur invalide');
    }

    const server = await this.serverModel.findById(serverId);

    if (!server) {
      throw new NotFoundException('Serveur non trouvé');
    }

    // Seuls owner et admin peuvent mettre à jour
    if (!this.hasAdminPermission(server, userId)) {
      throw new ForbiddenException(
        'Seuls les propriétaires et administrateurs peuvent modifier ce serveur',
      );
    }

    if (updateServerDto.name) server.name = updateServerDto.name;
    if (updateServerDto.description !== undefined)
      server.description = updateServerDto.description;

    await server.save();

    return {
      message: 'Serveur mis à jour avec succès',
      server,
    };
  }

  // DELETE /servers/{id} - Delete server
  async remove(serverId: string, userId: string) {
    console.log('Service DeleteServer (server.service)');

    if (!Types.ObjectId.isValid(serverId)) {
      throw new BadRequestException('ID de serveur invalide');
    }

    const server = await this.serverModel.findById(serverId);

    if (!server) {
      throw new NotFoundException('Serveur non trouvé');
    }

    if (!this.hasAdminPermission(server, userId)) {
      throw new ForbiddenException(
        'Seul le.a propriétaire et les admins peuvent supprimer ce serveur',
      );
    }

    //!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!! à comprendre le map. pq pas directement l'array ?
    const memberIds = server.members.map((m) => m.userId);
    await this.userModel.updateMany(
      { _id: { $in: memberIds } },
      { $pull: { serverIds: new Types.ObjectId(serverId) } },
    );

    console.log(`✅ Serveur retiré de ${memberIds.length} utilisateurs`);

    await this.serverModel.findByIdAndDelete(serverId);

    return 'Serveur supprimé avec succès';
  }
  // POST /servers/{id}/join - Join a server
  async join(inviteCode: string, userId: string) {
    console.log('Service JoinServer (server.service)');

    const server = await this.serverModel.findOne({ inviteCode });

    if (!server) {
      throw new NotFoundException("Code d'invitation invalide");
    }

    if (this.isMember(server, userId)) {
      throw new ConflictException('Vous êtes déjà membre de ce serveur');
    }

    server.members.push({
      userId: new Types.ObjectId(userId),
      role: UserRole.MEMBER,
      joinedAt: new Date(),
    });

    server.inviteCode = this.generateInviteCode();

    await server.save();

    await this.userModel.findByIdAndUpdate(userId, {
      $addToSet: { serverIds: server._id },
    });

    console.log(`L'utilisateur est ajouté au serveur (server.service - l239)`);

    return 'Succes';
  }

  // DELETE /servers/{id}/leave - Leave a server
  async leave(serverId: string, userId: string) {
    console.log('Service LeaveServer (server.service)');

    if (!Types.ObjectId.isValid(serverId)) {
      throw new BadRequestException('ID de serveur invalide');
    }

    const server = await this.serverModel.findById(serverId);

    if (!server) {
      throw new NotFoundException('Serveur non trouvé');
    }

    if (!this.isMember(server, userId)) {
      throw new BadRequestException("Vous n'êtes pas membre de ce serveur");
    }

    if (server.ownerId.toString() === userId) {
      throw new ForbiddenException(
        'Transférez la propriété du serveur avant de le quitter',
      );
    }

    server.members = server.members.filter(
      (member) => member.userId.toString() !== userId,
    );
    await server.save();

    await this.userModel.findByIdAndUpdate(userId, {
      $pull: { serverIds: new Types.ObjectId(serverId) },
    });

    console.log(`User ${userId} retiré du serveur ${serverId}`);

    return {
      message: 'Vous avez quitté le serveur avec succès',
    };
  }

  // GET /servers/{id}/members - List server members
  async getMembers(serverId: string, userId: string) {
    console.log('Service GetServerMembers (server.service)');

    if (!Types.ObjectId.isValid(serverId)) {
      throw new BadRequestException('ID de serveur invalide');
    }

    const server = await this.serverModel.findById(serverId);

    if (!server) {
      throw new NotFoundException('Serveur non trouvé');
    }
    console.log(server);

    if (!this.isMember(server, userId)) {
      throw new ForbiddenException("Vous n'êtes pas membre de ce serveur");
    }

    const populatedServer = await server.populate(
      'members.userId',
      'username name email status avatar', // infos qu'on veut recup du user
    );

    return populatedServer.members;
  }

  // PUT /servers/{id}/members/:userId - Update member role
  async updateMemberRole(
    serverId: string,
    memberId: string,
    updateMemberRoleDto: UpdateMemberRoleDto,
    userId: string,
  ) {
    console.log('Service UpdateMemberRole (server.service)');

    this.userIdValid(userId);
    this.serverIdValid(serverId);
    const server = await this.getServer(serverId);
    const userOwner = this.userIsOwner(server, userId);

    if (!userOwner) {
      throw new ForbiddenException(
        'Seul le propriétaire peut effectuer cette action',
      );
    }

    const member = server.members.find((m) => m.userId.toString() === memberId);

    if (!member) {
      throw new NotFoundException('Membre non trouvé dans ce serveur');
    }

    if (userId === memberId) {
      throw new BadRequestException(
        'Vous ne pouvez pas modifier votre propre rôle',
      );
    }
    if (updateMemberRoleDto.role === 'owner') {
      // jsp pq mais meme aprés avoir passé la vérif il bug du coup j'ai du le remettre
      const user = server.members.find((m) => m.userId.toString() === userId);
      if (user) {
        user.role = UserRole.MEMBER;
      }

      member.role = UserRole.OWNER;
      server.ownerId = new Types.ObjectId(memberId);

      await server.save();
    }

    // CAS NORMAL : Changement de rôle (ADMIN ou MEMBER)
    member.role = updateMemberRoleDto.role as UserRole;
    await server.save();

    return {
      message: 'Rôle du membre mis à jour avec succès',
      member,
    };
  }
  // suppression d'un membre(kick seulement) par le owner et on broadcast avec le chatGateway
  async kickMember(serverId: string, kickedID: string, requestUserId: string) {
    const server = await this.serverModel.findById(serverId);
    if (!server) throw new NotFoundException('Serveur non trouvé');

    if (server.ownerId.toString() !== requestUserId) {
      throw new ForbiddenException(
        'Seul le owner peut faire cette demande de ban',
      );
    }
    const userkick = await this.userModel.findById(kickedID);
    if (!userkick) throw new NotFoundException('Utilisateur non trouvé');

    await this.serverModel.findByIdAndUpdate(serverId, {
      $pull: { members: { userId: new Types.ObjectId(kickedID) } },
    });

    await this.userModel.findByIdAndUpdate(kickedID, {
      $pull: { serverIds: new Types.ObjectId(serverId) },
    });

    // broadcast de l info à tous les personne sur le serveur
    // this.ChatGateway.server.to(serverId).emit('banMember', {
    //   username: userkick.username,
    //   userId: kickedID,
    //   typeban: 'Kick',
    // });

    // on broadcast l info avec le nouveau websocker :)
    this.socketNews.emitKick(
      this.ChatGateway.server,
      serverId,
      kickedID,
      BanType.KICK,
      userkick.username,
    );

    return {
      message: `L'utilisateur ${userkick.username} à été banni avec succès par le maitre de ces lieux `,
    };
  }
  // service pour la banissement permanent et temporaire blockage invitation sur le permanent broadcast info
  async banMember(
    serverId: string,
    bannedID: string,
    requestUserId: string,
    duration: number | null,
  ) {
    // voir si amélioration possible avec condiction !
    const expiresAt = duration
      ? new Date(Date.now() + duration * 60 * 1000)
      : null;

    const server = await this.serverModel.findById(serverId);
    if (!server) throw new NotFoundException('Serveur non trouvé');

    if (server.ownerId.toString() !== requestUserId) {
      throw new ForbiddenException(
        'Seul le owner peut faire cette demande de ban',
      );
    }
    const userBan = await this.userModel.findById(bannedID);
    if (!userBan) throw new NotFoundException('Utilisateur non trouvé');

    await this.serverModel.findByIdAndUpdate(serverId, {
      $pull: { members: { userId: new Types.ObjectId(bannedID) } },
      $push: {
        bans: {
          userId: new Types.ObjectId(bannedID),
          pseudo: userBan.username,
          expiresAt: expiresAt,
        },
      },
    });

    await this.userModel.findByIdAndUpdate(bannedID, {
      $pull: { serverIds: new Types.ObjectId(serverId) },
    });

    const typeDuBan = duration ? BanType.TEMP_BAN : BanType.PERMA_BAN;

    this.socketNews.emitBan(
      this.ChatGateway.server,
      serverId,
      bannedID,
      userBan.username,
      typeDuBan,
      duration ?? undefined,
    );
  }
}
