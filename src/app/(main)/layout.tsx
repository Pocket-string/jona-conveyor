import { Sidebar } from '@/components/layout/sidebar'
import { ChatWidget } from '@/features/chatbot/components/ChatWidget'
import { TourProvider } from '@/components/onboarding'
import { getActiveWorkspaceId } from '@/lib/workspace-context'

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const activeWorkspaceId = await getActiveWorkspaceId()

  return (
    <TourProvider>
      <div className="min-h-screen bg-background">
        <Sidebar activeWorkspaceId={activeWorkspaceId} />
        <main className="ml-64">
          {children}
        </main>
        <ChatWidget />
      </div>
    </TourProvider>
  )
}
