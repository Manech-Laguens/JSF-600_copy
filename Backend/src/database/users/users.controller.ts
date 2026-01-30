import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './user.schema';
import { CreateUserDto } from './dto/create_user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly myUsersService: UsersService) {}
  //private : Accessible seulement dans cette classe
  //readonly : Ne peut pas être modifié après initialisation
  //myUsersService: UsersService = nom de la variable : type --> on initialise ici

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    //
    return this.myUsersService.create(createUserDto);
  }

  @Get()
  findAll() {
    return this.myUsersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.myUsersService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: User) {
    return this.myUsersService.update(id, updateUserDto);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.myUsersService.updateStatus(id, status);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.myUsersService.remove(id);
  }
}
