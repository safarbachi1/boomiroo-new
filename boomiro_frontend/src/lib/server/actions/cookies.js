'use server';
import { cookies } from 'next/headers';

export async function SaveTokenUser(token, user) {
  const oneWeek = 7 * 24 * 60 * 60 * 1000;
  const cookieStore = await cookies();
  cookieStore.set('accessToken', token, { expires: Date.now() + oneWeek });
  cookieStore.set('user', user, { expires: Date.now() + oneWeek });
}
export async function getToken() {
  const cookieStore = await cookies();
  const token = cookieStore.get('accessToken');
  return token?.value || undefined;
}

export async function getUser() {
  const cookieStore = await cookies();
  if (cookieStore.has('user')) return cookieStore.get('user');
  else return '';
}

export async function DeleteTokenUserCookie() {
  const cookieStore = await cookies(); // Await this
  cookieStore.delete('accessToken');
  cookieStore.delete('user');
}
export async function getLastVisitedPage() {
  const cookieStore = await cookies();
  if (cookieStore.has('lastVisited')) return cookieStore.get('lastVisited').value;
  else return '';
}
export async function getActiveRole() {
  const cookieStore = await cookies();
  if (cookieStore.has('activeRole')) return cookieStore.get('activeRole').value;
  else return 'boombaan';
}
export async function SaveActiveRole(role) {
  const oneWeek = 7 * 24 * 60 * 60 * 1000;
  const cookieStore = await cookies();
  cookieStore.set('activeRole', role, { expires: Date.now() + oneWeek });
}