interface ErrorFallbackProps {
  message?: string;
}

export default function ErrorFallback({ message = 'Ocurrio un error al cargar los datos.' }: ErrorFallbackProps) {
  return (
    <div className="flex items-center justify-center py-12">
      <p className="text-red-400 text-sm">{message}</p>
    </div>
  );
}
