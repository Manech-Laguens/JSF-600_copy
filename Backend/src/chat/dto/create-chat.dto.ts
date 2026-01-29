import { IsString, Length } from "class-validator"

export class CreateChatDto {

    @IsString()
    @Length(1, 255)
    text: string
}