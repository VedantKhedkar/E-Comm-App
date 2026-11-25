import { prisma } from '../../db/prisma.js';

export async function listPublicPages() {
  return await prisma.contentPage.findMany({
    where: { status: 'PUBLISHED' },
    select: {
      id: true,
      title: true,
      slug: true,
      metaTitle: true,
      metaDescription: true,
      updatedAt: true,
    },
    orderBy: { title: 'asc' },
  });
}

export async function getPageBySlug(slug) {
  return await prisma.contentPage.findFirst({
    where: { slug: String(slug).toLowerCase(), status: 'PUBLISHED' },
  });
}

export async function listAdminPages() {
  return await prisma.contentPage.findMany({
    orderBy: { updatedAt: 'desc' },
  });
}

export async function createPage(data) {
  const slug = String(data.slug || data.title)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return await prisma.contentPage.create({
    data: {
      title: data.title,
      slug,
      content: data.content || '',
      metaTitle: data.metaTitle || null,
      metaDescription: data.metaDesc || data.metaDescription || null,
      status: data.isPublished === false || data.status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
    },
  });
}

export async function updatePage(id, data) {
  const updateData = {
    title: data.title,
    content: data.content,
    metaTitle: data.metaTitle,
    metaDescription: data.metaDesc || data.metaDescription,
    status: data.isPublished !== undefined ? (data.isPublished ? 'PUBLISHED' : 'DRAFT') : data.status,
  };
  if (data.slug) {
    updateData.slug = String(data.slug)
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-');
  }

  return await prisma.contentPage.update({
    where: { id },
    data: updateData,
  });
}

export async function deletePage(id) {
  return await prisma.contentPage.delete({ where: { id } });
}

