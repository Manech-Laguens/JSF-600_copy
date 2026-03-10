import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ChannelDocument = Channel & Document;

export enum ChannelType {
  SERVER = 'server',
  DM = 'dm',
}

@Schema({ timestamps: true })
export class Channel {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ type: String, enum: ChannelType, required: true })
  type: ChannelType;

  // requiered : true/false
  // ici on écrit une fonction qui retourne true quand le type est server
  @Prop({
    type: Types.ObjectId,
    ref: 'Server',
    required: function (this: Channel) {
      return this.type === ChannelType.SERVER;
    },
  })
  serverId?: Types.ObjectId;

  // comme en haut mais pour dm
  @Prop({
    type: [Types.ObjectId],
    ref: 'User',
    required: function (this: Channel) {
      return this.type === ChannelType.DM;
    },
  })
  memberIds?: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], ref: 'Message', default: [] })
  messageIds: Types.ObjectId[];

  @Prop({ default: Date.now })
  createdAt: Date;
}

export const ChannelSchema = SchemaFactory.createForClass(Channel);
