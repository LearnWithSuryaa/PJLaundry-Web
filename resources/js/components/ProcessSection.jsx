import { ClipboardCheck, ListFilter, MessageCircle, Shirt, WashingMachine } from 'lucide-react';
import FullScreenSection from './FullScreenSection.jsx';

const stepIcons = [ClipboardCheck, ListFilter, WashingMachine, Shirt, MessageCircle];

function ProcessSection({ steps }) {
    return (
        <FullScreenSection id="alur" className="py-12 sm:py-16" aria-labelledby="process-title">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="mb-8 max-w-3xl sm:mb-10">
                <p className="section-kicker text-[#315c70]">Dari serah terima sampai pengambilan</p>
                <h2 id="process-title" className="section-title">Alur layanan</h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink/75 sm:text-lg">Kami memastikan setiap pakaian ditangani melalui proses yang terstruktur, mulai dari serah terima hingga cucian siap diambil atau dikirim.</p>
            </div>
            <ol className="process-timeline">
                {steps.map((step, index) => {
                    const StepIcon = stepIcons[index];

                    return (
                    <li key={step.title} className="process-step">
                        <span className="process-step__marker" aria-hidden="true">
                            <StepIcon size={22} strokeWidth={1.8} />
                        </span>
                        <article className="process-step__card">
                            <p className="process-step__number">{String(index + 1).padStart(2, '0')}</p>
                            <h3>{step.title}</h3>
                            <p className="process-step__description">{step.description}</p>
                        </article>
                    </li>
                    );
                })}
            </ol>
        </div>
        </FullScreenSection>
    );
}

export default ProcessSection;
