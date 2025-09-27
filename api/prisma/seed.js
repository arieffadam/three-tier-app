const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
async function main() {
  const count = await prisma.book.count()
  if (count === 0) {
    await prisma.book.createMany({ data: [
      { title: 'The Phoenix Project' },
      { title: 'Site Reliability Engineering' }
    ] })
  }
}
main().finally(() => prisma.$disconnect())
