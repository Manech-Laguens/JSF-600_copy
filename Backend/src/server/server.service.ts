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
} from './dto/update-server.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Server, ServerDocument, UserRole } from './server.schema';
import { User, UserDocument } from '../auth/user.schema'; // Ajustez le chemin selon votre structure
import { nanoid } from 'nanoid';

@Injectable()
export class ServerService {
  constructor(
    @InjectModel(Server.name) private serverModel: Model<ServerDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  // FONCTIONS INTERMÉDIAIRES QUI SERONT UTILISÉS DANS LES REQUETTES

  // Génère un code d'invitation unique
  private generateInviteCode(): string {
    return nanoid(6);
  }

  // Vérifie si un utilisateur est membre d'un serveur
  private isMember(server: ServerDocument, userId: string): boolean {
    // La méthode some() des instances Array retourne true si elle trouve un élément dans le tableau qui satisfait la fonction de test fournie.
    const user = server.members.some(
      (member) => member.userId.toString() === userId,
    );
    return user;
  }

  // Vérifie si l'utilisateur a la permission
  private getMemberRole(server: ServerDocument, userId: string) {
    if (server.ownerId.toString() === userId) {
      return UserRole.OWNER;
    }
    const member = server.members.find((m) => m.userId.toString() === userId);
    // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
    console.log(member, '<- member (server.service)');
    return member ? member.role : null;
    //return condition ? valeur_si_vrai : valeur_si_faux; (if else one liner)
  }

  private hasAdminPermission(server: ServerDocument, userId: string): boolean {
    const role = this.getMemberRole(server, userId);
    console.log(role, "-> role de l'utilisateur(server.service)");
    return role === UserRole.OWNER || role === UserRole.ADMIN;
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

  // GET /servers - List user's servers
  async findUserServers(userId: string) {
    console.log('Service FindUserServers (server.service)');
    const user = await this.userModel
      .findById(userId) // retourne le document qui a cet id

      // Replaces ObjectId fields with actual documents from the referenced collection using the ref option in the schema.
      // dans le db on stock uniquement les id des serveurs MAIS populate recupere les donnés du reste de l'objet (donc on a TOUT les infos du server après)
      .populate('serverIds')

      //https://mongoosejs.com/docs/tutorials/lean.html -> Convertit le résultat Mongoose en plain JavaScript object
      // non seulement c'est ce dont on a besoin, ça rend la compilation plus rapide aussi
      .lean();

    if (!user) {
      throw new UnauthorizedException('Utilisateur non authentifié');
    }

    return user.serverIds;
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

    // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
    server.members = server.members.filter(
      (member) => member.userId.toString() !== userId,
    );
    await server.save();

    await this.userModel.findByIdAndUpdate(userId, {
      $pull: { serverIds: new Types.ObjectId(serverId) },
    });

    console.log(`✅ User ${userId} retiré du serveur ${serverId}`);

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

    // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
    const server = await this.serverModel
      .findById(serverId)
      .populate('members.userId', 'username name email status');

    if (!server) {
      throw new NotFoundException('Serveur non trouvé');
    }

    if (!this.isMember(server, userId)) {
      throw new ForbiddenException("Vous n'êtes pas membre de ce serveur");
    }

    return server.members;
  }

  // PUT /servers/{id}/members/:userId - Update member role
  async updateMemberRole(
    serverId: string,
    memberId: string,
    updateMemberRoleDto: UpdateMemberRoleDto,
    userId: string,
  ) {
    console.log('Service UpdateMemberRole (server.service)');

    if (
      !Types.ObjectId.isValid(serverId) ||
      !Types.ObjectId.isValid(memberId)
    ) {
      throw new BadRequestException('ID invalide');
    }

    const server = await this.serverModel.findById(serverId);

    if (!server) {
      throw new NotFoundException('Serveur non trouvé');
    }

    // Seul le propriétaire peut changer les rôles
    if (server.ownerId.toString() !== userId) {
      throw new ForbiddenException(
        'Seul le propriétaire peut modifier les rôles',
      );
    }

    // On ne peut pas changer le rôle du propriétaire
    if (server.ownerId.toString() === memberId) {
      throw new BadRequestException(
        'Impossible de modifier le rôle du propriétaire',
      );
    }

    const member = server.members.find((m) => m.userId.toString() === memberId);

    if (!member) {
      throw new NotFoundException('Membre non trouvé dans ce serveur');
    }

    member.role = updateMemberRoleDto.role as UserRole;
    await server.save();

    console.log(`✅ Rôle de ${memberId} changé en ${member.role}`);

    return {
      message: 'Rôle du membre mis à jour avec succès',
      member,
    };
  }
}
