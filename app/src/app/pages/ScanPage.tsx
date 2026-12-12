import { CardBackground } from '../../features/showcase/components/CardBackground'
import { ScanForm } from '../../features/scan/components/ScanForm'
import { ScanResult } from '../../features/scan/components/ScanResult'
import { useScan } from '../../features/scan/hooks/useScan'

// Page de scan : d'abord le formulaire seul, centre. Quand un resultat arrive, il s'affiche
// a cote (bureau) ou dessous (mobile).
export function ScanPage() {
  const scan = useScan()
  const hasResult = scan.result !== null

  return (
    <div
      className={`mx-auto w-full px-4 py-6 transition-[max-width] sm:px-6 sm:py-10 ${
        hasResult ? 'max-w-6xl' : 'max-w-xl'
      }`}
    >
      <CardBackground variant="subtle" />
      <header className="text-center">
        <h1 className="font-(family-name:--font-display) text-2xl font-extrabold tracking-tight sm:text-3xl">
          Scanner une carte
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600 sm:text-base">
          Une photo nette, de face : le nom en haut et le numéro en bas doivent être lisibles.
        </p>
      </header>
      <div className={`mt-6 grid items-start gap-6 sm:mt-8 ${hasResult ? 'lg:grid-cols-2' : ''}`}>
        <ScanForm
          preview={scan.preview}
          isSending={scan.isSending}
          error={scan.error}
          onImageChange={scan.selectImage}
          onSubmit={scan.submit}
        />
        {scan.result && <ScanResult result={scan.result} />}
      </div>
    </div>
  )
}
