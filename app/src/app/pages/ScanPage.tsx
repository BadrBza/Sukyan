import { AddToPortfolio } from '../../features/portfolio/components/AddToPortfolio'
import { ScanForm } from '../../features/scan/components/ScanForm'
import { ScanResult } from '../../features/scan/components/ScanResult'
import { useScan } from '../../features/scan/hooks/useScan'
import { PageHeader } from '../../shared/ui/PageHeader'

// Page de scan (comptes connectes, voir RequireAuth) : d'abord le formulaire seul, centre. Quand
// un resultat arrive, il s'affiche a cote (bureau) ou dessous (mobile), avec l'ajout au
// portfolio si une carte a ete trouvee.
export function ScanPage() {
  const scan = useScan()
  const hasResult = scan.result !== null

  return (
    <div
      className={`mx-auto w-full px-4 py-6 transition-[max-width] sm:px-6 sm:py-10 ${
        hasResult ? 'max-w-6xl' : 'max-w-xl'
      }`}
    >
      <PageHeader
        title="Scanner une carte"
        subtitle="Une photo nette et bien cadrée, à l'abri de l'ombre."
      />
      <div
        className={`mt-5 grid items-start gap-4 sm:mt-8 sm:gap-6 ${hasResult ? 'lg:grid-cols-2' : ''}`}
      >
        <ScanForm
          preview={scan.preview}
          previewAlt={scan.previewAlt}
          onPreviewError={scan.handlePreviewError}
          isSending={scan.isSending}
          error={scan.error}
          onImageChange={scan.selectImage}
          onSubmit={scan.submit}
        />
        {scan.result && (
          <ScanResult result={scan.result}>
            {scan.result.card && <AddToPortfolio card={scan.result.card} />}
          </ScanResult>
        )}
      </div>
    </div>
  )
}
