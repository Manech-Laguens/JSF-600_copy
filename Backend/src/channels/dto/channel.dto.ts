import { IsString, Length } from 'class-validator';

export class ChannelDto {
  @IsString()
  @Length(1, 255)
  nameChannel: string;
}

export class SendMessageDto {
  @IsString()
  @Length(1, 255)
  idChannel: string;

  @IsString()
  @Length(1, 255)
  textMessage: string;
}

export class DeleteMessageDto {
  @IsString()
  @Length(1, 255)
  idChannel: string;

  @IsString()
  @Length(1, 255)
  idMessage: string;
}
