import { Controller, Get, Patch, Body, UseGuards, Param, ForbiddenException } from '@nestjs/common';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from './entities/user.entity';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  getProfile(@CurrentUser() user: User) {
    return user;
  }

  @Patch('me')
  updateUser(@CurrentUser() user: User, @Body() dto: UpdateUserDto) {
    return this.userService.updateUser(user.id, dto);
  }

  @Get('/all')
  getAllUsers(@CurrentUser() user: User) {
    if (user.role !== 'admin') {
      throw new ForbiddenException('Admin access required.');
    }
    return this.userService.findAll();
  }

  @Get(':id')
  getUserById(@CurrentUser() user: User, @Param('id') id: string) {
    if (user.role !== 'admin') {
      throw new ForbiddenException('Admin access required.');
    }
    return this.userService.findById(id);
  }
}
