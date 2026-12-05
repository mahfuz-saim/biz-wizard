import { CustomerDetailPage } from "@/components/DetailPages";
import { customers } from "@/data/customers";

export const dynamicParams = false;

// Pre-build a page for every demo customer. Customers added during a session open in a sheet instead.
export function generateStaticParams() {
  return customers.map((c) => ({ id: c.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerDetailPage id={id} />;
}
