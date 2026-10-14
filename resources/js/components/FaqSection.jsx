import { useState } from 'react';
import FullScreenSection from './FullScreenSection.jsx';

function FaqSection({ questions }) {
    const questionsAreInvalid = !Array.isArray(questions);
    const hasQuestions = !questionsAreInvalid && questions.length > 0;
    const [openQuestionIndex, setOpenQuestionIndex] = useState(null);

    return (
        <FullScreenSection id="faq" aria-labelledby="faq-title" className="border-t border-ink/15 py-12 sm:py-16">
            <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-[0.75fr_1.25fr] lg:px-10">
                <div className="max-w-xl">
                    <p className="section-kicker text-[#315c70]">Sebelum order</p>
                    <h2 id="faq-title" className="section-title">FAQ Pertanyaan yang Sering Diajukan</h2>
                    <p className="section-description">Temukan informasi mengenai layanan, durasi pengerjaan, biaya antar-jemput, dan ketentuan laundry PJ Laundry.</p>
                </div>
                {questionsAreInvalid ? (
                    <p role="alert" className="border-t border-ink/30 pt-5 leading-relaxed text-ink/75">
                        Informasi FAQ tidak dapat ditampilkan saat ini.
                    </p>
                ) : hasQuestions ? (
                    <div className="border-t border-ink/30">
                        {questions.map((item, index) => {
                            const isOpen = openQuestionIndex === index;
                            const answerId = `faq-answer-${index}`;

                            return (
                                <div key={item.question} data-open={isOpen} className="faq-accordion-item group rounded-lg border-b border-ink/30 transition-colors duration-200 hover:bg-white/35 data-[open=true]:bg-white/35">
                                    <button
                                        type="button"
                                        aria-expanded={isOpen}
                                        aria-controls={answerId}
                                        onClick={() => {
                                            setOpenQuestionIndex((currentIndex) => currentIndex === index ? null : index);
                                        }}
                                        className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-5 rounded-lg bg-transparent px-2 py-5 text-left font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#275c78]"
                                    >
                                        <span>{item.question}</span>
                                        <span aria-hidden="true" className={`mr-1 size-2 shrink-0 border-b-2 border-r-2 border-ink transition-transform duration-300 ease-in-out motion-reduce:transition-none ${isOpen ? 'rotate-225' : 'rotate-45'}`} />
                                    </button>
                                    <div
                                        id={answerId}
                                        aria-hidden={!isOpen}
                                        className={`faq-accordion-panel grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                                    >
                                        <div className="min-h-0 overflow-hidden">
                                            <div className="max-w-2xl space-y-3 px-2 pb-5 pr-8 text-ink/75">
                                                <p className="leading-relaxed">{item.answer}</p>
                                                {item.details && item.list_type === 'ordered' && (
                                                    <ol className="list-decimal space-y-1 pl-5 leading-relaxed">
                                                        {item.details.map((detail) => <li key={detail}>{detail}</li>)}
                                                    </ol>
                                                )}
                                                {item.details && item.list_type !== 'ordered' && (
                                                    <ul className="list-disc space-y-1 pl-5 leading-relaxed">
                                                        {item.details.map((detail) => <li key={detail}>{detail}</li>)}
                                                    </ul>
                                                )}
                                                {item.schedule && (
                                                    <dl className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                                                        {item.schedule.map((entry) => (
                                                            <div key={entry.days} className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-ink/20 pt-2 sm:contents">
                                                                <dt className="font-semibold sm:border-t sm:border-ink/20 sm:py-2">{entry.days}</dt>
                                                                <dd className="m-0 sm:border-t sm:border-ink/20 sm:py-2">{entry.hours}</dd>
                                                            </div>
                                                        ))}
                                                    </dl>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p role="status" className="border-t border-ink/30 pt-5 leading-relaxed text-ink/75">
                        Informasi FAQ belum tersedia saat ini.
                    </p>
                )}
            </div>
        </FullScreenSection>
    );
}

export default FaqSection;
