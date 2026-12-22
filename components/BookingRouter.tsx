
import React, { useState, useMemo, useEffect } from 'react';
import { BookingState, Modality, ConsultationType, Area, Language } from '../types';
import { getCalendlyUrl, CALENDLY } from '../services/calendlyConfig';

interface BookingRouterProps {
  initialState?: Partial<BookingState>;
  initialLang?: Language;
  onClose?: () => void;
}

const DICT = {
  es: {
    title: 'Asistente de Reserva',
    reset: 'Reiniciar',
    step1: {
      q: '¿Cómo prefieres realizar tu consulta?',
      virtual: 'Solo Modalidad Virtual',
      virtualDesc: 'Sesión por videollamada desde cualquier parte del mundo.',
      presencial: 'Solo Modalidad Presencial',
      presencialDesc: 'Consultorio físico en Rosario, Argentina.'
    },
    step2: {
      q: 'Selecciona el idioma de la consulta',
      es: 'Español',
      esDesc: 'Atención completa en español.',
      en: 'English',
      enDesc: 'Consultations available in English (Limited to Metabolic Medicine).'
    },
    q: '¿En qué área necesitas enfocarte?',
    metabolica: 'Medicina Nutricional y Metabólica',
    metabolicaDesc: 'Salud hormonal, nutrición y optimización metabólica.',
    estres: 'Evaluación y Entrenamiento Anti-Estrés',
    estresDesc: 'Regulación del sistema nervioso y coherencia cardíaca.',
    integrado: 'Evaluación Nutricional y Metabólica',
    integradoDesc: 'Evaluación de parámetros metabólicos y composición corporal.',
    reconfiguracion: 'Evaluación y Entrenamiento en Reconfiguración del Estado Interno',
    reconfiguracionDesc: 'Detección de patrones y reconfiguración del estado interno.',
    coherencia: 'Evaluación y Entrenamiento en Coherencia Cardíaca (VFC)',
    coherenciaDesc: 'Regulación del sistema nervioso y coherencia cardíaca (Virtual).',
    eneagrama: 'Consulta Eneagramática para Autoconocimiento y Transformación Personal',
    eneagramaDesc: 'Para comprender patrones de carácter, motivaciones profundas y toma de decisiones.',
    estres_virtual: 'Manejo del Estrés Virtual (Programa Base de Calma y Regulación Corporal)',
    estres_virtualDesc: 'Para quienes sienten estrés, tensión corporal, mente acelerada, sueño liviano o dificultad para recuperar la calma.',
    acupuntura: 'Acupuntura Clínica Integral - Pack de 3 sesiones',
    acupunturaDesc: 'Equilibrio energético y tratamiento de dolor crónico.',
    noteEn: 'Nota: Las consultas en inglés están limitadas actualmente a medicina Metabólica / Funcional con la Dra. Ortiz.',
    paymentNote: 'Importes expresados en Dólares Americanos, pagaderos en Dólares o Pesos Argentinos al precio del dólar oficial venta.',
    memberDiscount: 'Si sos miembro activo, tenés descuento.',
    promoArgentina: '(Consulta por precio promocional para quienes viven en Argentina)',
    step5: {
      ready: '¡Todo listo!',
      found: 'Hemos encontrado el espacio ideal para tu consulta',
      cta: 'Agendar en Calendly'
    }
  },
  en: {
    title: 'Booking Assistant',
    reset: 'Reset',
    step1: {
      q: 'How do you prefer to have your consultation?',
      virtual: 'Virtual Modality Only',
      virtualDesc: 'Video call session from anywhere in the world.',
      presencial: 'In-person Modality Only',
      presencialDesc: 'Physical office in Rosario, Argentina.'
    },
    step2: {
      q: 'Select the language for the consultation',
      es: 'Spanish',
      esDesc: 'Full care in Spanish.',
      en: 'English',
      enDesc: 'Consultations available in English (Limited to Metabolic Medicine).'
    },
    q: 'Which area do you need to focus on?',
    metabolica: 'Nutritional and Metabolic Medicine',
    metabolicaDesc: 'Hormonal health, nutrition, and metabolic optimization.',
    estres: 'Anti-Stress Evaluation and Training',
    estresDesc: 'Nervous system regulation and heart coherence.',
    integrado: 'Nutritional and Metabolic Evaluation',
    integradoDesc: 'Assessment of metabolic parameters and body composition.',
    reconfiguracion: 'Internal State Reconfiguration Evaluation and Training',
    reconfiguracionDesc: 'Pattern detection and internal state reconfiguration.',
    coherencia: 'Heart Coherence Assessment and Training (HRV)',
    coherenciaDesc: 'Nervous system regulation and heart coherence (Virtual).',
    eneagrama: 'Enneagram Consultation for Self-Knowledge and Personal Transformation',
    eneagramaDesc: 'To understand character patterns, deep motivations, and decision-making.',
    estres_virtual: 'Virtual Stress Management (Calm and Body Regulation Base Program)',
    estres_virtualDesc: 'For those who feel stress, body tension, racing mind, light sleep, or difficulty recovering calm.',
    acupuntura: 'Comprehensive Clinical Acupuncture - 3-Session Pack',
    acupunturaDesc: 'Energy balance and chronic pain treatment.',
    noteEn: 'Note: English consultations are currently limited to Metabolic / Functional medicine with Dr. Ortiz.',
    paymentNote: 'Amounts expressed in US Dollars, payable in Dollars or Argentine Pesos at the official dollar rate.',
    memberDiscount: 'If you are an active member, you have a discount.',
    promoArgentina: '(Inquire for promotional price for residents in Argentina)',
    step5: {
      ready: 'All set!',
      found: 'We have found the ideal space for your consultation',
      cta: 'Book on Calendly'
    }
  }
};

const BookingRouter: React.FC<BookingRouterProps> = ({ initialState, initialLang, onClose }) => {
  // Calculamos el paso inicial basado en la información recibida
  const getInitialStep = () => {
    if (initialState?.modality === 'presencial' && initialState?.area) return 5;
    if (initialState?.modality === 'presencial') return 4;
    if (initialState?.modality && initialState?.lang && initialState?.area) return 5;
    if (initialState?.modality && initialState?.lang) return 4;
    if (initialState?.modality) return 2;
    return 1;
  };

  const [step, setStep] = useState(getInitialStep());
  const [booking, setBooking] = useState<BookingState>({
    modality: initialState?.modality || null,
    type: initialState?.type || 'puntual', // Default to punctual as selection was removed
    area: initialState?.area || null,
    lang: initialState?.lang || initialLang || null,
  });

  // Sync with global language changes
  useEffect(() => {
    if (initialLang) {
      setBooking(prev => ({ ...prev, lang: initialLang }));
    }
  }, [initialLang]);

  const t = DICT[booking.lang || 'es'];

  const updateBooking = (key: keyof BookingState, value: any) => {
    setBooking(prev => {
      const newState = { ...prev, [key]: value };
      
      // Determine next step based on the updated state
      if (key === 'modality') {
        if (value === 'presencial') {
          // Presencial is only in Spanish, skip language check
          setStep(newState.area ? 5 : 4);
        } else {
          // Virtual: Always ask for language because options differ by language
          setStep(2);
        }
      } else if (key === 'lang') {
        setStep(newState.area ? 5 : 4);
      } else {
        setStep(s => s + 1);
      }
      
      return newState;
    });
  };

  const handleAreaSelect = (area: Area) => {
    setBooking(prev => ({ ...prev, area }));
    setStep(5); // Final step
  };

  const finalUrl = useMemo(() => {
    if (booking.area && booking.type && booking.modality && booking.lang) {
      // Force 'es' for presencial links as they only exist in Spanish
      const linkLang = booking.modality === 'presencial' ? 'es' : booking.lang;
      return getCalendlyUrl(booking.area, booking.type, booking.modality, linkLang);
    }
    return null;
  }, [booking]);

  const reset = () => {
    setBooking({ modality: null, type: 'puntual', area: null, lang: initialLang || null });
    setStep(1);
  };

  const getPrice = (area: Area) => {
    const { modality, type } = booking;
    if (modality === 'virtual') {
      if (type === 'puntual') {
        if (area === 'dra') return '$80';
        if (area === 'ariel') return '$60';
        if (area === 'reconfiguracion') return '$40';
        if (area === 'coherencia') return '$40';
        if (area === 'eneagrama') return '$40';
        if (area === 'estres_virtual') return '$60';
        if (area === 'integrado') return '$80';
      }
      if (type === 'programa') {
        if (area === 'dra') return '$384';
        if (area === 'ariel') return '$288';
        if (area === 'reconfiguracion') return '$192';
        if (area === 'coherencia') return '$192';
        if (area === 'eneagrama') return '$192';
        if (area === 'estres_virtual') return '$60';
        if (area === 'integrado') return '$384';
      }
      if (type === 'membresia') return '$80 / $50';
    } else {
      // Presencial
      if (type === 'puntual') {
        if (area === 'dra') return '$80';
        if (area === 'ariel') return '$60';
        if (area === 'integrado') return '$80';
        if (area === 'acupuntura') return '$120';
      }
    }
    return null;
  };

  const renderOptions = () => {
    const options = [];

    if (booking.modality === 'virtual') {
      // Order: Metabolica, Coherencia, Reconfiguracion
      options.push(
        <OptionCard 
          key="dra"
          title={t.metabolica} 
          desc={t.metabolicaDesc} 
          price={getPrice('dra')}
          onClick={() => handleAreaSelect('dra')}
        />
      );

      if (booking.lang === 'es' || !booking.lang) {
        options.push(
          <OptionCard 
            key="coherencia"
            title={t.coherencia} 
            desc={t.coherenciaDesc}
            price={getPrice('coherencia')}
            onClick={() => handleAreaSelect('coherencia')}
          />
        );
        options.push(
          <OptionCard 
            key="reconfiguracion"
            title={t.reconfiguracion} 
            desc={t.reconfiguracionDesc}
            price={getPrice('reconfiguracion')}
            onClick={() => handleAreaSelect('reconfiguracion')}
          />
        );
        options.push(
          <OptionCard 
            key="eneagrama"
            title={t.eneagrama} 
            desc={t.eneagramaDesc}
            price={getPrice('eneagrama')}
            onClick={() => handleAreaSelect('eneagrama')}
          />
        );
        options.push(
          <OptionCard 
            key="estres_virtual"
            title={t.estres_virtual} 
            desc={t.estres_virtualDesc}
            price={getPrice('estres_virtual')}
            onClick={() => handleAreaSelect('estres_virtual')}
          />
        );
      }
    } else {
      // Presencial Order: Evaluacion Nutricional (Integrado), Acupuntura, Estres
      options.push(
        <OptionCard 
          key="integrado"
          title={t.integrado} 
          desc={t.integradoDesc} 
          price={getPrice('integrado')}
          onClick={() => handleAreaSelect('integrado')}
        />
      );
      options.push(
        <OptionCard 
          key="acupuntura"
          title={t.acupuntura} 
          desc={t.acupunturaDesc} 
          price={getPrice('acupuntura')}
          onClick={() => handleAreaSelect('acupuntura')}
        />
      );
      options.push(
        <OptionCard 
          key="estres"
          title={t.estres} 
          desc={t.estresDesc} 
          price={getPrice('ariel')}
          onClick={() => handleAreaSelect('ariel')}
        />
      );
    }

    return options;
  };

  return (
    <div id="booking-router" className="max-w-4xl mx-auto p-6 md:p-12 bg-white rounded-2xl shadow-xl border border-slate-100 my-12 scroll-mt-24">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-slate-800">{t.title}</h2>
        <button onClick={reset} className="text-sm text-slate-400 hover:text-slate-600 transition-colors underline">{t.reset}</button>
      </div>

      <div className="flex gap-2 mb-12 overflow-hidden rounded-full bg-slate-100 h-2">
        {[1, 2, 4, 5].map(s => (
          <div key={s} className={`flex-1 transition-all duration-500 ${step >= s ? 'bg-indigo-600' : 'bg-transparent'}`} />
        ))}
      </div>

      {/* STEP 1: MODALIDAD */}
      {step === 1 && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <p className="text-lg font-medium text-slate-600">{t.step1.q}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <OptionCard 
              title={t.step1.virtual} 
              desc={t.step1.virtualDesc} 
              onClick={() => updateBooking('modality', 'virtual')}
            />
            <OptionCard 
              title={t.step1.presencial} 
              desc={t.step1.presencialDesc} 
              onClick={() => updateBooking('modality', 'presencial')}
            />
          </div>
        </div>
      )}

      {/* STEP 2: IDIOMA (Solo para Virtual) */}
      {step === 2 && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <p className="text-lg font-medium text-slate-600">{t.step2.q}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <OptionCard 
              title={t.step2.es} 
              desc={t.step2.esDesc} 
              onClick={() => updateBooking('lang', 'es')}
            />
            <OptionCard 
              title={t.step2.en} 
              desc={t.step2.enDesc} 
              onClick={() => updateBooking('lang', 'en')}
            />
          </div>
        </div>
      )}

      {/* STEP 4: ESPECIALIDAD (Step 3 removed) */}
      {step === 4 && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <p className="text-lg font-medium text-slate-600">{t.q}</p>
          <div className={`grid grid-cols-1 gap-4 ${booking.modality === 'presencial' ? 'md:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
            {renderOptions()}
          </div>
          
          <div className="mt-8 p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
            <p className="text-sm text-slate-500 font-medium">{t.paymentNote}</p>
            <p className="text-xs text-slate-400 italic">{t.memberDiscount}</p>
            {booking.modality === 'virtual' && (
              <p className="text-xs text-blue-600 font-bold italic">{t.promoArgentina}</p>
            )}
            {booking.lang === 'en' && booking.modality === 'virtual' && (
              <p className="text-xs text-indigo-400 italic pt-2">{t.noteEn}</p>
            )}
          </div>
        </div>
      )}

      {/* STEP 5: FINAL */}
      {step === 5 && (
        <div className="text-center space-y-8 animate-in zoom-in duration-500">
          <div className="bg-indigo-50 p-8 rounded-2xl border border-indigo-100 inline-block w-full text-center">
            <h3 className="text-2xl font-bold text-slate-800 mb-2">{t.step5.ready}</h3>
            <p className="text-slate-600 mb-6">
              {t.step5.found} {booking.modality}.
            </p>
            
            <a 
              href={finalUrl || '#'} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-block px-10 py-4 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-200"
            >
              {t.step5.cta}
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

const OptionCard: React.FC<{ title: string, desc: string, onClick: () => void, isFeatured?: boolean, price?: string | null }> = ({ title, desc, onClick, isFeatured, price }) => (
  <button 
    onClick={onClick}
    className={`p-6 text-left rounded-xl border transition-all transform hover:scale-[1.02] active:scale-[0.98] flex flex-col h-full ${
      isFeatured 
      ? 'border-indigo-300 bg-indigo-50 shadow-md ring-1 ring-indigo-200' 
      : 'border-slate-200 bg-white hover:border-indigo-400 hover:shadow-lg'
    }`}
  >
    <div className="flex justify-between items-start mb-2">
      <span className={`text-lg font-semibold ${isFeatured ? 'text-indigo-900' : 'text-slate-800'}`}>{title}</span>
      {isFeatured && <span className="bg-indigo-600 text-white text-[10px] px-2 py-1 rounded uppercase font-bold tracking-wider">Premium</span>}
    </div>
    <p className={`text-sm leading-relaxed mb-4 flex-grow ${isFeatured ? 'text-indigo-700' : 'text-slate-500'}`}>{desc}</p>
    {price && (
      <div className="mt-auto pt-4 border-t border-slate-100 flex justify-between items-center">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Inversión</span>
        <span className={`text-xl font-bold ${isFeatured ? 'text-indigo-600' : 'text-slate-900'}`}>{price} <span className="text-xs font-normal text-slate-400">USD</span></span>
      </div>
    )}
  </button>
);

export default BookingRouter;
