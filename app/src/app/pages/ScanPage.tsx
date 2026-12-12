import { BackendStatus } from '../../features/health/components/BackendStatus'
import { ScanForm } from '../../features/scan/components/ScanForm'
import { ScanResult } from '../../features/scan/components/ScanResult'
import { useScan } from '../../features/scan/hooks/useScan'
import { Header } from '../../shared/components/Header'

// Page de scan : la photo a gauche, le resultat a droite (l'un sous l'autre sur mobile).
export function ScanPage() {
  const scan = useScan()

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <Header>
        <BackendStatus />
      </Header>
      <main className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="text-3xl font-semibold tracking-tight">Scanner une carte</h1>
        <p className="mt-2 text-zinc-500">
          Une photo nette, de face : le nom en haut et le numéro en bas doivent être lisibles.
        </p>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <ScanForm
            preview={scan.preview}
            isSending={scan.isSending}
            onImageChange={scan.selectImage}
            onSubmit={scan.submit}
          />
          <ScanResult result={scan.result} isSending={scan.isSending} error={scan.error} />
        </div>
      </main>
    </div>
  )
}
