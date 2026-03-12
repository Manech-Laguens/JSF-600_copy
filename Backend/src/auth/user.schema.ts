import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserDocument = User & Document;

@Schema()
export class User {
  @Prop({ required: true, unique: true, trim: true, minlength: 3 })
  username: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true })
  email: string;

  @Prop({ required: true, minlength: 6 })
  password: string;

  @Prop({ required: true, minlength: 6 })
  birthDate: string;

  @Prop({
    enum: ['online', 'offline'],
    default: 'offline',
  })
  status: string;

  @Prop({ type: [Types.ObjectId], ref: 'Server', default: [] })
  serverIds: Types.ObjectId[];

  @Prop({ default: Date.now })
  timestamp_creation: Date;

  @Prop({ default: null })
  avatar: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
