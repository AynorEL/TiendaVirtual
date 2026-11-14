import type { MetadataRoute } from 'next';

// En la demo pública se bloquea a los buscadores; en otro entorno se permite todo.
export default function robots(): MetadataRoute.Robots {
  const esDemo = process.env.NEXT_PUBLIC_DEMO === '1';
  return { rules: { userAgent: '*', [esDemo ? 'disallow' : 'allow']: '/' } };
}
