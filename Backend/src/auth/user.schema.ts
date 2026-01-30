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

  @Prop({ required: true, minlength: 6 })
  password: string;

  @Prop({ required: true, minlength: 6 })
  birthdate: string;

  @Prop({
    enum: ['online', 'offline'],
    default: 'offline',
  })
  status: string;

  @Prop({ default: Date.now })
  timestamp_creation: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// tri par username
UserSchema.index({ username: 1 }); //<--------- jsp si ça fonctionne ou si ça fait rien
