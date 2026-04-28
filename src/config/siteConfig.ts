// ============================================================
// SITE CONFIG - Guides Fabric
// ============================================================
// Para personalizar:
// 1. Cambiar firmName, founderName, contact, services, team, testimonials
// 2. Agregar URLs de imágenes reales en los campos imageUrl
// 3. Ajustar theme.primaryColor si se desea otro color
// 4. Deploy
// ============================================================

export interface ServiceItem {
  icon: 'divorce' | 'custody' | 'alimony' | 'mediation' | 'domestic-violence' | 'separation' | 'contracts' | 'corporate' | 'real-estate' | 'criminal' | 'immigration' | 'labor' | 'custom'
  title: string
  slug: string
  shortDescription: string
  fullDescription: string
}

export interface TeamMember {
  name: string
  title: string
  bio: string
  specialties: string[]
  imageUrl?: string
  bookingSlug?: string
}

export interface Testimonial {
  name: string
  quote: string
  rating: number
  caseType?: string
}

export interface NavItem {
  label: string
  href: string
  children?: { label: string; href: string }[]
}

export interface SiteConfig {
  firmName: string
  firmSlogan: string
  firmDescription: string
  founderName: string
  founderTitle: string
  founderBio: string
  yearsExperience: number
  yearFounded: number

  contact: {
    phone: string
    phoneDisplay: string
    email: string
    address: string
    city: string
    country: string
    googleMapsEmbedUrl: string
    whatsappNumber?: string
    officeHours: string
  }

  social: {
    facebook?: string
    instagram?: string
    linkedin?: string
    twitter?: string
  }

  navigation: {
    items: NavItem[]
  }

  hero: {
    headline: string
    subheadline: string
    ctaText: string
    ctaHref: string
    backgroundImageUrl?: string
  }

  values: Array<{
    icon: 'respect' | 'quality' | 'team' | 'experience' | 'confidential' | 'results'
    title: string
    description: string
  }>

  services: ServiceItem[]

  tabs: Array<{
    title: string
    content: string
  }>

  team: TeamMember[]

  testimonials: Testimonial[]

  booking: {
    enabled: boolean
    ctaText: string
    mainLawyerSlug?: string
  }

  seo: {
    siteTitle: string
    titleTemplate: string
    defaultDescription: string
    locale: string
    ogImageUrl?: string
  }

  legal: {
    privacyLastUpdated: string
    termsLastUpdated: string
  }

  theme?: {
    primaryColor?: string
    accentColor?: string
  }
}

// ============================================================
// CONFIGURACIÓN: Guides Fabric - Fábrica de Guías Inteligentes
// ============================================================

export const siteConfig: SiteConfig = {
  firmName: 'Guides Fabric',
  firmSlogan: 'Tu fábrica de guías inteligentes',
  firmDescription: 'Plataforma para crear, organizar y distribuir guías estructuradas con IA. Transforma tu conocimiento en contenido listo para publicar.',
  founderName: 'Guides Fabric',
  founderTitle: 'Plataforma de Contenido Inteligente',
  founderBio: 'Guides Fabric es una plataforma diseñada para creadores de contenido, equipos de documentación y empresas que necesitan producir guías de calidad a escala. Con IA integrada, estructura tu conocimiento en minutos.',
  yearsExperience: 1,
  yearFounded: 2026,

  contact: {
    phone: '+10000000000',
    phoneDisplay: '+1 000-000-0000',
    email: 'hola@guidesfabric.com',
    address: 'Remote-first',
    city: '',
    country: '',
    googleMapsEmbedUrl: '',
    officeHours: 'Lunes a Viernes, 9:00 a.m. a 6:00 p.m.',
  },

  social: {
    twitter: 'https://twitter.com/guidesfabric',
    linkedin: 'https://linkedin.com/company/guidesfabric',
  },

  navigation: {
    items: [
      { label: 'Inicio', href: '/' },
      {
        label: 'Funcionalidades',
        href: '/features',
        children: [
          { label: 'Generador de Guías', href: '/features#generator' },
          { label: 'Editor Inteligente', href: '/features#editor' },
          { label: 'Publicacion y Distribucion', href: '/features#publish' },
          { label: 'Analíticas', href: '/features#analytics' },
        ],
      },
      { label: 'Precios', href: '/pricing' },
      { label: 'Blog', href: '/blog' },
      { label: 'Contacto', href: '/contacto' },
    ],
  },

  hero: {
    headline: 'Tu fábrica de guías inteligentes',
    subheadline: 'Transforma tu conocimiento en guías estructuradas, listas para publicar, en segundos. Con IA integrada y flujos diseñados para equipos.',
    ctaText: 'Empezar gratis',
    ctaHref: '/signup',
  },

  values: [
    {
      icon: 'quality',
      title: 'Calidad estructurada',
      description: 'Cada guía generada sigue una estructura probada. No más documentos desordenados.',
    },
    {
      icon: 'experience',
      title: 'IA que entiende tu contexto',
      description: 'El motor de IA aprende de tu base de conocimiento para generar contenido coherente con tu estilo.',
    },
    {
      icon: 'team',
      title: 'Pensado para equipos',
      description: 'Colabora, revisa y publica guías con tu equipo sin fricciones, desde un solo lugar.',
    },
  ],

  services: [
    {
      icon: 'custom',
      title: 'Generador de Guías con IA',
      slug: 'generador',
      shortDescription: 'Describe el tema y la IA produce una guía estructurada lista para editar y publicar.',
      fullDescription: 'El generador analiza tu prompt, aplica la estructura óptima para el tipo de contenido y produce una guía completa con secciones, subtítulos y ejemplos. Soporta múltiples formatos de salida: Markdown, HTML, PDF.',
    },
    {
      icon: 'custom',
      title: 'Editor Inteligente',
      slug: 'editor',
      shortDescription: 'Edita con asistencia de IA en tiempo real. Sugerencias contextuales mientras escribes.',
      fullDescription: 'El editor embebido ofrece sugerencias, correcciones de tono, expansión de secciones y reescritura asistida. Compatible con bloques de código, imágenes, callouts y tablas.',
    },
    {
      icon: 'custom',
      title: 'Publicación y Distribución',
      slug: 'publicacion',
      shortDescription: 'Publica en tu dominio, exporta a Notion, Confluence o embebe en tu producto.',
      fullDescription: 'Un clic para publicar en tu portal de documentación. Integraciones nativas con Notion, Confluence, Intercom y webhooks para cualquier destino personalizado.',
    },
    {
      icon: 'custom',
      title: 'Analíticas de Engagement',
      slug: 'analiticas',
      shortDescription: 'Descubre qué guías leen más, cuánto tiempo pasan y dónde abandonan.',
      fullDescription: 'Panel de métricas con vistas únicas, tiempo de lectura promedio, tasa de completitud y mapa de calor por sección. Exporta reportes en CSV para tu equipo.',
    },
    {
      icon: 'custom',
      title: 'Base de Conocimiento',
      slug: 'knowledge-base',
      shortDescription: 'Organiza todas tus guías en colecciones. Búsqueda semántica incluida.',
      fullDescription: 'Crea colecciones temáticas, asigna etiquetas y versiones. La búsqueda semántica encuentra el contenido correcto incluso cuando la consulta no es exacta.',
    },
    {
      icon: 'custom',
      title: 'Colaboración en Equipo',
      slug: 'colaboracion',
      shortDescription: 'Roles, revisiones y comentarios. Flujo editorial completo sin salir de la plataforma.',
      fullDescription: 'Asigna roles (Editor, Revisor, Publicador), solicita revisiones, deja comentarios anclados a secciones específicas y aprueba cambios con un flujo de trabajo configurable.',
    },
  ],

  tabs: [
    {
      title: 'Para Equipos de Documentacion',
      content: 'Guides Fabric elimina el cuello de botella de documentar procesos internos. El equipo describe el flujo en lenguaje natural y la IA genera la guía técnica completa, lista para revisión. Reduce el tiempo de creación de documentación en un 70%.',
    },
    {
      title: 'Para Creadores de Contenido',
      content: 'Transforma tus ideas en guías completas en minutos. Define el tono, la audiencia y el nivel de detalle, y Guides Fabric produce un primer borrador listo para editar. Publica directo en tu blog o portal de documentación.',
    },
    {
      title: 'Para Empresas SaaS',
      content: 'Mantén tu documentación de producto siempre actualizada. Conecta Guides Fabric a tu pipeline de desarrollo y genera automáticamente guías de release notes, tutoriales de onboarding y FAQs basados en tus cambios.',
    },
  ],

  team: [
    {
      name: 'Equipo Guides Fabric',
      title: 'Plataforma de Contenido Inteligente',
      bio: 'Somos un equipo remoto obsesionado con hacer que la creación de guías sea tan simple como tener una conversación. Combinamos IA de última generación con diseño centrado en el usuario.',
      specialties: ['IA Generativa', 'Documentación Técnica', 'UX Writing'],
    },
  ],

  testimonials: [
    {
      name: 'María L.',
      quote: 'Reducimos el tiempo de onboarding de clientes en un 60%. Las guías generadas son claras y siempre están actualizadas.',
      rating: 5,
      caseType: 'Onboarding',
    },
    {
      name: 'Carlos R.',
      quote: 'Nuestro equipo de soporte ahora crea guías de troubleshooting en minutos. La calidad es consistente y el tono siempre es el correcto.',
      rating: 5,
      caseType: 'Soporte Técnico',
    },
    {
      name: 'Ana P.',
      quote: 'Lo que antes tomaba una semana ahora lo tenemos en un día. Guides Fabric cambió completamente nuestro flujo editorial.',
      rating: 5,
      caseType: 'Contenido Editorial',
    },
  ],

  booking: {
    enabled: true,
    ctaText: 'Solicitar Demo',
  },

  seo: {
    siteTitle: 'Guides Fabric | Fabrica de Guias Inteligentes',
    titleTemplate: '%s | Guides Fabric',
    defaultDescription: 'Crea, organiza y publica guías estructuradas con IA. La plataforma para equipos que necesitan documentación de calidad a escala.',
    locale: 'es',
  },

  legal: {
    privacyLastUpdated: '2026-01-15',
    termsLastUpdated: '2026-01-15',
  },
}
