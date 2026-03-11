import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ServerDocument = Server & Document;

export enum UserRole {
  OWNER = 'owner',
  ADMIN = 'admin',
  MEMBER = 'member',
}

// pour faire des embedded documents - on ne crée pas une nouvelle table par serveur, on met juste une table des utilisateurs dans la ligne de serveur
@Schema({ _id: false })
export class ServerMember {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: String, enum: UserRole, default: UserRole.MEMBER })
  role: UserRole;

  @Prop({ type: Date, default: Date.now })
  joinedAt: Date;
}

export const ServerMemberSchema = SchemaFactory.createForClass(ServerMember);

// nouvelle sous cathégorie pour les ban

@Schema({ _id: false })
export class ServerBan {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: String })
  pseudo: string;

  @Prop({ type: Date, default: null })
  expiresAt: Date | null;

  @Prop({ type: Date, default: Date.now })
  bannedAt: Date;
}

export const ServerBanSchema = SchemaFactory.createForClass(ServerBan);

@Schema({ timestamps: true })
export class Server {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true, default: '' })
  description: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  ownerId: Types.ObjectId;

  @Prop({ type: [ServerMemberSchema], default: [] })
  members: ServerMember[];

  @Prop({ type: [ServerBanSchema], default: [] })
  bans: ServerBan[];

  @Prop({ type: [Types.ObjectId], ref: 'Channel', default: [] })
  channelIds: Types.ObjectId[];

  @Prop({ unique: true, required: true })
  inviteCode: string;

  @Prop({ default: Date.now })
  createdAt: Date;
}

export const ServerSchema = SchemaFactory.createForClass(Server);
