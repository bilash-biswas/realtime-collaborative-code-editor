import { Test, TestingModule } from '@nestjs/testing';
import { RoomsService } from '../src/rooms/rooms.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';

const mockPrismaService = {
  room: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    delete: jest.fn(),
  },
  roomMember: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
};

describe('RoomsService', () => {
  let service: RoomsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoomsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<RoomsService>(RoomsService);
  });

  afterEach(() => jest.clearAllMocks());

  describe('create', () => {
    it('should create a room with owner as member', async () => {
      const mockRoom = {
        id: 'room1',
        name: 'Test Room',
        ownerId: 'user1',
        inviteCode: 'abc123',
        owner: { id: 'user1', name: 'Test User' },
        document: { id: 'doc1', language: 'javascript' },
      };
      mockPrismaService.room.create.mockResolvedValue(mockRoom);

      const result = await service.create('user1', { name: 'Test Room' });

      expect(result.name).toBe('Test Room');
      expect(mockPrismaService.room.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ name: 'Test Room', ownerId: 'user1' }),
        }),
      );
    });
  });

  describe('join', () => {
    it('should throw NotFoundException for invalid invite code', async () => {
      mockPrismaService.room.findUnique.mockResolvedValue(null);

      await expect(
        service.join('user1', { inviteCode: 'invalid' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException if already a member', async () => {
      mockPrismaService.room.findUnique.mockResolvedValue({ id: 'room1' });
      mockPrismaService.roomMember.findUnique.mockResolvedValue({ id: 'member1' });

      await expect(
        service.join('user1', { inviteCode: 'valid-code' }),
      ).rejects.toThrow(ConflictException);
    });
  });
});
