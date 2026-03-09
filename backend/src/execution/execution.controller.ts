import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ExecutionService } from './execution.service';
import { EditorGateway } from '../socket/editor.gateway';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ExecuteCodeDto } from './dto/execute-code.dto';

@Controller('execution')
@UseGuards(JwtAuthGuard)
export class ExecutionController {
  constructor(
    private executionService: ExecutionService,
    private editorGateway: EditorGateway,
  ) { }

  @Post('run')
  @HttpCode(HttpStatus.OK)
  async runCode(@Body() dto: ExecuteCodeDto) {
    // Notify room that execution has started
    this.editorGateway.server.to(dto.roomId).emit('code_execution_started');

    const result = await this.executionService.executeCode(dto.language, dto.code);

    // Broadcast result to all users in the room
    this.editorGateway.server.to(dto.roomId).emit('execution_result', result);

    return result;
  }
}
