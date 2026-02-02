import { IsString, Length } from "class-validator"

export class CreateChannelDto {

    @IsString()
    @Length(1, 255)
    idUrl: string

    @IsString()
    @Length(1, 255)
    nameChannel: string

}

export class UpdateChannelDto{

    @IsString()
    @Length(1,255)
    idChannel : string

    @IsString()
    @Length(1,255)
    nameChannel : string


    @IsString()
    @Length(1,255)
    idServer : string


}


export class SendMessageDto {

    @IsString()
    @Length(1, 255)
    idChannel: string

    @IsString()
    @Length(1, 255)
    textMessage: string

}