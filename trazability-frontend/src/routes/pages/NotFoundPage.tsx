import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center space-y-4">
      <h1 className="text-6xl font-bold text-gray-600">404</h1>
      <p className="text-gray-400">Pagina no encontrada</p>
      <Link
        to="/"
        className="text-indigo-400 hover:text-indigo-300 text-sm"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
