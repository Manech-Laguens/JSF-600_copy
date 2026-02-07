import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ChannelDocument = Channel & Document;

@Schema({ timestamps: true })
export class Channel {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ type: Types.ObjectId, ref: 'Server', required: true })
  serverId: Types.ObjectId;

  @Prop({ type: [Types.ObjectId], ref: 'Message', default: [] })
  messageIds: Types.ObjectId[];

  @Prop({ default: Date.now })
  createdAt: Date;
}

export const ChannelSchema = SchemaFactory.createForClass(Channel);
