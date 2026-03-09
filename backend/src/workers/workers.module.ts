import { Module } from '@nestjs/common';
import { VersionWorkerService } from './version-worker.service';
import { DocumentsModule } from '../documents/documents.module';

@Module({
  imports: [DocumentsModule],
  providers: [VersionWorkerService],
})
export class WorkersModule { }
