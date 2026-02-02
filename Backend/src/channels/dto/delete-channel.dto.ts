import { IsString, Length } from "class-validator"

export class DeleteChannelDto{
    @IsString()
    @Length(1,255)
    idChannel : string

}

export class DeleteMessageDto {

    @IsString()
    @Length(1, 255)
    idChannel: string

    @IsString()
    @Length(1, 255)
    idMessage: string

}