import type { Metadata } from 'next'
import { VideoUploadForm } from '@/components/upload/VideoUploadForm'

export const metadata: Metadata = {
	title: 'Zgłoś incydent — Strażnik Estetyki Miasta',
	description:
		'Prześlij nagranie wideo lub użyj kamerki wbudowanej. System automatycznie przeanalizuje materiał i powiadomi administratora.',
}

export default function ZgloszeniePage() {
	return (
		<div className="min-h-screen bg-city-bg flex flex-col">
			<main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
				<div className="text-center mb-10 max-w-lg">
					<div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-city-accent/10 border border-city-accent/20 mb-6">
						<span className="w-1.5 h-1.5 rounded-full bg-city-accent animate-pulse" />
						<span className="text-city-accent text-xs font-medium tracking-wider uppercase">System aktywny</span>
					</div>

					<h1 className="text-3xl md:text-4xl font-bold text-white">Zgłoszenie incydentu</h1>
					<p className="mt-3 text-sm md:text-base text-white/50">
						Możesz przesłać gotowe nagranie albo użyć kamerki wbudowanej, zatrzymać nagrywanie, wybrać lokalizację i
						wysłać materiał do analizy.
					</p>
				</div>

				<div className="w-full max-w-xl">
					<VideoUploadForm />
				</div>
			</main>
		</div>
	)
}
