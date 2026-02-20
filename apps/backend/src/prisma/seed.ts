import 'dotenv/config';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../@generated/prisma/client';

const url = process.env.DATABASE_URL || 'file:dev.db';
const adapter = new PrismaBetterSqlite3({ url });
const prisma = new PrismaClient({ adapter });

async function main() {
  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const inTwoWeeks = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  // Seed users (compatible with better-auth schema)
  const user1 = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      id: 'seed-user-alice',
      name: 'Alice',
      email: 'alice@example.com',
      emailVerified: true,
      image: null,
      phoneNumber: null,
      phoneNumberVerified: null,
      birthday: null,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      id: 'seed-user-bob',
      name: 'Bob',
      email: 'bob@example.com',
      emailVerified: true,
      image: null,
      phoneNumber: null,
      phoneNumberVerified: null,
      birthday: null,
    },
  });

  const user3 = await prisma.user.upsert({
    where: { email: 'carol@example.com' },
    update: {},
    create: {
      id: 'seed-user-carol',
      name: 'Carol',
      email: 'carol@example.com',
      emailVerified: true,
      image: null,
      phoneNumber: null,
      phoneNumberVerified: null,
      birthday: null,
    },
  });

  // Seed events
  const event1 = await prisma.event.upsert({
    where: { id: 'seed-event-1' },
    update: {},
    create: {
      id: 'seed-event-1',
      name: 'Tech Workshop: Intro to TypeScript',
      description: 'Learn TypeScript basics and build a small project.',
      startAt: nextWeek,
      endAt: new Date(nextWeek.getTime() + 3 * 60 * 60 * 1000),
      bannerMediaKey: null,
      locationUrl: 'https://meet.example.com/ts-workshop',
      locationType: 'ONLINE',
      requireApproval: false,
      capacity: 50,
      visibility: 'PUBLIC',
      category: 'TECH',
      type: 'WORKSHOP',
    },
  });

  const event2 = await prisma.event.upsert({
    where: { id: 'seed-event-2' },
    update: {},
    create: {
      id: 'seed-event-2',
      name: 'Science Fair 2025',
      description: 'Annual science fair for students and researchers.',
      startAt: inTwoWeeks,
      endAt: new Date(inTwoWeeks.getTime() + 8 * 60 * 60 * 1000),
      bannerMediaKey: null,
      locationUrl: 'https://maps.example.com/main-hall',
      locationType: 'OFFLINE',
      requireApproval: true,
      capacity: 100,
      visibility: 'PUBLIC',
      category: 'SCIENCE',
      type: 'SEMINAR',
    },
  });

  const event3 = await prisma.event.upsert({
    where: { id: 'seed-event-3' },
    update: {},
    create: {
      id: 'seed-event-3',
      name: 'Hackathon Finals',
      description: 'Final round of the annual hackathon.',
      startAt: new Date(inTwoWeeks.getTime() + 2 * 24 * 60 * 60 * 1000),
      endAt: new Date(inTwoWeeks.getTime() + (2 * 24 + 24) * 60 * 60 * 1000),
      bannerMediaKey: null,
      locationUrl: 'https://venue.example.com',
      locationType: 'OFFLINE',
      requireApproval: false,
      capacity: 30,
      visibility: 'PUBLIC',
      category: 'TECH',
      type: 'COMPETITION',
    },
  });

  // Event organizers (first = owner)
  await prisma.eventOrganizer.upsert({
    where: {
      eventId_userId: { eventId: event1.id, userId: user1.id },
    },
    update: {},
    create: {
      eventId: event1.id,
      userId: user1.id,
    },
  });

  await prisma.eventOrganizer.upsert({
    where: {
      eventId_userId: { eventId: event1.id, userId: user2.id },
    },
    update: {},
    create: {
      eventId: event1.id,
      userId: user2.id,
    },
  });

  await prisma.eventOrganizer.upsert({
    where: {
      eventId_userId: { eventId: event2.id, userId: user2.id },
    },
    update: {},
    create: {
      eventId: event2.id,
      userId: user2.id,
    },
  });

  await prisma.eventOrganizer.upsert({
    where: {
      eventId_userId: { eventId: event3.id, userId: user1.id },
    },
    update: {},
    create: {
      eventId: event3.id,
      userId: user1.id,
    },
  });

  // Event registrations
  await prisma.eventRegistration.upsert({
    where: {
      eventId_userId: { eventId: event1.id, userId: user3.id },
    },
    update: {},
    create: {
      eventId: event1.id,
      userId: user3.id,
      status: 'APPROVED',
      checkedInAt: null,
    },
  });

  await prisma.eventRegistration.upsert({
    where: {
      eventId_userId: { eventId: event2.id, userId: user3.id },
    },
    update: {},
    create: {
      eventId: event2.id,
      userId: user3.id,
      status: 'PENDING',
      checkedInAt: null,
    },
  });

  console.log(
    'Seed completed: 3 users, 3 events, organizers and registrations.',
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
