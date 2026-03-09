import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { EditorGateway } from './editor.gateway';
import { ChatModule } from '../chat/chat.module';
import { DocumentsModule } from '../documents/documents.module';

@Module({
  imports: [ChatModule, DocumentsModule, JwtModule.register({})],
  providers: [EditorGateway],
  exports: [EditorGateway],
})
export class SocketModule { }
