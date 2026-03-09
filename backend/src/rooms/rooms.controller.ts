import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { JoinRoomDto } from './dto/join-room.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('rooms')
@UseGuards(JwtAuthGuard)
export class RoomsController {
  constructor(private roomsService: RoomsService) { }

  @Post()
  create(
    @CurrentUser() user: { id: string },
    @Body() dto: CreateRoomDto,
  ) {
    return this.roomsService.create(user.id, dto);
  }

  @Post('join')
  join(@CurrentUser() user: { id: string }, @Body() dto: JoinRoomDto) {
    return this.roomsService.join(user.id, dto);
  }

  @Get()
  getUserRooms(@CurrentUser() user: { id: string }) {
    return this.roomsService.getUserRooms(user.id);
  }

  @Get(':id')
  getRoom(
    @CurrentUser() user: { id: string },
    @Param('id') roomId: string,
  ) {
    return this.roomsService.findById(user.id, roomId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteRoom(
    @CurrentUser() user: { id: string },
    @Param('id') roomId: string,
  ) {
    return this.roomsService.deleteRoom(user.id, roomId);
  }
}
