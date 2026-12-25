import { redirect } from 'next/navigation'

// Old address from the subscription days. Payment details open from the dashboard.
export default function BillingPage() {
  redirect('/dashboard')
}
