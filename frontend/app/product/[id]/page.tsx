// app/product/[id]/page.tsx
import LandingPage from '@/components/LandingPage';
import { notFound } from 'next/navigation';

async function getProduct(id: string) {
  try {
    const res = await fetch(`http://localhost:5001/api/products/${id}`, {
      cache: 'no-store', // SSR option
    });
    
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error('Failed to fetch data');
    }
    
    return res.json();
  } catch (error) {
    console.error(error);
    return null;
  }
}

// Generate metadata for SEO dynamically
export async function generateMetadata({ params }: { params: { id: string } }) {
  // Read route params. Ensure it handles promises if Next.js 15
  const idValue = params.id;
  
  const product = await getProduct(idValue);
  
  if (!product) {
    return { title: 'Product Not Found' };
  }

  return {
    title: `${product.title} - Special Offer`,
    description: product.description.substring(0, 160),
    openGraph: {
      images: product.images && product.images.length > 0 ? [product.images[0]] : [],
    },
  };
}

export default async function ProductPage({ params }: { params: { id: string } }) {
  // Await params if Next.js 15+ convention
  const { id } = await params;
  
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  return <LandingPage product={product} />;
}
