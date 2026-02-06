import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MessageDocument = Message & Document;

@Schema({ timestamps: true })
export class Message {
  @Prop({ required: true })
  content: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  authorId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Channel', required: true })
  channelId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Server', required: true })
  serverId: Types.ObjectId;

  //@Prop({ default: false })
  //isDeleted: boolean; // Pour soft delete
  //
  //@Prop({ type: Date })
  //deletedAt: Date;
  //
  //@Prop({ type: Types.ObjectId, ref: 'User' })
  //deletedBy: Types.ObjectId;
  //
  //@Prop({ default: Date.now })
  //createdAt: Date;
}

export const MessageSchema = SchemaFactory.createForClass(Message);
