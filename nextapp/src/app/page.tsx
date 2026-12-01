import { redirect } from 'next/navigation';

/**
 * Strona główna — przekierowuje do /login.
 * Middleware obsługuje chronione trasy, ale ten redirect
 * zapewnia poprawne zachowanie gdy middleware nie złapie requesta.
 */
export default function HomePage() {
  redirect('/login');
}
