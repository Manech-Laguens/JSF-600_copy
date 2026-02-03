import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema()
export class User {
  @Prop({ required: true, unique: true, trim: true, minlength: 3 })
  username: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true })
  email: string;

  // Le mot de passe est géré par Better Auth dans une collection séparée

  @Prop({ required: true, minlength: 6 })
  birthDate: string;

  @Prop({
    enum: ['online', 'offline'],
    default: 'offline',
  })
  status: string;

  @Prop({ default: Date.now })
  timestamp_creation: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
