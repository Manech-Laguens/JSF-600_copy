import { IsString, Length } from "class-validator"

export class CreateServerDto {

    @IsString()
    @Length(1, 30)
    nameChannel: string


    @IsString()
    @Length(1, 255)
    idServer: string

}

export class CreateServerDto2 {


    @IsString()
    @Length(1, 255)
    idServer: string


}






