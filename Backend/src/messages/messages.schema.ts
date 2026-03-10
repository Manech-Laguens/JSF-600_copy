import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from 'src/auth/user.schema';
import { Channel } from 'src/channels/channels.schema';
import { Server } from 'src/server/server.schema';

export type MessageDocument = Message & Document;

@Schema({ timestamps: true })
export class Message {
  @Prop({ required: true })
  content: string;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  authorId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Channel.name, required: true })
  channelId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Server.name, required: true })
  serverId: Types.ObjectId;

  @Prop({ default: Date.now })
  createdAt: Date;
}

export const MessageSchema = SchemaFactory.createForClass(Message);
