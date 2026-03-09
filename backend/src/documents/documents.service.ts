import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateLanguageDto } from './dto/update-language.dto';

@Injectable()
export class DocumentsService {
  constructor(private prisma: PrismaService) { }

  async getDocument(userId: string, roomId: string) {
    await this.assertMember(userId, roomId);

    const doc = await this.prisma.document.findUnique({
      where: { roomId },
      include: {
        versions: {
          orderBy: { savedAt: 'desc' },
          take: 10,
          select: { id: true, savedAt: true },
        },
      },
    });

    if (!doc) throw new NotFoundException('Document not found');
    return doc;
  }

  async updateLanguage(userId: string, roomId: string, dto: UpdateLanguageDto) {
    await this.assertMember(userId, roomId);

    return this.prisma.document.update({
      where: { roomId },
      data: { language: dto.language },
    });
  }

  async getVersions(userId: string, roomId: string) {
    await this.assertMember(userId, roomId);

    const doc = await this.prisma.document.findUnique({ where: { roomId } });
    if (!doc) throw new NotFoundException('Document not found');

    return this.prisma.version.findMany({
      where: { documentId: doc.id },
      orderBy: { savedAt: 'desc' },
      take: 50,
    });
  }

  async restoreVersion(userId: string, roomId: string, versionId: string) {
    await this.assertMember(userId, roomId);

    const doc = await this.prisma.document.findUnique({ where: { roomId } });
    if (!doc) throw new NotFoundException('Document not found');

    const version = await this.prisma.version.findFirst({
      where: { id: versionId, documentId: doc.id },
    });
    if (!version) throw new NotFoundException('Version not found');

    return this.prisma.document.update({
      where: { roomId },
      data: { content: version.content },
    });
  }

  async saveVersion(roomId: string, content: string) {
    const doc = await this.prisma.document.findUnique({ where: { roomId } });
    if (!doc) return;

    await this.prisma.document.update({
      where: { roomId },
      data: { content },
    });

    await this.prisma.version.create({
      data: { documentId: doc.id, content },
    });
  }

  private async assertMember(userId: string, roomId: string) {
    const member = await this.prisma.roomMember.findUnique({
      where: { roomId_userId: { roomId, userId } },
    });
    if (!member) throw new ForbiddenException('Not a member of this room');
  }
}
